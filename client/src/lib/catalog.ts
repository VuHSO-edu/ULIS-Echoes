import { http } from './api';

/**
 * Catalog API — khu vực "Nội dung chính" (ticket 05, ticket 06 dùng).
 * Shape trùng server `GET /api/content/catalog`: 3 danh mục, mỗi danh mục đủ
 * subgroup theo taxonomy spec kèm nhãn theo locale; nhóm có dữ liệu kèm item
 * preview, nhóm trống `empty: true` để client vẽ thẻ "Sắp cập nhật" (US10).
 */

export interface CatalogItem {
  slug: string;
  /** Tên theo locale (server merge item_locales) */
  name: string;
  /** Tag chủ đề, dải ngăn cách bởi "·" */
  tags: string;
  /** Ảnh placeholder — null khi chưa có ảnh thật (client tự vẽ cục bộ) */
  image_url: string | null;
  /** Nhãn con đầy đủ từ DB cho preview card (§7.4) */
  subgroup_label: string;
}

export interface CatalogSubgroup {
  key: string;
  label: string;
  empty: boolean;
  items: CatalogItem[];
}

export interface CatalogCategory {
  key: string;
  label: string;
  subgroups: CatalogSubgroup[];
}

export interface CatalogData {
  /** Locale thực tế server dùng (mềm: sai → fallback 'vi') */
  locale: string;
  categories: CatalogCategory[];
}

/** Fetch catalog theo locale. `signal` cho phép huỷ request cũ khi đổi ngôn ngữ. */
export async function fetchCatalog(locale = 'vi', signal?: AbortSignal): Promise<CatalogData> {
  return http.get<CatalogData>('/content/catalog', { params: { locale }, signal });
}
