/**
 * Partners API — form "Đồng hành cùng dự án" (ticket 27 · spec US35–36 · §6.17/§7.9).
 *
 * Endpoint:
 *   POST /api/partners → GHI NHẬN đăng ký đồng hành (CÔNG KHAI, không gating).
 *
 * Quy tắc (spec US35/36/70):
 * - Form không cần đăng nhập — đây là bước "join the project", không phải tài khoản.
 * - Validation: họ tên bắt buộc · email bắt buộc + đúng định dạng · vai trò nằm
 *   trong đúng 5 giá trị spec (PARTNER_ROLES) · lời nhắn/đề xuất ≤500.
 * - Không gửi email thật — chỉ ghi nhận bản ghi vào bảng `partners` (US70:
 *   "không fake send": endpoint có thật, dữ liệu tồn tại trong DB).
 */
import { ok } from '../lib/envelope.js';
import { badRequest } from '../lib/errors.js';
import { PARTNER_ROLES } from '../seed/schema.js';

/** Lời nhắn/đề xuất tối đa 500 ký tự (spec §15 — đồng bộ client). */
export const PARTNER_MESSAGE_MAX = 500;

/** Email hợp lệ đơn giản theo i18n-input (không chấp nhận khoảng trắng, cần dấu chấm TLD). */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Boot route partners — không phụ thuộc auth (công khai). */
export function bootPartners(app) {
  const db = app.get('db');

  app.post('/api/partners', (req, res) => {
    const fullName = String(req.body?.fullName ?? '').trim();
    const email = String(req.body?.email ?? '').trim();
    const role = String(req.body?.role ?? '').trim();
    const message = String(req.body?.message ?? '').trim();

    if (!fullName) throw badRequest('Họ và tên không được để trống');
    if (!email) throw badRequest('Email liên hệ không được để trống');
    if (!EMAIL_RE.test(email)) throw badRequest('Email chưa đúng định dạng');
    if (!PARTNER_ROLES.includes(role)) throw badRequest('Vai trò không hợp lệ');
    if (message.length > PARTNER_MESSAGE_MAX) {
      throw badRequest(`Lời nhắn tối đa ${PARTNER_MESSAGE_MAX} ký tự`);
    }

    const id = Number(
      db
        .prepare('INSERT INTO partners (full_name, email, role, message) VALUES (?,?,?,?)')
        .run(fullName, email, role, message).lastInsertRowid,
    );
    const row = db
      .prepare('SELECT id, full_name, email, role, message, created_at FROM partners WHERE id = ?')
      .get(id);
    ok(
      res,
      {
        partner: {
          id: Number(row.id),
          fullName: row.full_name,
          email: row.email,
          role: row.role,
          message: row.message,
          createdAt: row.created_at,
        },
      },
      201,
    );
  });
}
