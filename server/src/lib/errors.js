/**
 * Lỗi HTTP có mã máy-đọc được. errorHandler trong app.js chuyển mọi HttpError
 * thành envelope lỗi chuẩn: { ok: false, error: { code, message } }.
 * Client dựa vào `status === 401` + `error.code === 'UNAUTHORIZED'` để bật popup login.
 */
export class HttpError extends Error {
  constructor(status, code, message, options = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.detail = options.detail || undefined;
    this.expose = true; // an toàn để hiển thị cho client
  }
}

/** Lỗi 400 — tham số/body không hợp lệ. */
export function badRequest(message = 'Yêu cầu không hợp lệ', options) {
  return new HttpError(400, 'BAD_REQUEST', message, options);
}

/** Lỗi 401 — chưa đăng nhập; client cần mở popup login. */
export function unauthorized(message = 'Yêu cầu đăng nhập để tiếp tục', options) {
  return new HttpError(401, 'UNAUTHORIZED', message, options);
}

/** Lỗi 403 — tài nguyên của người khác (đã đăng nhập nhưng không được phép). */
export function forbidden(message = 'Bạn không có quyền thực hiện thao tác này', options) {
  return new HttpError(403, 'FORBIDDEN', message, options);
}

/** Lỗi 404 — không tìm thấy tài nguyên. */
export function notFound(message = 'Không tìm thấy tài nguyên', options) {
  return new HttpError(404, 'NOT_FOUND', message, options);
}

/** Lỗi 429 — quá nhanh (resend OTP trước 60s, rate-limit). */
export function tooManyRequests(message = 'Gửi lại quá nhanh, chờ một lát', options) {
  return new HttpError(429, 'TOO_MANY_REQUESTS', message, options);
}
