import { useCallback, useEffect, useState } from 'react';
import {
  fetchFavorites,
  fetchNotes,
  fetchBookmarks,
  removeFavorite as apiRemoveFavorite,
  saveNote as apiSaveNote,
  deleteNote as apiDeleteNote,
  removeBookmark as apiRemoveBookmark,
  type FavoriteItem,
  type NoteItem,
  type BookmarkItem,
} from '../lib/library';
import { ApiError, toApiError } from '../lib/api';
import type { User } from '../lib/authApi';

export interface LibraryData {
  favorites: FavoriteItem[];
  notes: NoteItem[];
  bookmarks: BookmarkItem[];
}

interface UseLibraryResult {
  /** Ba danh sách — giữ payload cũ khi đang reload ngôn ngữ khác (không mất state/scroll) */
  data: LibraryData | null;
  /** Lần tải đầu (chưa có data) — panel dùng để vẽ skeleton */
  loading: boolean;
  error: ApiError | null;
  /** Lỗi UNAUTHORIZED khi tải (session hết hạn) → trang mở lại popup login (US22) */
  unauthorized: boolean;
  /** Tải lại ba danh sách cho cùng locale (error retry) */
  refresh: () => void;
  /** Bỏ yêu thích — thành công thì gỡ row khỏi list ngay; lỗi ném ApiError */
  unsaveFavorite: (vocabularyId: number) => Promise<void>;
  /** Lưu ghi chú (upsert) — cập nhật note + updatedAt trong list; lỗi ném ApiError */
  updateNote: (vocabularyId: number, note: string) => Promise<void>;
  /** Xóa ghi chú — gỡ row khỏi list; lỗi ném ApiError */
  removeNote: (vocabularyId: number) => Promise<void>;
  /** Bỏ bookmark — gỡ row khỏi list; lỗi ném ApiError */
  removeBookmark: (scriptId: number) => Promise<void>;
}

/**
 * Hook dữ liệu /my-library (ticket 14) — gộp 3 list của Library API.
 * - `user` null (guest/chưa phục hồi session) → KHÔNG fetch (gating ở page). Đổi
 *   locale → tự refetch ba list song song; request cũ bị huỷ (AbortController —
 *   không ghi đè mới). Dep theo `user` OBJECT reference: đăng nhập lại (kể cả cùng
 *   user sau khi session hết hạn giữa chừng) → refetch; logout → xoá dữ liệu cũ.
 * - Giữ `data` cũ trong lúc reload nên đổi tab/ngôn ngữ không nhấp nháy.
 * - Mutation thành công cập nhật state CỤC BỘ ngay (không refetch cả list) — "cập
 *   nhật ngay" theo checklist; lỗi ném ApiError để UI toast + dữ liệu giữ nguyên.
 */
export function useLibrary(locale: string, user: User | null): UseLibraryResult {
  const [data, setData] = useState<LibraryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    // Guest / chưa xác nhận login → không fetch, xoá dữ liệu cũ (tránh hiện dữ
    // liệu của session trước sau khi logout).
    if (!user) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchFavorites(locale, signal),
      fetchNotes(locale, signal),
      fetchBookmarks(locale, signal),
    ])
      .then(([favorites, notes, bookmarks]) => {
        if (signal.aborted) return;
        setData({ favorites: favorites.favorites, notes: notes.notes, bookmarks: bookmarks.bookmarks });
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (signal.aborted) return;
        setError(toApiError(err));
        setLoading(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, user, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  const mutate = useCallback((fn: (d: LibraryData) => LibraryData) => {
    setData((prev) => (prev ? fn(prev) : prev));
  }, []);

  const unsaveFavorite = useCallback(
    async (vocabularyId: number) => {
      try {
        await apiRemoveFavorite(vocabularyId);
        mutate((d) => ({
          ...d,
          favorites: d.favorites.filter((f) => f.vocabularyId !== vocabularyId),
        }));
      } catch (err) {
        throw toApiError(err);
      }
    },
    [mutate],
  );

  const updateNote = useCallback(
    async (vocabularyId: number, note: string) => {
      try {
        const saved = await apiSaveNote(vocabularyId, note);
        mutate((d) => ({
          ...d,
          // Sắp lại mới nhất trước (server ORDER BY updated_at DESC) — sửa note
          // làm `updated_at` đổi nên thứ tự row có thể dịch chuyển.
          notes: [...d.notes]
            .map((n) => (n.vocabularyId === vocabularyId ? { ...n, note: saved.note, updatedAt: saved.updatedAt } : n))
            .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
        }));
      } catch (err) {
        throw toApiError(err);
      }
    },
    [mutate],
  );

  const removeNote = useCallback(
    async (vocabularyId: number) => {
      try {
        await apiDeleteNote(vocabularyId);
        mutate((d) => ({
          ...d,
          notes: d.notes.filter((n) => n.vocabularyId !== vocabularyId),
        }));
      } catch (err) {
        throw toApiError(err);
      }
    },
    [mutate],
  );

  const removeBookmark = useCallback(
    async (scriptId: number) => {
      try {
        await apiRemoveBookmark(scriptId);
        mutate((d) => ({
          ...d,
          bookmarks: d.bookmarks.filter((b) => b.scriptId !== scriptId),
        }));
      } catch (err) {
        throw toApiError(err);
      }
    },
    [mutate],
  );

  const unauthorized =
    !!error && (error instanceof ApiError ? error.code === 'UNAUTHORIZED' : false);

  return {
    data,
    loading,
    error,
    unauthorized,
    refresh,
    unsaveFavorite,
    updateNote,
    removeNote,
    removeBookmark,
  };
}
