/**
 * Community API — đề xuất bản dịch + bình luận + upvote (ticket 23).
 *
 * Endpoints (base `/api/community`):
 *   GET    /api/community/suggestions              → danh sách đề xuất (ĐỌC CÔNG KHAI),
 *                                                   mới nhất trước, kèm author/status/upvotes/
 *                                                   commentCount + upvotedByMe (khi có session).
 *   POST   /api/community/suggestions              → tạo đề xuất (GATED) — thuật ngữ ≤80 ·
 *                                                   bản dịch ≤200 · ngữ cảnh ≤500; status=pending.
 *   GET    /api/community/suggestions/:id/comments → bình luận 1 đề xuất (công khai), mới nhất
 *                                                   trước, nạp thêm 10/lần khi bấm "Xem thêm".
 *   POST   /api/community/suggestions/:id/comments → tạo bình luận (GATED) ≤500 ký tự.
 *   DELETE /api/community/comments/:id             → xóa comment CỦA MÌNH (GATED); của người
 *                                                   khác → 403 FORBIDDEN.
 *   POST   /api/community/suggestions/:id/upvote   → upvote 1 lượt/user (unique, idempotent)
 *                                                   thêm; bấm lại toggle bỏ (GATED).
 *   DELETE /api/community/suggestions/:id/upvote   → bỏ upvote (GATED).
 *
 * Quy tắc (spec US31–34/64 · design §6.13/§7.7):
 * - Mọi thao tác GHI yêu cầu đăng nhập (`requireAuth`) → guest nhận 401 envelope để
 *   client bật popup login (US22); đọc là công khai.
 * - Trạng thái suggestion (`reviewed`/`pending`) là nguồn sự thật cho huy hiệu:
 *   seed bài "Đã được Giảng viên ULIS kiểm duyệt" (reviewed) · bài mới "Đang chờ rà soát".
 * - Upvote unique (suggestion_id, user_id) — mỗi user chỉ 1 lượt; bấm lại = bỏ vote.
 * - Comment delete-own: chỉ chủ sở hữu xóa được bình luận của mình (US32).
 */
import { ok } from '../lib/envelope.js';
import { badRequest, forbidden, notFound } from '../lib/errors.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { LOCALES } from '../seed/schema.js';

/** Giới hạn độ dài spec — design §15 (§tiết giới hạn độ dài). */
export const TERM_MAX = 80;
export const TRANSLATION_MAX = 200;
export const CONTEXT_MAX = 500;
export const COMMENT_MAX = 500;
/** Nạp thêm comment 10/lần khi bấm "Xem thêm" (US64). */
export const COMMENT_PAGE = 10;

/** Chuyển chuỗi id từ route thành số nguyên dương; không hợp lệ → null. */
function parseId(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function toId(raw) {
  const id = parseId(raw);
  if (id == null) throw badRequest('ID không hợp lệ');
  return id;
}

function suggestionExists(db, id) {
  return Boolean(db.prepare('SELECT 1 FROM suggestions WHERE id = ?').get(id));
}

/** Bản ghi user rút gọn cho author/commenter (avatar = initial chữ đầu display_name). */
function authorOf(row) {
  return { id: Number(row.user_id), displayName: row.author_name };
}

/**
 * Danh sách đề xuất (công khai) — mới nhất trước. Khi có `userId` (đã đăng nhập,
 * `authUser` set req.user) → tính `upvotedByMe` để UI vẽ nút upvote đúng trạng thái.
 */
export function listSuggestions(db, userId, { limit = 50 } = {}) {
  const cap = Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 50;
  const rows = db
    .prepare(
      `SELECT s.id, s.term, s.translation, s.target_lang, s.context, s.status, s.created_at,
              s.user_id, u.display_name AS author_name,
              (SELECT COUNT(*) FROM upvotes uv WHERE uv.suggestion_id = s.id) AS upvotes,
              (SELECT COUNT(*) FROM comments c WHERE c.suggestion_id = s.id) AS comment_count
         FROM suggestions s
         JOIN users u ON u.id = s.user_id
        ORDER BY s.created_at DESC, s.id DESC
        LIMIT ?`,
    )
    .all(cap);

  const mine = new Set();
  if (userId != null) {
    const voted = db
      .prepare('SELECT suggestion_id FROM upvotes WHERE user_id = ?')
      .all(userId);
    for (const v of voted) mine.add(Number(v.suggestion_id));
  }

  return rows.map((r) => ({
    id: Number(r.id),
    author: authorOf(r),
    term: r.term,
    translation: r.translation,
    targetLang: r.target_lang,
    context: r.context,
    status: r.status,
    upvotes: Number(r.upvotes),
    upvotedByMe: mine.has(Number(r.id)),
    commentCount: Number(r.comment_count),
    createdAt: r.created_at,
  }));
}

/**
 * Bình luận của 1 đề xuất (công khai) — mới nhất trước, phân trang `offset` × 10.
 * Lấy dư 1 để báo `hasMore`/`nextOffset` cho client "Xem thêm".
 */
export function listComments(db, suggestionId, { offset = 0 } = {}) {
  const start = Number.isInteger(offset) && offset > 0 ? offset : 0;
  const rows = db
    .prepare(
      `SELECT c.id, c.message, c.created_at, c.user_id, u.display_name AS author_name
         FROM comments c
         JOIN users u ON u.id = c.user_id
        WHERE c.suggestion_id = ?
        ORDER BY c.created_at DESC, c.id DESC
        LIMIT ? OFFSET ?`,
    )
    .all(suggestionId, COMMENT_PAGE + 1, start);

  const hasMore = rows.length > COMMENT_PAGE;
  const page = hasMore ? rows.slice(0, COMMENT_PAGE) : rows;
  return {
    suggestionId,
    comments: page.map((rc) => ({
      id: Number(rc.id),
      author: authorOf(rc),
      message: rc.message,
      createdAt: rc.created_at,
    })),
    hasMore,
    nextOffset: hasMore ? start + COMMENT_PAGE : undefined,
  };
}

/** Suggestion đơn (hình dạng giống list) — trả về sau create để client thêm ngay lên đầu. */
function getSuggestion(db, id, userId) {
  const row = db
    .prepare(
      `SELECT s.*, u.display_name AS author_name,
              (SELECT COUNT(*) FROM upvotes uv WHERE uv.suggestion_id = s.id) AS upvotes,
              (SELECT COUNT(*) FROM comments c WHERE c.suggestion_id = s.id) AS comment_count
         FROM suggestions s JOIN users u ON u.id = s.user_id
        WHERE s.id = ?`,
    )
    .get(id);
  if (!row) throw notFound('Không tìm thấy đề xuất', { detail: { suggestionId: id } });
  const voted =
    userId != null &&
    Boolean(
      db
        .prepare('SELECT 1 FROM upvotes WHERE suggestion_id = ? AND user_id = ?')
        .get(id, userId),
    );
  return {
    id: Number(row.id),
    author: authorOf(row),
    term: row.term,
    translation: row.translation,
    targetLang: row.target_lang,
    context: row.context,
    status: row.status,
    upvotes: Number(row.upvotes),
    upvotedByMe: voted,
    commentCount: Number(row.comment_count),
    createdAt: row.created_at,
  };
}

/** Boot route community — gọi SAU bootAuth (authUser set req.user cho đọc public). */
export function bootCommunity(app) {
  const db = app.get('db');

  // ---------- Suggestions ----------
  app.get('/api/community/suggestions', (req, res) => {
    ok(res, {
      suggestions: listSuggestions(db, req.user?.id),
    });
  });

  app.post('/api/community/suggestions', requireAuth, (req, res) => {
    const term = String(req.body?.term ?? '').trim();
    const translation = String(req.body?.translation ?? '').trim();
    const targetLang = String(req.body?.targetLang ?? req.body?.target_lang ?? '').trim().toLowerCase();
    const context = String(req.body?.context ?? '').trim();

    if (!term) throw badRequest('Thuật ngữ gốc không được để trống');
    if (term.length > TERM_MAX) throw badRequest(`Thuật ngữ gốc tối đa ${TERM_MAX} ký tự`);
    if (!translation) throw badRequest('Bản dịch đề xuất không được để trống');
    if (translation.length > TRANSLATION_MAX) {
      throw badRequest(`Bản dịch đề xuất tối đa ${TRANSLATION_MAX} ký tự`);
    }
    if (!LOCALES.includes(targetLang)) throw badRequest('Ngôn ngữ đích không hợp lệ');
    if (context.length > CONTEXT_MAX) throw badRequest(`Ngữ cảnh/mô tả tối đa ${CONTEXT_MAX} ký tự`);

    const id = Number(
      db
        .prepare(
          "INSERT INTO suggestions (user_id, term, translation, target_lang, context, status) VALUES (?,?,?,?,?,'pending')",
        )
        .run(req.user.id, term, translation, targetLang, context).lastInsertRowid,
    );
    ok(res, { suggestion: getSuggestion(db, id, req.user.id) }, 201);
  });

  // ---------- Comments ----------
  app.get('/api/community/suggestions/:suggestionId/comments', (req, res) => {
    const suggestionId = toId(req.params.suggestionId);
    if (!suggestionExists(db, suggestionId)) {
      throw notFound('Không tìm thấy đề xuất', { detail: { suggestionId } });
    }
    ok(res, listComments(db, suggestionId, { offset: Number(req.query.offset) }));
  });

  app.post('/api/community/suggestions/:suggestionId/comments', requireAuth, (req, res) => {
    const suggestionId = toId(req.params.suggestionId);
    if (!suggestionExists(db, suggestionId)) {
      throw notFound('Không tìm thấy đề xuất', { detail: { suggestionId } });
    }
    const message = String(req.body?.message ?? '').trim();
    if (!message) throw badRequest('Bình luận không được để trống');
    if (message.length > COMMENT_MAX) throw badRequest(`Bình luận tối đa ${COMMENT_MAX} ký tự`);

    const id = Number(
      db
        .prepare(
          'INSERT INTO comments (suggestion_id, user_id, message) VALUES (?,?,?)',
        )
        .run(suggestionId, req.user.id, message).lastInsertRowid,
    );
    const row = db
      .prepare(
        `SELECT c.id, c.message, c.created_at, c.user_id, u.display_name AS author_name
           FROM comments c JOIN users u ON u.id = c.user_id
          WHERE c.id = ?`,
      )
      .get(id);
    ok(res, {
      comment: {
        id: Number(row.id),
        author: authorOf(row),
        message: row.message,
        createdAt: row.created_at,
      },
      commentCount: Number(
        db
          .prepare('SELECT COUNT(*) AS n FROM comments WHERE suggestion_id = ?')
          .get(suggestionId).n,
      ),
    }, 201);
  });

  // Xóa comment — chỉ chủ sở hữu (US32); của người khác → 403; không tồn tại → 404.
  app.delete('/api/community/comments/:commentId', requireAuth, (req, res) => {
    const commentId = toId(req.params.commentId);
    const row = db.prepare('SELECT id, suggestion_id, user_id FROM comments WHERE id = ?').get(commentId);
    if (!row) throw notFound('Không tìm thấy bình luận', { detail: { commentId } });
    if (Number(row.user_id) !== req.user.id) {
      throw forbidden('Bạn chỉ xóa được bình luận của mình');
    }
    db.prepare('DELETE FROM comments WHERE id = ?').run(commentId);
    ok(res, {
      commentId,
      deleted: true,
      commentCount: Number(
        db
          .prepare('SELECT COUNT(*) AS n FROM comments WHERE suggestion_id = ?')
          .get(row.suggestion_id).n,
      ),
    });
  });

  // ---------- Upvotes (1 lượt/user — toggle bỏ chọn; unique DB đảm bảo idempotent) ----------
  app.post('/api/community/suggestions/:suggestionId/upvote', requireAuth, (req, res) => {
    const suggestionId = toId(req.params.suggestionId);
    if (!suggestionExists(db, suggestionId)) {
      throw notFound('Không tìm thấy đề xuất', { detail: { suggestionId } });
    }
    db.prepare('INSERT OR IGNORE INTO upvotes (suggestion_id, user_id) VALUES (?,?)').run(
      suggestionId,
      req.user.id,
    );
    const count = db
      .prepare('SELECT COUNT(*) AS n FROM upvotes WHERE suggestion_id = ?')
      .get(suggestionId).n;
    ok(res, { suggestionId, upvoted: true, upvotes: Number(count) });
  });

  app.delete('/api/community/suggestions/:suggestionId/upvote', requireAuth, (req, res) => {
    const suggestionId = toId(req.params.suggestionId);
    if (!suggestionExists(db, suggestionId)) {
      throw notFound('Không tìm thấy đề xuất', { detail: { suggestionId } });
    }
    db.prepare('DELETE FROM upvotes WHERE suggestion_id = ? AND user_id = ?').run(
      suggestionId,
      req.user.id,
    );
    const count = db
      .prepare('SELECT COUNT(*) AS n FROM upvotes WHERE suggestion_id = ?')
      .get(suggestionId).n;
    ok(res, { suggestionId, upvoted: false, upvotes: Number(count) });
  });
}
