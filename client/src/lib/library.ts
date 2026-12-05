import { http, type ApiError } from './api';

// Re-export cho tầng UI dùng chung (unwrap lỗi envelope → ApiError).
export { ApiError };

/**
 * Library API client (ticket 13 → UI /my-library ticket 14).
 * Shape trùng server `GET /api/library/*` — ba loại dữ liệu cá nhân gated
 * (guest → 401 → client mở popup login, US22). List trả kèm `locale` thực tế
 * (mềm: server fallback `vi`) và payload JOIN đủ dữ liệu cho /my-library:
 *   favorites = từ + IPA + tên item + term_vi (mặt trước flipcard)
 *   notes     = note + item nguồn
 *   bookmarks = script + tình huống + title/body theo locale
 */

export interface FavoriteItem {
  vocabularyId: number;
  createdAt: string;
  /** Bậc từ vựng 1–4 (tier cố định) */
  tier: number;
  /** Tiêu đề phụ bậc (server trả `tier_label_vi`) */
  tierLabel: string;
  /** Từ theo ngôn ngữ đang xem */
  term: string;
  /** Tên tiếng Việt gốc — mặt trước flipcard, luôn có (mọi locale) */
  termVi: string;
  /** Phiên âm theo hệ chữ locale (font-ipa) */
  phonetic: string;
  explanation: string;
  itemId: number;
  itemSlug: string;
  /** Tên mục nguồn theo locale (COALESCE về vi) */
  itemName: string;
  itemCategory: string;
}

export interface NoteItem {
  vocabularyId: number;
  /** Nội dung ghi chú ≤1000 ký tự */
  note: string;
  updatedAt: string;
  term: string;
  termVi: string;
  phonetic: string;
  explanation: string;
  itemId: number;
  itemSlug: string;
  itemName: string;
  itemCategory: string;
}

export interface BookmarkItem {
  scriptId: number;
  createdAt: string;
  scriptSlug: string;
  /** Key tình huống (vd: dining_table / tour_guide) */
  scenario: string;
  scenarioLabelVi: string;
  viTitle: string;
  /** Tiêu đề kịch bản theo locale (COALESCE về vi) */
  title: string;
  body: string;
}

export interface FavoritesData {
  locale: string;
  favorites: FavoriteItem[];
}

export interface NotesData {
  locale: string;
  notes: NoteItem[];
}

export interface BookmarksData {
  locale: string;
  bookmarks: BookmarkItem[];
}

/** PUT /notes/:id trả lại bản ghi chuẩn sau upsert (create HOẶC update). */
export interface NoteSaveResult {
  vocabularyId: number;
  note: string;
  updatedAt: string;
}

/** POST favorites/bookmarks xác nhận trạng thái toggle (idempotent). */
export interface LibToggleResult {
  ok?: boolean;
  favorited?: boolean;
  bookmarked?: boolean;
  vocabularyId?: number;
  scriptId?: number;
}

/** GET /api/library/favorites — danh sách từ đã lưu của user. */
export function fetchFavorites(
  locale = 'vi',
  signal?: AbortSignal,
): Promise<FavoritesData> {
  return http.get<FavoritesData>('/library/favorites', { params: { locale }, signal });
}

/** POST /api/library/favorites/:id — thêm tim (idempotent — 1 từ 1 lần). */
export function addFavorite(
  vocabularyId: number,
  locale = 'vi',
): Promise<LibToggleResult> {
  return http.post<LibToggleResult>(
    `/library/favorites/${vocabularyId}`,
    undefined,
    { params: { locale } },
  );
}

/** DELETE /api/library/favorites/:id — bỏ tim (idempotent). */
export function removeFavorite(vocabularyId: number): Promise<LibToggleResult> {
  return http.delete<LibToggleResult>(`/library/favorites/${vocabularyId}`);
}

/** GET /api/library/notes — danh sách ghi chú của user. */
export function fetchNotes(
  locale = 'vi',
  signal?: AbortSignal,
): Promise<NotesData> {
  return http.get<NotesData>('/library/notes', { params: { locale }, signal });
}

/** PUT /api/library/notes/:id {note} — tạo HOẶC sửa (upsert, ≤1000 ký tự). */
export function saveNote(vocabularyId: number, note: string): Promise<NoteSaveResult> {
  return http.put<NoteSaveResult>(`/library/notes/${vocabularyId}`, { note });
}

/** DELETE /api/library/notes/:id — xóa ghi chú (idempotent). */
export function deleteNote(vocabularyId: number): Promise<LibToggleResult> {
  return http.delete<LibToggleResult>(`/library/notes/${vocabularyId}`);
}

/** GET /api/library/bookmarks — danh sách kịch bản đã lưu. */
export function fetchBookmarks(
  locale = 'vi',
  signal?: AbortSignal,
): Promise<BookmarksData> {
  return http.get<BookmarksData>('/library/bookmarks', { params: { locale }, signal });
}

/** POST /api/library/bookmarks/:id — đánh dấu (idempotent). */
export function addBookmark(scriptId: number): Promise<LibToggleResult> {
  return http.post<LibToggleResult>(`/library/bookmarks/${scriptId}`);
}

/** DELETE /api/library/bookmarks/:id — bỏ đánh dấu (idempotent). */
export function removeBookmark(scriptId: number): Promise<LibToggleResult> {
  return http.delete<LibToggleResult>(`/library/bookmarks/${scriptId}`);
}
