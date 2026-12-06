import { http, type ApiError } from './api';

// Re-export cho tầng UI dùng chung (unwrap lỗi envelope → ApiError).
export { ApiError };

/**
 * Community API client (ticket 24) — đọc CÔNG KHAI + thao tác ghi gated
 * (guest → 401 → client mở popup login, US22). Định nghĩa song song với
 * `/api/community/*` ticket 23: suggestions mới nhất trước · comments mới nhất
 * trước + phân trang 10/lần · upvote 1 lượt/user + toggle.
 *
 * Chuỗi tin cậy (R4-F2): huy hiệu 2 trạng thái là CHUỖI CỐ ĐỊNH tiếng Việt ở
 * MỌI locale (không biến thể EN "ULIS verified") — tách thành hằng để UI đồng
 * bộ một nguồn. Giới hạn độ dài spec §15 (đồng bộ server): comment ≤500 ·
 * thuật ngữ ≤80 · bản dịch ≤200 · ngữ cảnh ≤500 (UI counter hiểu data-over).
 */

/** Giới hạn độ dài (spec §15 · đồng bộ server ticket 23). */
export const TERM_MAX = 80;
export const TRANSLATION_MAX = 200;
export const CONTEXT_MAX = 500;
export const COMMENT_MAX = 500;
/** Nạp thêm comment 10/lần khi bấm "Xem thêm" (US64). */
export const COMMENT_PAGE = 10;

/** Huy hiệu trạng thái — chuỗi cố định, mọi locale (R4-F2, không biến thể EN). */
export const BADGE_REVIEWED = 'Đã được Giảng viên ULIS kiểm duyệt';
export const BADGE_PENDING = 'Đang chờ rà soát';

export interface SuggestionAuthor {
  id: number;
  displayName: string;
}

export interface Suggestion {
  id: number;
  author: SuggestionAuthor;
  term: string;
  translation: string;
  targetLang: string;
  context: string;
  status: 'reviewed' | 'pending';
  upvotes: number;
  upvotedByMe: boolean;
  commentCount: number;
  createdAt: string;
}

export interface CommunityComment {
  id: number;
  author: SuggestionAuthor;
  message: string;
  createdAt: string;
}

export interface CommentsData {
  suggestionId: number;
  comments: CommunityComment[];
  hasMore: boolean;
  nextOffset?: number;
}

export interface CreateSuggestionInput {
  term: string;
  translation: string;
  targetLang: string;
  context: string;
}

export interface CreateSuggestionResult {
  suggestion: Suggestion;
}

export interface CreateCommentResult {
  comment: CommunityComment;
  commentCount: number;
}

export interface DeleteCommentResult {
  commentId: number;
  deleted: boolean;
  commentCount: number;
}

export interface UpvoteResult {
  suggestionId: number;
  upvoted: boolean;
  upvotes: number;
}

/** GET /api/community/suggestions — danh sách đề xuất (công khai, mới nhất trước). */
export function fetchSuggestions(signal?: AbortSignal): Promise<{ suggestions: Suggestion[] }> {
  return http.get<{ suggestions: Suggestion[] }>('/community/suggestions', { signal });
}

/** POST /api/community/suggestions — tạo đề xuất (GATED; trả suggestion status=pending). */
export function createSuggestion(input: CreateSuggestionInput): Promise<CreateSuggestionResult> {
  return http.post<CreateSuggestionResult>('/community/suggestions', {
    term: input.term,
    translation: input.translation,
    targetLang: input.targetLang,
    context: input.context,
  });
}

/** GET /api/community/suggestions/:id/comments — mới nhất trước, offset ×10 (public). */
export function fetchComments(
  suggestionId: number,
  offset = 0,
  signal?: AbortSignal,
): Promise<CommentsData> {
  return http.get<CommentsData>(
    `/community/suggestions/${suggestionId}/comments`,
    { params: { offset }, signal },
  );
}

/** POST /api/community/suggestions/:id/comments — tạo comment ≤500 (GATED). */
export function createComment(suggestionId: number, message: string): Promise<CreateCommentResult> {
  return http.post<CreateCommentResult>(`/community/suggestions/${suggestionId}/comments`, {
    message,
  });
}

/** DELETE /api/community/comments/:id — xóa comment CỦA MÌNH (GATED; khác → 403). */
export function deleteComment(commentId: number): Promise<DeleteCommentResult> {
  return http.delete<DeleteCommentResult>(`/community/comments/${commentId}`);
}

/** POST /api/community/suggestions/:id/upvote — thêm upvote (GATED, 1 lượt/user). */
export function upvoteSuggestion(suggestionId: number): Promise<UpvoteResult> {
  return http.post<UpvoteResult>(`/community/suggestions/${suggestionId}/upvote`);
}

/** DELETE /api/community/suggestions/:id/upvote — bỏ upvote (GATED). */
export function unvoteSuggestion(suggestionId: number): Promise<UpvoteResult> {
  return http.delete<UpvoteResult>(`/community/suggestions/${suggestionId}/upvote`);
}
