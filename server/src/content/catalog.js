/**
 * Catalog API — khu vực "Nội dung chính" cho landing (ticket 05).
 *
 * GET /api/content/catalog?locale=vi
 *
 * Trả catalog cấu trúc nội dung: 3 danh mục (Ẩm thực · Văn hóa · Kiến trúc), mỗi
 * danh mục ĐỦ nhóm con theo dải phân loại của spec (taxonomy.js), nhãn theo locale
 * yêu cầu; nhóm con có dữ liệu kèm item preview (slug · tên · tag chủ đề · image_url),
 * nhóm trống đánh dấu `empty: true` để client vẽ thẻ "Sắp cập nhật" (US10 / R3-F4).
 *
 * Xử lý locale MỀM: tham số không thuộc 6 mã → fallback `vi`, không crash; response
 * `data.locale` báo locale thực tế đã dùng để client biết (US13 default vi).
 */
import { ok } from '../lib/envelope.js';
import { LOCALES } from '../seed/schema.js';
import { TAXONOMY_CATEGORIES } from './taxonomy.js';

/** Chuẩn hóa tham số locale; không hợp lệ → 'vi' (mềm, không ném lỗi). */
export function resolveLocale(value) {
  const raw = String(value ?? '').trim().toLowerCase();
  return LOCALES.includes(raw) ? raw : 'vi';
}

/**
 * Tạo payload catalog từ DB (pure — test được trực tiếp nếu cần).
 * @param {object} db DatabaseSync đã seed
 * @param {object} [opts]
 * @param {string} [opts.locale] locale yêu cầu (mặc định 'vi' qua resolveLocale)
 * @returns {{ locale: string, categories: Array<object> }}
 */
export function getCatalog(db, { locale } = {}) {
  const resolved = resolveLocale(locale);

  // Item preview theo category + subgroup, tên lấy theo locale (seed đảm bảo đủ 6 locale).
  const rows = db
    .prepare(
      `SELECT i.slug, i.category, i.subgroup_key, i.subgroup_label_vi, i.tags, i.image_url,
              il.name
         FROM items i
         JOIN item_locales il ON il.item_id = i.id AND il.locale = ?
        ORDER BY i.category, i.subgroup_key, i.sort_order`,
    )
    .all(resolved);

  const byGroup = new Map();
  for (const r of rows) {
    const k = `${r.category}::${r.subgroup_key}`;
    if (!byGroup.has(k)) byGroup.set(k, []);
    byGroup.get(k).push({
      slug: r.slug,
      name: r.name,
      tags: r.tags,
      image_url: r.image_url,
      subgroup_label: r.subgroup_label_vi, // nhãn con đầy đủ (sẵn trong DB) cho preview card
    });
  }

  const categories = TAXONOMY_CATEGORIES.map((cat) => ({
    key: cat.key,
    label: cat.label[resolved],
    subgroups: cat.subgroups.map((sg) => {
      const items = byGroup.get(`${cat.key}::${sg.key}`) ?? [];
      return {
        key: sg.key,
        label: sg.label[resolved],
        empty: items.length === 0,
        items,
      };
    }),
  }));

  return { locale: resolved, categories };
}

/** Boot route catalog vào app (dùng chung cho dev/prod và test qua `boot`). */
export function bootCatalog(app) {
  app.get('/api/content/catalog', (req, res) => {
    ok(res, getCatalog(app.get('db'), { locale: req.query.locale }));
  });
}
