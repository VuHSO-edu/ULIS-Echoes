/**
 * Library API — dữ liệu cá nhân gated: favorites · notes · bookmarks (ticket 13).
 *
 * Toàn bộ endpoint YÊU CẦU đăng nhập (`requireAuth`) — guest nhận 401 envelope
 * chuẩn để client bật popup login (US22). Mọi query khoá theo `req.user.id` nên
 * dữ liệu hoàn toàn cô lập theo user — không xem/sửa được của người khác.
 *
 * Endpoints (base `/api/library`):
 *   Favorites — từ vựng đã "thả tim" (US20 · US24):
 *     GET    /api/library/favorites?locale=vi   → danh sách từ đã lưu
 *     POST   /api/library/favorites/:vocabId    → thêm (idempotent — 1 từ 1 lần)
 *     DELETE /api/library/favorites/:vocabId    → bỏ tim (idempotent)
 *   Notes — ghi chú riêng trên từ vựng ≤1000 ký tự (US21 · US24):
 *     GET    /api/library/notes?locale=vi           → danh sách ghi chú
 *     PUT    /api/library/notes/:vocabId  {note}    → tạo HOẶC sửa (upsert)
 *     DELETE /api/library/notes/:vocabId            → xóa ghi chú (idempotent)
 *   Bookmarks — kịch bản đã lưu (US29 · US53):
 *     GET    /api/library/bookmarks?locale=vi  → danh sách script đã lưu
 *     POST   /api/library/bookmarks/:scriptId  → thêm (idempotent)
 *     DELETE /api/library/bookmarks/:scriptId  → bỏ (idempotent)
 *
 * Quản lý danh sách 1-by-1 (không batch-select/sort/search-within — ngoài MVP,
 * đang chờ design chốt). Locale xử lý MỀM như catalog/item: mã không thuộc 6
 * locale → fallback `vi` + response báo `data.locale` thực tế.
 */
import { ok } from '../lib/envelope.js';
import { badRequest, notFound } from '../lib/errors.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { resolveLocale } from '../content/catalog.js';

/** Ghi chú tối đa 1000 ký tự (spec khóa — design §15 giới hạn độ dài). */
export const NOTE_MAX = 1000;

/** Chuyển chuỗi id từ route thành số nguyên dương; không hợp lệ → null. */
function parseId(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function vocabularyExists(db, id) {
  return Boolean(db.prepare('SELECT 1 FROM vocabulary WHERE id = ?').get(id));
}

function scriptExists(db, id) {
  return Boolean(db.prepare('SELECT 1 FROM scripts WHERE id = ?').get(id));
}

function toId(raw) {
  const id = parseId(raw);
  if (id == null) throw badRequest('ID không hợp lệ');
  return id;
}

/**
 * Danh sách favorites của user (từ vựng kèm item để `/my-library` hiện từ +
 * IPA + tên item — design §10). Locale yêu cầu cho term/phonetic/explanation
 * và tên item; term_vi luôn kèm (flipcard cần mặt trước tên tiếng Việt).
 */
export function listFavorites(db, userId, { locale, vocabularyId } = {}) {
  const resolved = resolveLocale(locale);
  const rows = db
    .prepare(
      `SELECT f.vocabulary_id, f.created_at,
              v.tier, v.tier_label_vi,
              vl.term, vl.phonetic, vl.explanation,
              vlvi.term AS term_vi,
              i.id AS item_id, i.slug AS item_slug, i.category AS item_category,
              COALESCE(il.name, ilvi.name) AS item_name
         FROM favorites f
         JOIN vocabulary v         ON v.id  = f.vocabulary_id
         JOIN vocabulary_locales vl   ON vl.vocabulary_id = v.id AND vl.locale = ?
         JOIN vocabulary_locales vlvi ON vlvi.vocabulary_id = v.id AND vlvi.locale = 'vi'
         JOIN items i               ON i.id  = v.item_id
         LEFT JOIN item_locales il   ON il.item_id = i.id AND il.locale = ?
         LEFT JOIN item_locales ilvi ON ilvi.item_id = i.id AND ilvi.locale = 'vi'
        WHERE f.user_id = ?${vocabularyId ? ' AND f.vocabulary_id = ?' : ''}
        ORDER BY f.created_at DESC, f.id DESC`,
    )
    .all(resolved, resolved, userId, ...(vocabularyId ? [vocabularyId] : []));

  return {
    locale: resolved,
    favorites: rows.map((r) => ({
      vocabularyId: Number(r.vocabulary_id),
      createdAt: r.created_at,
      tier: r.tier,
      tierLabel: r.tier_label_vi,
      term: r.term,
      termVi: r.term_vi,
      phonetic: r.phonetic,
      explanation: r.explanation,
      itemId: Number(r.item_id),
      itemSlug: r.item_slug,
      itemName: r.item_name,
      itemCategory: r.item_category,
    })),
  };
}

/**
 * Danh sách ghi chú của user (note + từ + item nguồn). `/my-library` tab Notes
 * hiện từng note kèm item nguồn để sửa/xóa (design §10).
 */
export function listNotes(db, userId, { locale } = {}) {
  const resolved = resolveLocale(locale);
  const rows = db
    .prepare(
      `SELECT n.vocabulary_id, n.note, n.updated_at,
              v.tier, v.tier_label_vi,
              vl.term, vl.phonetic, vl.explanation,
              vlvi.term AS term_vi,
              i.id AS item_id, i.slug AS item_slug, i.category AS item_category,
              COALESCE(il.name, ilvi.name) AS item_name
         FROM notes n
         JOIN vocabulary v         ON v.id  = n.vocabulary_id
         JOIN vocabulary_locales vl   ON vl.vocabulary_id = v.id AND vl.locale = ?
         JOIN vocabulary_locales vlvi ON vlvi.vocabulary_id = v.id AND vlvi.locale = 'vi'
         JOIN items i               ON i.id  = v.item_id
         LEFT JOIN item_locales il   ON il.item_id = i.id AND il.locale = ?
         LEFT JOIN item_locales ilvi ON ilvi.item_id = i.id AND ilvi.locale = 'vi'
        WHERE n.user_id = ?
        ORDER BY n.updated_at DESC, n.id DESC`,
    )
    .all(resolved, resolved, userId);

  return {
    locale: resolved,
    notes: rows.map((r) => ({
      vocabularyId: Number(r.vocabulary_id),
      note: r.note,
      updatedAt: r.updated_at,
      term: r.term,
      termVi: r.term_vi,
      phonetic: r.phonetic,
      explanation: r.explanation,
      itemId: Number(r.item_id),
      itemSlug: r.item_slug,
      itemName: r.item_name,
      itemCategory: r.item_category,
    })),
  };
}

/**
 * Danh sách bookmarks của user (script + tình huống + nội dung theo locale).
 * `/my-library` tab Bookmarks hiện script + tình huống để mở/tháo (design §10).
 */
export function listBookmarks(db, userId, { locale } = {}) {
  const resolved = resolveLocale(locale);
  const rows = db
    .prepare(
      `SELECT b.script_id, b.created_at,
              s.slug AS script_slug, s.scenario, s.scenario_label_vi, s.vi_title,
              COALESCE(sv.title, svvi.title) AS title,
              COALESCE(sv.body, svvi.body)   AS body
         FROM bookmarks b
         JOIN scripts s            ON s.id  = b.script_id
         LEFT JOIN script_variants sv   ON sv.script_id = s.id AND sv.locale = ?
         LEFT JOIN script_variants svvi ON svvi.script_id = s.id AND svvi.locale = 'vi'
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC, b.id DESC`,
    )
    .all(resolved, userId);

  return {
    locale: resolved,
    bookmarks: rows.map((r) => ({
      scriptId: Number(r.script_id),
      createdAt: r.created_at,
      scriptSlug: r.script_slug,
      scenario: r.scenario,
      scenarioLabelVi: r.scenario_label_vi,
      viTitle: r.vi_title,
      title: r.title,
      body: r.body,
    })),
  };
}

/** Boot route library vào app — phải gọi SAU bootAuth (authUser set req.user). */
export function bootLibrary(app) {
  const db = app.get('db');

  // ---------- Favorites (từ vựng) ----------
  app.get('/api/library/favorites', requireAuth, (req, res) => {
    ok(res, listFavorites(db, req.user.id, { locale: req.query.locale }));
  });

  app.post('/api/library/favorites/:vocabularyId', requireAuth, (req, res) => {
    const vocabId = toId(req.params.vocabularyId);
    if (!vocabularyExists(db, vocabId)) {
      throw notFound('Không tìm thấy từ vựng', { detail: { vocabularyId: vocabId } });
    }
    db.prepare('INSERT OR IGNORE INTO favorites (user_id, vocabulary_id) VALUES (?,?)').run(
      req.user.id,
      vocabId,
    );
    const created = listFavorites(db, req.user.id, {
      locale: req.query.locale,
      vocabularyId: vocabId,
    }).favorites[0];
    ok(res, {
      vocabularyId: vocabId,
      favorited: true,
      ...(created ? { favorite: created } : {}),
    });
  });

  app.delete('/api/library/favorites/:vocabularyId', requireAuth, (req, res) => {
    const vocabId = toId(req.params.vocabularyId);
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND vocabulary_id = ?').run(
      req.user.id,
      vocabId,
    );
    ok(res, { vocabularyId: vocabId, favorited: false });
  });

  // ---------- Notes (ghi chú từ vựng) ----------
  app.get('/api/library/notes', requireAuth, (req, res) => {
    ok(res, listNotes(db, req.user.id, { locale: req.query.locale }));
  });

  // PUT = tạo HOẶC sửa (upsert theo unique(user_id, vocabulary_id)) — US21.
  app.put('/api/library/notes/:vocabularyId', requireAuth, (req, res) => {
    const vocabId = toId(req.params.vocabularyId);
    if (!vocabularyExists(db, vocabId)) {
      throw notFound('Không tìm thấy từ vựng', { detail: { vocabularyId: vocabId } });
    }
    const note = String(req.body?.note ?? '').trim();
    if (!note) throw badRequest('Ghi chú không được để trống');
    if (note.length > NOTE_MAX) {
      throw badRequest(`Ghi chú tối đa ${NOTE_MAX} ký tự`);
    }

    const existing = db
      .prepare('SELECT 1 FROM notes WHERE user_id = ? AND vocabulary_id = ?')
      .get(req.user.id, vocabId);
    if (existing) {
      db.prepare(
        "UPDATE notes SET note = ?, updated_at = datetime('now') WHERE user_id = ? AND vocabulary_id = ?",
      ).run(note, req.user.id, vocabId);
    } else {
      db.prepare(
        "INSERT INTO notes (user_id, vocabulary_id, note, updated_at) VALUES (?,?,?, datetime('now'))",
      ).run(req.user.id, vocabId, note);
    }
    const row = db
      .prepare('SELECT note, updated_at FROM notes WHERE user_id = ? AND vocabulary_id = ?')
      .get(req.user.id, vocabId);
    ok(res, { vocabularyId: vocabId, note: row.note, updatedAt: row.updated_at });
  });

  app.delete('/api/library/notes/:vocabularyId', requireAuth, (req, res) => {
    const vocabId = toId(req.params.vocabularyId);
    db.prepare('DELETE FROM notes WHERE user_id = ? AND vocabulary_id = ?').run(
      req.user.id,
      vocabId,
    );
    ok(res, { vocabularyId: vocabId, note: null });
  });

  // ---------- Bookmarks (kịch bản) ----------
  app.get('/api/library/bookmarks', requireAuth, (req, res) => {
    ok(res, listBookmarks(db, req.user.id, { locale: req.query.locale }));
  });

  app.post('/api/library/bookmarks/:scriptId', requireAuth, (req, res) => {
    const scriptId = toId(req.params.scriptId);
    if (!scriptExists(db, scriptId)) {
      throw notFound('Không tìm thấy kịch bản', { detail: { scriptId } });
    }
    db.prepare('INSERT OR IGNORE INTO bookmarks (user_id, script_id) VALUES (?,?)').run(
      req.user.id,
      scriptId,
    );
    ok(res, { scriptId, bookmarked: true });
  });

  app.delete('/api/library/bookmarks/:scriptId', requireAuth, (req, res) => {
    const scriptId = toId(req.params.scriptId);
    db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND script_id = ?').run(
      req.user.id,
      scriptId,
    );
    ok(res, { scriptId, bookmarked: false });
  });
}
