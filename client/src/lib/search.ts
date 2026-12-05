import { http } from './api';

/**
 * Search API client (ticket 19 → trang /search ticket 20 · US38/62/67).
 * Shape trùng server `GET /api/content/search?q=&locale=&limit=`:
 * 3 nhóm Mục · Từ vựng · Kịch bản; mỗi kết quả kèm metadata dạng khớp
 * `exact` + ngôn ngữ khớp `matched_locale` (chip, US62). `suggestion.term`
 * là thuật ngữ đúng dấu khi không khớp chính xác — vẽ dòng «phở» (F32).
 */

export interface SearchItemHit {
  slug: string;
  /** Tên theo ngôn ngữ đang chọn (dòng kết quả §9 — cột phải) */
  name: string;
  /** Tên tiếng Việt gốc (song ngữ khi khác) */
  name_vi: string;
  phonetic: string;
  /** Nhãn nhóm con (vi, nhất quán catalogue) — "Phở — Món truyền thống (Ẩm thực)" */
  subgroup_label: string;
  /** Nhãn danh mục theo ngôn ngữ đang chọn */
  category_label: string;
  /** Ngôn ngữ khớp — chip [VI]/[EN]/… (US62) */
  matched_locale: string;
  /** Dạng khớp (metadata): khớp chính xác hay gần */
  exact: boolean;
  /** Trường đã khớp trên mục */
  match_in: 'name' | 'article';
  /** Đoạn nhắc từ khóa khi khớp bài viết */
  excerpt: string | null;
}

export interface SearchVocabularyHit {
  id: number;
  /** Thuật ngữ theo ngôn ngữ đang chọn (song ngữ với term_vi) */
  term: string;
  /** Thuật ngữ tiếng Việt gốc */
  term_vi: string;
  /** Thuật ngữ ở chính ngôn ngữ khớp (chip thể hiện "pho (EN)") */
  term_matched: string;
  phonetic: string;
  explanation: string;
  /** Mục chứa — click mở /item/:slug */
  item_slug: string;
  item_name: string;
  item_name_vi: string;
  matched_locale: string;
  exact: boolean;
}

export interface SearchScriptHit {
  id: number;
  slug: string;
  scenario: string;
  scenario_label_vi: string;
  /** Tiêu đề theo ngôn ngữ đang chọn */
  title: string;
  /** Tiêu đề tiếng Việt gốc */
  title_vi: string;
  matched_locale: string;
  exact: boolean;
  match_in: 'title' | 'body';
  /** Đoạn nhắc từ khóa khi khớp nội dung script */
  excerpt: string | null;
}

export interface SearchData {
  /** Locale thực tế server dùng (mềm: sai → fallback 'vi') */
  locale: string;
  /** Từ khóa gốc (đã trim) */
  query: string;
  /** Có kết quả khớp chính xác (dấu đúng) hay không */
  has_exact: boolean;
  /** Gợi ý đúng dấu khi có kết quả nhưng không khớp chính xác («phở») */
  suggestion: { term: string } | null;
  results: {
    items: SearchItemHit[];
    vocabulary: SearchVocabularyHit[];
    scripts: SearchScriptHit[];
  };
}

/** Fetch tìm kiếm theo từ khóa + locale. `signal` huỷ request cũ khi đổi q/locale. */
export interface SearchFetchOptions {
  /** Giới hạn số kết quả mỗi nhóm (mềm: clamp 1..50, mặc định 20) */
  limit?: number;
  signal?: AbortSignal;
}

export function fetchSearch(q: string, locale = 'vi', opts?: SearchFetchOptions): Promise<SearchData> {
  const params: Record<string, string> = { q, locale };
  if (opts?.limit != null) params.limit = String(opts.limit);
  return http.get<SearchData>('/content/search', { params, signal: opts?.signal });
}

/* =========================================================================
   Autocomplete (ticket 21 · §6.3) — gợi ý chạy trên chính payload search API.
   ========================================================================= */

/** Giới hạn gợi ý của SearchBar (tối đa 6 — US38–39). */
export const SEARCH_HINT_LIMIT = 6;

export interface SearchHint {
  id: string;
  /** Nhóm của hit — quyết định điều hướng khi chọn */
  kind: 'item' | 'vocabulary' | 'script';
  /** Route dẫn đích khi chọn (item/vocabulary → /item/:slug; script → /#script-library) */
  target: string;
  /** Nhãn hiển thị trong dropdown */
  label: string;
  /** Ngôn ngữ khớp của hit (server 19) */
  matchedLocale: string;
  exact: boolean;
}

/**
 * Rải payload search thành ≤ `limit` gợi ý phẳng: MỤC trước (dẫn thẳng item),
 * rồi TỪ VỰNG (mở item chứa), rồi KỊCH BẢN. Thứ tự trong từng nhóm do server
 * sắp — exact-first + ưu tiên locale đang chọn (US62/67).
 */
export function buildSearchHints(data: SearchData, limit = SEARCH_HINT_LIMIT): SearchHint[] {
  const hints: SearchHint[] = [];
  const push = (hint: SearchHint) => {
    if (hints.length >= limit) return false;
    hints.push(hint);
    return true;
  };
  for (const item of data.results.items) {
    if (!push({ id: `item-${item.slug}`, kind: 'item', target: `/item/${item.slug}`, label: item.name, matchedLocale: item.matched_locale, exact: item.exact })) return hints;
  }
  for (const v of data.results.vocabulary) {
    if (!push({ id: `vocab-${v.id}`, kind: 'vocabulary', target: `/item/${v.item_slug}`, label: v.term, matchedLocale: v.matched_locale, exact: v.exact })) return hints;
  }
  for (const s of data.results.scripts) {
    if (!push({ id: `script-${s.id}`, kind: 'script', target: '/#script-library', label: s.title, matchedLocale: s.matched_locale, exact: s.exact })) return hints;
  }
  return hints;
}
