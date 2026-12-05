/**
 * Ticket 12 — Auth client core (lib/auth.tsx): session + gating retention (US70).
 * Kiểm chứng (UI popup/login có test riêng — ở đây test TUẦN TỰ state trong store):
 *  1. guard khi đã login → chạy ngay, KHÔNG mở popup.
 *  2. guard guest → mở popup (kèm ngữ cảnh), hành động CHƯA chạy.
 *  3. finishLogin → hành động dở tự chạy đúng 1 lần, popup đóng (US70).
 *  4. closeLogin (Esc/✕/ngoài) → từ bỏ ý định, không chạy sau login.
 *  5. logout gọi API + đặt guest; fetchMe phục hồi user khi load lại (US63).
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './auth';
import type { User } from './authApi';

const authApi = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
  requestOtp: vi.fn(),
  fetchPending: vi.fn(),
  verifyOtp: vi.fn(),
  loginDemo: vi.fn(),
  updateDisplayName: vi.fn(),
}));

vi.mock('./authApi', async () => {
  const actual = await vi.importActual<typeof import('./authApi')>('./authApi');
  return { ...actual, ...authApi };
});

const meUser: User = { id: 7, email: 'ngoc.linh@sacviet.vn', displayName: 'ngoc.linh', isDemo: false };

/** Harness phơi state auth + phát lại đúng luồng gating thật của guard. */
function Harness({ onRun }: { onRun: () => void }) {
  const { user, status, loginOpen, loginContext, guard, closeLogin, finishLogin, logout: signOut } =
    useAuth();
  return (
    <div>
      <span data-testid="auth-user">{user ? user.displayName : 'guest'}</span>
      <span data-testid="auth-status">{status}</span>
      <span data-testid="auth-login-open">{String(loginOpen)}</span>
      <span data-testid="auth-context">{loginContext ?? ''}</span>
      <button type="button" data-testid="guard-save" onClick={() => guard(onRun, 'save')}>
        tim
      </button>
      <button type="button" data-testid="guard-library" onClick={() => guard(onRun, 'library')}>
        library
      </button>
      <button type="button" data-testid="finish-login" onClick={() => finishLogin(meUser)}>
        login
      </button>
      <button type="button" data-testid="close-login" onClick={closeLogin}>
        dong
      </button>
      <button type="button" data-testid="logout" onClick={() => void signOut()}>
        logout
      </button>
    </div>
  );
}

function renderCore(onRun: () => void) {
  return render(
    <AuthProvider>
      <Harness onRun={onRun} />
    </AuthProvider>,
  );
}

beforeEach(() => {
  authApi.fetchMe.mockReset();
  authApi.logout.mockReset();
  authApi.logout.mockResolvedValue({ loggedOut: true });
  authApi.fetchMe.mockResolvedValue({ user: null });
  window.localStorage.clear();
});

describe('Ticket 12 — Auth core: session + gating retention (US70)', () => {
  it('fetchMe guest khi load lại → status ready + guest, không mở popup', async () => {
    renderCore(() => undefined);
    await screen.findByTestId('auth-user');
    expect(screen.getByTestId('auth-user')).toHaveTextContent('guest');
    expect(screen.getByTestId('auth-status')).toHaveTextContent('ready');
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');
  });

  it('fetchMe có user (cookie httpOnly) → phục hồi session (US63)', async () => {
    authApi.fetchMe.mockResolvedValue({ user: meUser });
    renderCore(() => undefined);
    expect(await screen.findByText('ngoc.linh')).toBeInTheDocument();
  });

  it('guard khi đã login → chạy hành động NGAY, không mở popup (US70)', async () => {
    authApi.fetchMe.mockResolvedValue({ user: meUser }); // đã có session từ cookie
    const run = vi.fn();
    const user = userEvent.setup();
    renderCore(run);
    await screen.findByText('ngoc.linh');

    await user.click(screen.getByTestId('guard-save'));
    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');
  });

  it('guard khi guest → mở popup kèm ngữ cảnh, hành động CHƯA chạy (US22)', async () => {
    const run = vi.fn();
    const user = userEvent.setup();
    renderCore(run);
    await screen.findByTestId('auth-user');

    await user.click(screen.getByTestId('guard-save'));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('true');
    expect(screen.getByTestId('auth-context')).toHaveTextContent('save');
    expect(run).not.toHaveBeenCalled();
  });

  it('M1: guard trong lúc /me đang load → KHÔNG mở popup nhầm; member → chạy hành động khi ready', async () => {
    let resolveMe!: (v: { user: User | null }) => void;
    authApi.fetchMe.mockImplementation(
      () =>
        new Promise<{ user: User | null }>((res) => {
          resolveMe = res;
        }),
    );
    const run = vi.fn();
    const user = userEvent.setup();
    renderCore(run);
    expect(screen.getByTestId('auth-status')).toHaveTextContent('loading');

    // Bấm 💗 khi chưa biết login chưa → giữ ý định, KHÔNG mở popup (fix M1:
    // trước đây mở popup ngay vì user=null trong lúc /me đang chạy).
    await user.click(screen.getByTestId('guard-save'));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');
    expect(run).not.toHaveBeenCalled();

    // Hóa ra đã login → chạy hành động NGAY sau khi ready, không mở popup.
    await act(async () => {
      resolveMe({ user: meUser });
    });
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');
  });

  it('M1: guard trong lúc /me đang load → guest: ready xong mới MỞ popup (không mất ý định)', async () => {
    let resolveMe!: (v: { user: User | null }) => void;
    authApi.fetchMe.mockImplementation(
      () =>
        new Promise<{ user: User | null }>((res) => {
          resolveMe = res;
        }),
    );
    const run = vi.fn();
    const user = userEvent.setup();
    renderCore(run);

    await user.click(screen.getByTestId('guard-save'));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');

    await act(async () => {
      resolveMe({ user: null });
    });
    await vi.waitFor(() => expect(screen.getByTestId('auth-login-open')).toHaveTextContent('true'));
    expect(screen.getByTestId('auth-context')).toHaveTextContent('save');
    expect(run).not.toHaveBeenCalled();
  });

  it('guest → mở popup → login xong → hành động dở tự chạy đúng 1 lần + popup đóng (US70)', async () => {
    const run = vi.fn();
    const user = userEvent.setup();
    renderCore(run);
    await screen.findByTestId('auth-user');

    await user.click(screen.getByTestId('guard-library'));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('true');

    // Đăng nhập xong (LoginPopup → finishLogin)
    await user.click(screen.getByTestId('finish-login'));

    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('auth-user')).toHaveTextContent('ngoc.linh');
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');
    expect(screen.getByTestId('auth-context')).toHaveTextContent('');
  });

  it('mở popup rồi đóng (Esc) → từ bỏ ý định, login sau KHÔNG chạy hành động cũ', async () => {
    const run = vi.fn();
    const user = userEvent.setup();
    renderCore(run);
    await screen.findByTestId('auth-user');

    await user.click(screen.getByTestId('guard-save'));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('true');

    await user.click(screen.getByTestId('close-login'));
    expect(screen.getByTestId('auth-login-open')).toHaveTextContent('false');

    await user.click(screen.getByTestId('finish-login'));
    expect(run).not.toHaveBeenCalled();
    expect(screen.getByTestId('auth-user')).toHaveTextContent('ngoc.linh');
  });

  it('logout → gọi API logout + đặt guest (menu trở lại nút Đăng nhập)', async () => {
    authApi.fetchMe.mockResolvedValue({ user: meUser });
    const user = userEvent.setup();
    renderCore(() => undefined);
    await screen.findByText('ngoc.linh');

    await user.click(screen.getByTestId('logout'));
    await vi.waitFor(() => expect(screen.getByTestId('auth-user')).toHaveTextContent('guest'));
    expect(authApi.logout).toHaveBeenCalledTimes(1);
  });
});
