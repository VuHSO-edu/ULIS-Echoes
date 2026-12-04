import { unauthorized } from '../lib/errors.js';

/**
 * Middleware yêu cầu đăng nhập cho endpoint gated (ticket 11 · US22).
 * `authUser` (src/auth/auth.js) đọc JWT từ httpOnly cookie `sacviet_session`
 * và set `req.user`; có user → đi tiếp, không (guest/JWT lỗi) → 401 envelope
 * chuẩn để client bật popup login.
 */
export function requireAuth(req, res, next) {
  if (req.user) return next();
  next(unauthorized('Yêu cầu đăng nhập để tiếp tục'));
}
