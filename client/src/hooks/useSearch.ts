import { useCallback, useEffect, useState } from 'react';
import { fetchSearch, type SearchData } from '../lib/search';
import { ApiError, toApiError } from '../lib/api';

interface UseSearchResult {
  /** Payload kết quả (giữ payload cũ khi đang reload query/locale mới — không flash) */
  data: SearchData | null;
  loading: boolean;
  /** Lỗi network/hạ tầng (error+data → UI giữ kết quả cũ + toast, §9) */
  error: ApiError | null;
  /** Tải lại cùng query/locale (error retry cục bộ) */
  refresh: () => void;
}

/**
 * Tìm kiếm theo từ khóa + locale đang chọn. Đổi q / đổi ngôn ngữ → tự refetch
 * trong khi GIỮ kết quả cũ (không flash, không mất "kết quả cũ" khi error — §9).
 * q rỗng → trạng thái rỗng sạch (US69 — không lỗi chết khi thiếu tham số).
 */
export function useSearch(q: string, locale: string): UseSearchResult {
  const [data, setData] = useState<SearchData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [nonce, setNonce] = useState(0);
  const trimmed = q.trim();

  useEffect(() => {
    if (!trimmed) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    setLoading(data === null);
    setError(null);

    fetchSearch(trimmed, locale, { signal })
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
  }, [trimmed, locale, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { data, loading, error, refresh };
}
