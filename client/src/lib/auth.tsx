import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { fetchMe, logout as apiLogout, type User } from './authApi';

/**
 * Auth client — session + gating retention (ticket 11–12).
 *
 * - user: user hiện tại (null = guest). Session thật nằm ở cookie httpOnly
 *   `sacviet_session`; state này là "bản sao hiển thị" được cập nhật từ
 *   GET /api/auth/me khi load lại (US63/§11.3) và sau login/logout.
 * - Gating (US22/§11.2–US70): `guard(run, ctx)` — đã login thì chạy `run`
 *   ngay; guest thì MỞ popup login kèm ngữ cảnh và GIỮ `run`. Sau khi đăng
 *   nhập xong (`finishLogin`) → tự thực thi `run` (retain intent), không bắt
 *   bấm lại. Đóng popup = từ bỏ ý định (không chạy).
 * - `logout` gọi API xóa cookie + đặt user=null (JS không đọc được cookie).
 */
export type LoginContextKey =
  | 'save'
  | 'note'
  | 'download'
  | 'bookmark'
  | 'vote'
  | 'comment'
  | 'suggest'
  | 'library';

interface AuthContextValue {
  user: User | null;
  /** Đang phục hồi session từ /me (chưa biết login chưa) */
  status: 'loading' | 'ready';
  loginOpen: boolean;
  loginContext: LoginContextKey | null;
  openLogin: (context?: LoginContextKey) => void;
  closeLogin: () => void;
  /** Gating: đã login → chạy ngay; guest → mở popup + giữ hành động (US70) */
  guard: (run: () => void, context?: LoginContextKey) => void;
  /** LoginPopup/Demo gọi khi xác minh thành công — đóng popup + chạy hành động dở */
  finishLogin: (user: User) => void;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready'>('loading');
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginContext, setLoginContext] = useState<LoginContextKey | null>(null);
  const [pendingRun, setPendingRun] = useState<(() => void) | null>(null);

  // Gating khi đang phục hồi /me (status=loading): chưa biết đã login chưa → GIỮ
  // ý định, đợi ready rồi mới quyết (member → chạy ngay; guest → mở popup).
  // Tránh mở popup login nhầm cho member vừa bấm 💗/📝 trong lúc /me đang chạy (US70).
  const pendingGuardRef = useRef<{ run: () => void; context?: LoginContextKey } | null>(null);

  const drainPendingGuard = useCallback(() => {
    const pending = pendingGuardRef.current;
    if (!pending) return;
    pendingGuardRef.current = null;
    if (user) {
      pending.run();
      return;
    }
    // Guest: giữ hành động + mở popup login với ngữ cảnh (US22/§11.2–US70).
    setPendingRun(() => pending.run);
    setLoginContext(pending.context ?? null);
    setLoginOpen(true);
  }, [user]);

  // Phục hồi session từ cookie (httpOnly → qua /me) khi tải lại trang.
  useEffect(() => {
    let active = true;
    fetchMe()
      .then(({ user: me }) => {
        if (active) setUserState(me);
      })
      .catch(() => {
        if (active) setUserState(null);
      })
      .finally(() => {
        if (active) setStatus('ready');
      });
    return () => {
      active = false;
    };
  }, []);

  // Phục hồi /me xong → dù member hay guest, thực thi ý định gating đang chờ.
  useEffect(() => {
    if (status === 'ready') drainPendingGuard();
  }, [status, drainPendingGuard]);

  const setUser = useCallback((next: User) => setUserState(next), []);

  const openLogin = useCallback((context?: LoginContextKey) => {
    setLoginContext(context ?? null);
    setLoginOpen(true);
  }, []);

  const closeLogin = useCallback(() => {
    setLoginOpen(false);
    setLoginContext(null);
    setPendingRun(null); // đóng = từ bỏ ý định, không tự thực hiện
  }, []);

  const finishLogin = useCallback(
    (next: User) => {
      setUserState(next);
      // Đóng popup + thực thi hành động đang dở (nếu có) — giữ thứ tự:
      // chạy xong mới dọn, để callback lỗi không mất intent.
      const run = pendingRun;
      setPendingRun(null);
      setLoginContext(null);
      setLoginOpen(false);
      if (run) {
        try {
          run();
        } catch {
          // Callback lỗi không được phá luồng đăng nhập.
        }
      }
    },
    [pendingRun],
  );

  const guard = useCallback(
    (run: () => void, context?: LoginContextKey) => {
      if (user) {
        run();
        return;
      }
      // Chưa xác nhận login (loading) → giữ ý định chờ ready; guest (ready) → mở
      // popup ngay. Cả hai đều đi qua pendingGuardRef nên drainPendingGuard chạy
      // đúng 1 lần (không để sót intent như MyLibraryPage hay bị mở nhầm popup).
      pendingGuardRef.current = { run, context };
      if (status === 'ready') drainPendingGuard();
    },
    [user, status, drainPendingGuard],
  );

  const logout = useCallback(async () => {
    // Thất bại mạng không chặn đăng nhập mới — nhưng ném để caller toast.
    try {
      await apiLogout();
    } finally {
      setUserState(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      loginOpen,
      loginContext,
      openLogin,
      closeLogin,
      guard,
      finishLogin,
      logout,
      setUser,
    }),
    [user, status, loginOpen, loginContext, openLogin, closeLogin, guard, finishLogin, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải dùng trong <AuthProvider>');
  return ctx;
}
