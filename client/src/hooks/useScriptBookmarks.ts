import { useCallback, useEffect, useState } from 'react';
import {
  addBookmark as apiAddBookmark,
  fetchBookmarks,
  removeBookmark as apiRemoveBookmark,
} from '../lib/library';
import { toApiError } from '../lib/api';
import type { User } from '../lib/authApi';

/**
 * Trạng thái bookmark kịch bản cho Script Library (ticket 18 · §7.5b).
 * - Guest / chưa xác nhận login → SET rỗng, không fetch (gating ở nút, §6.1).
 * - Đăng nhập → load danh sách bookmark (id script) từ Library API; đổi locale
 *   hoặc đổi user (login/logout) → refetch / reset.
 * - `toggle` thao tác CỤC BỘ ngay (mutation thành công thì keep, lỗi ném ApiError
 *   để UI toast + khôi phục trạng thái) — không refetch cả list (checklist).
 */
export function useScriptBookmarks(locale: string, user: User | null) {
  const [ids, setIds] = useState<Set<number>>(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setIds(new Set());
      setLoaded(false);
      return;
    }
    const controller = new AbortController();
    fetchBookmarks(locale, controller.signal)
      .then((d) => {
        if (controller.signal.aborted) return;
        setIds(new Set(d.bookmarks.map((b) => b.scriptId)));
        setLoaded(true);
      })
      // Lỗi khi tải trạng thái bookmark không chặn section đọc — để trống set.
      .catch(() => {
        if (controller.signal.aborted) return;
        setLoaded(true);
      });
    return () => controller.abort();
  }, [locale, user]);

  const isSaved = useCallback((scriptId: number) => ids.has(scriptId), [ids]);

  const toggle = useCallback(
    async (scriptId: number) => {
      const current = ids.has(scriptId);
      // Optimistic — flip ngay, rollback nếu API lỗi (server idempotent).
      setIds((prev) => {
        const next = new Set(prev);
        if (current) next.delete(scriptId);
        else next.add(scriptId);
        return next;
      });
      try {
        // State cũ `current` là mục tiêu sau khi flip — gọi API tương ứng.
        if (current) await apiRemoveBookmark(scriptId);
        else await apiAddBookmark(scriptId);
      } catch (err) {
        setIds((prev) => {
          const next = new Set(prev);
          if (current) next.add(scriptId);
          else next.delete(scriptId);
          return next;
        });
        throw toApiError(err);
      }
    },
    [ids],
  );

  return { ids, loaded, isSaved, toggle };
}
