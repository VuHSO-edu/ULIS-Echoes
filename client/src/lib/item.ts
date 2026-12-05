import { http } from './api';

/**
 * Item API — trang chi tiết `/item/:slug` (ticket 07 + 08).
 * Shape trùng server `GET /api/content/items/:slug?locale=`:
 * - metadata + tên/phiên âm theo locale (US16)
 * - bài viết 4 đoạn `sections` (US56)
 * - từ vựng 4 bậc `vocabulary` kèm tier_label (US57)
 * - `category_label` theo locale cho breadcrumb (§8)
 * - slug sai → server 404 envelope NOT_FOUND → ApiError (client render trang 404, US69)
 */

export interface ItemVocabularyWord {
  /** Từ theo ngôn ngữ đang xem (bản dịch/long-form theo locale) */
  term: string;
  /** Tên tiếng Việt gốc — mặt trước flipcard §6.8 (luôn có, mọi locale) */
  term_vi: string;
  /** Phiên âm theo hệ chữ của ngôn ngữ đang xem (IPA/Pinyin/Romaji/…) */
  phonetic: string;
  explanation: string;
}

export interface ItemVocabularyTier {
  /** 1–4, bậc cố định (Tên gọi · Nguyên liệu · Động từ · Thuật ngữ văn hóa) */
  tier: number;
  /** Tiêu đề phụ của bậc (server trả theo DB — vi) */
  tier_label: string;
  words: ItemVocabularyWord[];
}

export interface ItemData {
  slug: string;
  /** Locale thực tế server dùng (mềm: sai → fallback 'vi') */
  locale: string;
  name: string;
  /** Tên tiếng Việt gốc — nút loa tên mục đọc tiếng Việt (ticket 15 · US17) */
  name_vi: string;
  phonetic: string;
  category: string;
  /** Nhãn danh mục theo locale — cho breadcrumb */
  category_label: string;
  subgroup_key: string;
  subgroup_label: string;
  tags: string;
  /** Ảnh placeholder — null khi chưa có ảnh thật (client vẽ type-at-scale cục bộ) */
  image_url: string | null;
  /** Bài viết 4 đoạn cố định (Giới thiệu chung · Nguồn gốc · Đặc trưng · Mẹo) */
  sections: string[];
  vocabulary: ItemVocabularyTier[];
}

/** Fetch chi tiết mục theo slug + locale. `signal` cho phép huỷ request cũ khi đổi ngôn ngữ. */
export async function fetchItem(slug: string, locale = 'vi', signal?: AbortSignal): Promise<ItemData> {
  return http.get<ItemData>(`/content/items/${encodeURIComponent(slug)}`, { params: { locale }, signal });
}
