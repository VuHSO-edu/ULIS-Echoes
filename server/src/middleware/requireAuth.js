import { unauthorized } from '../lib/errors.js';

/**
 * Middleware yêu cầu đăng nhập cho endpoint gated.
 * Ticket auth (12+) sẽ set `req.user` (và đọc JWT từ httpOnly cookie);
 * hiện tại chỗ này chỉ là khung contract: có user → đi tiếp, không → 401 envelope.
 */
export function requireAuth(req, res, next) {
  if (req.user) return next();
  next(unauthorized('Yêu cầu đăng nhập để tiếp tục'));
}
