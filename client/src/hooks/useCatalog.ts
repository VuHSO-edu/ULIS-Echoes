import { useCallback, useEffect, useState } from 'react';
import { fetchCatalog, type CatalogData } from '../lib/catalog';

export type CatalogLocale = string;

interface UseCatalogResult {
  /** Payload catalog (giữ payload cũ khi đang reload ngôn ngữ khác — không mất state) */
  data: CatalogData | null;
  loading: boolean;
  error: Error | null;
  /** Tải lại cho cùng locale (error retry) */
  refresh: () => void;
}

/**
 * Đọc catalog theo locale đang chọn. Đổi locale → tự refetch; request cũ bị
 * huỷ (AbortController) để không ghi đè kết quả mới. Giữ `data` cũ trong lúc
 * reload nên UI không nhấp nháy và state (subgroup tab) không mất.
 */
export function useCatalog(locale: CatalogLocale): UseCatalogResult {
  const [data, setData] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    // Giữ dữ liệu cũ trong lúc reload — chỉ hiện loading khi chưa có gì.
    setLoading(data === null);
    setError(null);

    fetchCatalog(locale, signal)
      .then((next) => {
        if (signal.aborted) return;
        setData(next);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (signal.aborted) return;
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { data, loading, error, refresh };
}
