import { useCallback, useEffect, useState } from 'react';
import { fetchScripts, type ScriptsData } from '../lib/scripts';
import { ApiError, toApiError } from '../lib/api';

interface UseScriptsResult {
  /** Payload Script Library (giữ payload cũ khi đang reload ngôn ngữ — không mất state) */
  data: ScriptsData | null;
  loading: boolean;
  error: ApiError | null;
  /** Tải lại cho cùng locale (error retry) */
  refresh: () => void;
}

/**
 * Đọc Script Library theo locale cột phải đang chọn. Đổi locale → tự refetch
 * song ngữ (cột trái vi bất biến, cột phải đổi) trong khi GIỮ data cũ — không
 * nhấp nháy, không mất tab tình huống đang chọn (US26 — đổi không reload).
 */
export function useScripts(locale: string): UseScriptsResult {
  const [data, setData] = useState<ScriptsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(data === null);
    setError(null);

    fetchScripts(locale, signal)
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
  }, [locale, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { data, loading, error, refresh };
}
