/**
 * Scripts API — Script Library (ticket 17 · design §7.5b · US25–26/59/61).
 *
 * GET /api/content/scripts?locale=vi
 *
 * Trả 3 kịch bản "tổng theo tình huống" (tour_guide · dining_table ·
 * cultural_exchange), mỗi cái đủ nội dung SONG NGỮ: bản tiếng Việt gốc
 * (`body_vi`/`title_vi`) + bản theo locale yêu cầu (`title`/`body`) để section
 * Script Library vẽ 2 cột cạnh nhau (design §7.5b — Việt + ngôn ngữ đang chọn).
 * KHÔNG nhân script theo món — đúng bản chất "script tổng" (US59/61).
 *
 * Xử lý locale MỀM (như catalog/item): tham số không thuộc 6 mã → fallback `vi`,
 * không crash; response `data.locale` báo locale thực tế đã dùng.
 */
import { ok } from '../lib/envelope.js';
import { resolveLocale } from './catalog.js';

/**
 * Tạo payload Script Library từ DB (pure — test được trực tiếp).
 * Mỗi script luôn kèm `body_vi`/`title_vi` (JOIN bảng variant locale 'vi') dù
 * đang xem ở ngôn ngữ khác — plugin loa + cột tiếng Việt luôn có nguồn.
 * @param {object} db DatabaseSync đã seed
 * @param {object} [opts]
 * @param {string} [opts.locale] locale yêu cầu (mặc định 'vi' qua resolveLocale)
 * @returns {{ locale: string, scripts: Array<object> }}
 */
export function getScripts(db, { locale } = {}) {
  const resolved = resolveLocale(locale);

  const rows = db
    .prepare(
      `SELECT s.id, s.slug, s.scenario, s.scenario_label_vi, s.vi_title, s.sort_order,
              sv.title, sv.body
         FROM scripts s
         JOIN script_variants sv ON sv.script_id = s.id AND sv.locale = ?
        ORDER BY s.sort_order`,
    )
    .all(resolved);
  // Bản tiếng Việt cho MỌI script — cột trái song ngữ + loa luôn đọc tiếng Việt.
  const viRows = db
    .prepare(
      `SELECT sv.script_id, sv.title, sv.body
         FROM script_variants sv
        WHERE sv.locale = 'vi'`,
    )
    .all();
  const viByScript = new Map(viRows.map((r) => [Number(r.script_id), r]));

  const scripts = rows.map((r) => {
    const vi = viByScript.get(r.id) || {};
    return {
      id: Number(r.id), // id số — nút bookmark dùng POST /library/bookmarks/:id (ticket 13)
      slug: r.slug,
      scenario: r.scenario,
      scenario_label_vi: r.scenario_label_vi,
      vi_title: r.vi_title,
      sort_order: r.sort_order,
      // Bản theo locale yêu cầu (song ngữ cột phải) — fallback tiếng Việt nếu thiếu.
      title: r.title || r.vi_title,
      body: r.body,
      // Bản tiếng Việt gốc (cột trái + loa) — fallback nội dung locale nếu thiếu.
      title_vi: vi.title || r.vi_title,
      body_vi: vi.body || r.body,
    };
  });

  return { locale: resolved, scripts };
}

/** Boot route scripts vào app (dùng chung cho dev/prod và test qua `boot`). */
export function bootScripts(app) {
  app.get('/api/content/scripts', (req, res) => {
    ok(res, getScripts(app.get('db'), { locale: req.query.locale }));
  });
}
