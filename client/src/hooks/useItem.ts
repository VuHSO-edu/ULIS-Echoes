import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchItem, type ItemData } from '../lib/item';
import { ApiError, toApiError } from '../lib/api';

export type ItemLocale = string;

interface UseItemResult {
  /** Payload mục — giữ payload cũ khi đang reload ngôn ngữ khác (không mất state/scroll) */
  data: ItemData | null;
  loading: boolean;
  error: ApiError | null;
  /** Slug không tồn tại (server trả 404 NOT_FOUND) → client render trang 404 riêng (US69) */
  notFound: boolean;
  /** Tải lại cho cùng slug+locale (error retry) */
  refresh: () => void;
}

/**
 * Đọc chi tiết mục theo slug + locale đang chọn.
 * - Đổi locale → tự refetch, giữ `data` cũ trong lúc reload (UI không nhấp nháy,
 *   vị trí cuộn không mất); request cũ bị huỷ (AbortController).
 * - Đổi slug (sang item khác) → xoá `data` về skeleton mới.
 * - Lỗi 404 (slug sai) → chuẩn hoá qua `toApiError` → `notFound = true`.
 */
export function useItem(slug: string, locale: ItemLocale): UseItemResult {
  const [data, setData] = useState<ItemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [nonce, setNonce] = useState(0);
  const prevSlug = useRef<string | null>(null);

  // Tính trước: slug có thay đổi so với render trước hay không.
  const slugChanged = prevSlug.current !== slug;
  prevSlug.current = slug;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setError(null);
    // Slug mới (item khác) → về skeleton; đổi locale → giữ `data` cũ không flash.
    if (slugChanged) setData(null);
    setLoading(!data || slugChanged);

    fetchItem(slug, locale, signal)
      .then((next) => {
        if (signal.aborted) return;
        setData(next);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (signal.aborted) return;
        setError(toApiError(err));
        setLoading(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, locale, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  const notFound = !!error && error instanceof ApiError && error.code === 'NOT_FOUND';

  return { data, loading, error, notFound, refresh };
}
