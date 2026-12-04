import { HttpError } from './errors.js';

/**
 * Envelope thành công: { ok: true, data: <payload> }.
 * Dùng cho MỌI response 2xx để client có format nhất quán.
 */
export function ok(res, data, status = 200) {
  return res.status(status).json({ ok: true, data });
}

/**
 * Envelope lỗi: { ok: false, error: { code, message, detail? } }.
 * - HttpError có status/code riêng (400/401/404...) → giữ nguyên.
 * - Lỗi lạ → 500 INTERNAL, KHÔNG lộ message nội bộ ra client.
 */
export function fail(res, err) {
  const isHttp = err instanceof HttpError;
  const status = isHttp && Number.isInteger(err.status) ? err.status : 500;
  const code = isHttp && err.code ? err.code : 'INTERNAL';
  const message =
    status >= 500
      ? 'Đã có lỗi máy chủ, vui lòng thử lại sau.'
      : isHttp && err.expose && err.message
        ? err.message
        : 'Đã có lỗi xảy ra.';

  const body = { ok: false, error: { code, message } };
  if (isHttp && err.detail !== undefined) body.error.detail = err.detail;
  return res.status(status).json(body);
}
