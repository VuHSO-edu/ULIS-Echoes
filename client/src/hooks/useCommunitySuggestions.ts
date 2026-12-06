import { useCallback, useEffect, useState } from 'react';
import {
  fetchSuggestions,
  upvoteSuggestion,
  unvoteSuggestion,
  type Suggestion,
} from '../lib/community';
import { toApiError } from '../lib/api';
import type { ApiError } from '../lib/api';
import type { User } from '../lib/authApi';

interface UseCommunitySuggestionsResult {
  suggestions: Suggestion[];
  loading: boolean;
  error: ApiError | null;
  /** Tải lại (error retry). */
  refresh: () => void;
  /** Toggle upvote 1 suggestion — optimistic, rollback nếu API lỗi; ném ApiError. */
  toggleUpvote: (suggestion: Suggestion) => Promise<void>;
  /** Thêm suggestion mới (sau khi create) — prepend vào đầu list "Đang chờ rà soát". */
  prependSuggestion: (suggestion: Suggestion) => void;
  /** Cập nhật commentCount cho 1 suggestion (sau khi tạo/xóa comment). */
  patchCommentCount: (suggestionId: number, count: number) => void;
}

/**
 * Community feed (ticket 24 · §7.7) — danh sách đề xuất công khai + trạng thái
 * upvote theo session. Đọc không cần login (server trả upvotedByMe khi có
 * cookie); refetch khi user đổi (login/logout → upvotedByMe phải đúng người xem).
 * - toggleUpvote: optimistic (flip ngay), rollback + ném ApiError để UI toast.
 * - prependSuggestion/patchCommentCount: mutation CỤC BỘ, không refetch cả list.
 */
export function useCommunitySuggestions(user: User | null): UseCommunitySuggestionsResult {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [nonce, setNonce] = useState(0);

  const userId = user?.id ?? null;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError(null);

    fetchSuggestions(signal)
      .then((d) => {
        if (signal.aborted) return;
        setSuggestions(d.suggestions);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (signal.aborted) return;
        setError(toApiError(err));
        setLoading(false);
      });

    return () => controller.abort();
  }, [userId, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  const toggleUpvote = useCallback(async (suggestion: Suggestion) => {
    const wasVoted = suggestion.upvotedByMe;
    // Optimistic — flip ngay, rollback nếu API lỗi (server idempotent).
    setSuggestions((prev) =>
      prev.map((s) =>
        s.id === suggestion.id
          ? { ...s, upvotedByMe: !wasVoted, upvotes: Math.max(0, s.upvotes + (wasVoted ? -1 : 1)) }
          : s,
      ),
    );
    try {
      const result = wasVoted
        ? await unvoteSuggestion(suggestion.id)
        : await upvoteSuggestion(suggestion.id);
      setSuggestions((prev) =>
        prev.map((s) =>
          s.id === result.suggestionId ? { ...s, upvotedByMe: result.upvoted, upvotes: result.upvotes } : s,
        ),
      );
    } catch (err) {
      setSuggestions((prev) =>
        prev.map((s) => (s.id === suggestion.id ? suggestion : s)),
      );
      throw toApiError(err);
    }
  }, []);

  const prependSuggestion = useCallback((suggestion: Suggestion) => {
    setSuggestions((prev) => [suggestion, ...prev]);
  }, []);

  const patchCommentCount = useCallback((suggestionId: number, count: number) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === suggestionId ? { ...s, commentCount: count } : s)),
    );
  }, []);

  return { suggestions, loading, error, refresh, toggleUpvote, prependSuggestion, patchCommentCount };
}
