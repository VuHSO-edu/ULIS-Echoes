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
export function fetchSearch(q: string, locale = 'vi', signal?: AbortSignal): Promise<SearchData> {
  return http.get<SearchData>('/content/search', { params: { q, locale }, signal });
}
