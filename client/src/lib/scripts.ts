import { http } from './api';

/**
 * Scripts API client (ticket 17 → UI Script Library ticket 18).
 * Shape trùng server `GET /api/content/scripts?locale=`:
 * mỗi script trả SONG NGỮ — `title_vi`/`body_vi` (bản tiếng Việt gốc, cột trái
 * + loa) + `title`/`body` (bản theo locale yêu cầu, cột phải). `id` số dùng
 * cho bookmark (`/library/bookmarks/:id`).
 */
export interface ScriptData {
  id: number;
  slug: string;
  /** Key tình huống (tour_guide / dining_table / cultural_exchange) */
  scenario: string;
  /** Nhãn tình huống tiếng Việt (tab script — design §6.10 type 3) */
  scenario_label_vi: string;
  vi_title: string;
  sort_order: number;
  /** Tiêu đề theo ngôn ngữ đang chọn (cột phải) */
  title: string;
  /** Nội dung theo ngôn ngữ đang chọn (cột phải) */
  body: string;
  /** Tiêu đề tiếng Việt gốc (cột trái) */
  title_vi: string;
  /** Nội dung tiếng Việt gốc (cột trái + AudioPlayer) */
  body_vi: string;
}

export interface ScriptsData {
  /** Locale thực tế server dùng (mềm: sai → fallback 'vi') */
  locale: string;
  scripts: ScriptData[];
}

/** Fetch 3 kịch bản theo locale yêu cầu (cột phải). `signal` huỷ request cũ. */
export function fetchScripts(locale = 'vi', signal?: AbortSignal): Promise<ScriptsData> {
  return http.get<ScriptsData>('/content/scripts', { params: { locale }, signal });
}
