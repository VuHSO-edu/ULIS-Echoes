/**
 * Item API — chi tiết mục theo slug + locale (ticket 07).
 *
 * GET /api/content/items/:slug?locale=vi
 *
 * Trả chi tiết MỘT mục cho trang /item/:slug:
 * - metadata: slug · tags · `image_url` (placeholder, luôn null ở MVP) · category/subgroup.
 * - tên + phiên âm theo locale yêu cầu — phiên âm theo đúng hệ chữ từng ngôn ngữ
 *   (IPA cho vi/en/fr · Pinyin zh · Romaji ja · romanization ko) — US16.
 * - bài viết 4 đoạn theo cấu trúc cố định (Giới thiệu chung · Nguồn gốc/lịch sử ·
 *   Đặc trưng & ý nghĩa văn hóa · Mẹo khi giới thiệu/trải nghiệm) — US56.
 *   DB lưu 1 chuỗi, các đoạn ngăn bởi '\n\n' → tách thành mảng `sections`.
 * - từ vựng 8–12 từ nhóm theo 4 bậc cố định, mỗi bậc một `tier_label` — US57.
 *
 * Xử lý mềm/thuộc US69:
 * - slug không tồn tại → 404 theo envelope ({ ok:false, error:{code:'NOT_FOUND'} }).
 * - locale không thuộc 6 mã → fallback `vi`, không crash; data.locale báo locale thực tế.
 */
import { ok } from '../lib/envelope.js';
import { notFound } from '../lib/errors.js';
import { TAXONOMY_CATEGORIES } from './taxonomy.js';
import { resolveLocale } from './catalog.js';

/** Đoạn văn trong bài viết cách nhau bằng dòng trống (seed chuẩn hóa 4 đoạn). */
const SECTION_SEPARATOR = '\n\n';

/**
 * Tạo payload chi tiết mục từ DB (pure — test được trực tiếp).
 * @param {object} db DatabaseSync đã seed
 * @param {object}   opts
 * @param {string}   opts.slug   slug mục (bắt buộc)
 * @param {string}   [opts.locale] locale yêu cầu (mặc định 'vi' qua resolveLocale)
 * @returns {object} payload đầy đủ
 * @throws {HttpError} 404 khi slug không tồn tại
 */
export function getItem(db, { slug, locale } = {}) {
  const resolved = resolveLocale(locale);

  const item = db
    .prepare(
      `SELECT id, slug, category, subgroup_key, subgroup_label_vi, tags, image_url
         FROM items
        WHERE slug = ?`,
    )
    .get(slug);
  if (!item) {
    throw notFound('Không tìm thấy mục', { detail: { slug } });
  }

  // Locale đã resolve — seed đảm bảo đủ 6 locale/mục nên không cần fallback tiếp theo.
  const loc = db
    .prepare('SELECT name, phonetic, article FROM item_locales WHERE item_id = ? AND locale = ?')
    .get(item.id, resolved);

  // Tên tiếng Việt gốc — nút loa tên mục phát âm mẫu TIẾNG VIỆT dù đang xem ở ngôn
  // ngữ khác (ticket 15 · US17 — cùng pattern term_vi; fallback tên locale nếu thiếu).
  const locVi = db
    .prepare('SELECT name FROM item_locales WHERE item_id = ? AND locale = ?')
    .get(item.id, 'vi');

  // Bài viết 4 đoạn: DB lưu chuỗi, các đoạn ngăn '\n\n' → tách thành mảng (US56).
  const sections = (loc.article || '')
    .split(SECTION_SEPARATOR)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  // Từ vựng 8–12 từ nhóm 4 bậc cố định (US57): ORDER BY tier → từng bậc liền mạch.
  // `term_vi` luôn theo bản tiếng Việt (JOIN thêm locale 'vi') — flipcard §6.8
  // cần mặt trước hiện TÊN TIẾNG VIỆT dù đang xem ở ngôn ngữ khác.
  const vocabRows = db
    .prepare(
      `SELECT v.tier, v.tier_label_vi, v.sort_order, vl.term, vl.phonetic, vl.explanation,
              vlvi.term AS term_vi
         FROM vocabulary v
         JOIN vocabulary_locales vl ON vl.vocabulary_id = v.id AND vl.locale = ?
         JOIN vocabulary_locales vlvi ON vlvi.vocabulary_id = v.id AND vlvi.locale = 'vi'
        WHERE v.item_id = ?
        ORDER BY v.tier, v.sort_order`,
    )
    .all(resolved, item.id);

  const vocabulary = [];
  for (const r of vocabRows) {
    if (vocabulary.length === 0 || vocabulary[vocabulary.length - 1].tier !== r.tier) {
      vocabulary.push({ tier: r.tier, tier_label: r.tier_label_vi, words: [] });
    }
    vocabulary[vocabulary.length - 1].words.push({
      term: r.term,
      term_vi: r.term_vi,
      phonetic: r.phonetic,
      explanation: r.explanation,
    });
  }

  // Nhãn danh mục theo locale yêu cầu (breadcrumb §8) — taxonomy là nguồn dịch chuẩn.
  const cat = TAXONOMY_CATEGORIES.find((c) => c.key === item.category);
  const category_label = cat ? cat.label[resolved] : item.category;

  return {
    slug: item.slug,
    locale: resolved,
    name: loc.name,
    name_vi: locVi?.name ?? loc.name,
    phonetic: loc.phonetic,
    category: item.category,
    category_label,
    subgroup_key: item.subgroup_key,
    subgroup_label: item.subgroup_label_vi, // nhãn nhóm con (vi, nhất quán với preview card)
    tags: item.tags,
    image_url: item.image_url, // placeholder: luôn null ở MVP
    sections,
    vocabulary,
  };
}

/**
 * Boot route item vào app (dùng chung cho dev/prod và test qua `boot`).
 * Đăng ký CÙNG nhánh /api/content như catalog; gọi riêng rẽ nên không đè route.
 */
export function bootItem(app) {
  app.get('/api/content/items/:slug', (req, res) => {
    ok(res, getItem(app.get('db'), { slug: req.params.slug, locale: req.query.locale }));
  });
}
