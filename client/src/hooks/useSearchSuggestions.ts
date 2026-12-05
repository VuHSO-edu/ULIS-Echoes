import { useEffect, useState } from 'react';
import {
  buildSearchHints,
  fetchSearch,
  SEARCH_HINT_LIMIT,
  type SearchData,
  type SearchHint,
} from '../lib/search';
import { ApiError, toApiError } from '../lib/api';

interface UseSearchSuggestionsResult {
  /** Payload search thô (giữ lại khi đang gõ/đổi locale — hint cũ không nhấp nháy) */
  data: SearchData | null;
  /** ≤6 gợi ý đã phẳng bằng buildSearchHints */
  hints: SearchHint[];
  loading: boolean;
  error: ApiError | null;
}

/**
 * Gợi ý autocomplete cho SearchBar (ticket 21 · §6.3 · US38–39/67).
 * Debounce 300ms rồi gọi search API với `limit=6` (server exact-first + ưu tiên
 * locale đang chọn + dấu-insensitive). Đổi q / locale → huỷ request cũ (abort)
 * — không chồng kết quả cũ. q rỗng → rỗng sạch, không fetch.
 */
export function useSearchSuggestions(query: string, locale: string, delay = 300): UseSearchSuggestionsResult {
  const [data, setData] = useState<SearchData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const timer = setTimeout(() => {
      setLoading(data === null);
      setError(null);

      fetchSearch(trimmed, locale, { limit: SEARCH_HINT_LIMIT, signal })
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
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmed, locale, delay]);

  return { data, hints: data ? buildSearchHints(data) : [], loading, error };
}
