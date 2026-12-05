/**
 * Auth backend — magic link/OTP (ticket 11).
 *
 * Endpoints:
 *   POST /api/auth/request-otp   { email }     → gửi OTP 6 số (transport giả khi
 *                                                không cấu hình SMTP) · resend bị
 *                                                chặn nếu chưa đủ 60s (429) ·
 *                                                reload-recovery giữ OTP + email.
 *   GET  /api/auth/pending?email=              → OTP này còn hiệu lực không
 *                                                (client mở lại bước 2 — US68).
 *   POST /api/auth/verify-otp    { email, code } → xác minh → tạo/trả user, ký
 *                                                JWT và đặt cookie httpOnly.
 *   POST /api/auth/login-demo                  → user demo từ seed, CHỈ dev.
 *   POST /api/auth/logout                      → xóa session cookie.
 *
 * Quy tắc theo design §11 + spec:
 * - OTP 6 số, hết hạn sau `otp.ttlMs` (10 phút — US68), tối đa `maxAttempts` lần
 *   nhập sai; DB chỉ lưu hash (salt:sha256), không lưu mã rõ.
 * - Resend bị chặn trước `resendAfterMs` (60s) → 429 RESEND_TOO_SOON kèm
 *   `detail.resendAfter` để client đếm ngược.
 * - reload/đóng giữa chừng: OTP + email giữ tới khi hết hạn → `pending` xác nhận
 *   bước 2, KHÔNG bắt nhập lại từ đầu (US68).
 * - Session = JWT trong cookie httpOnly `sacviet_session` (bảo mật: JS không đọc).
 * - `authUser` middleware set `req.user` → `requireAuth` trả 401 envelope cho mọi
 *   endpoint gating khi guest (US22).
 * - `login-demo` chỉ chạy dev (không phụ thuộc SMTP — US40); production → 404.
 */
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { ok } from '../lib/envelope.js';
import { HttpError, badRequest, notFound } from '../lib/errors.js';
import { sendOtpEmail } from './email.js';
import { requireAuth } from '../middleware/requireAuth.js';

/** Tên cookie session (httpOnly). */
export const SESSION_COOKIE = 'sacviet_session';

/** User demo từ seed (US40) — đúng email/display_name trong src/seed/data/community.js. */
export const DEMO_EMAIL = 'demo@sacviet.vn';
export const DEMO_NAME = 'Khách demo';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_RE = /^\d{6}$/;

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

/** Tên hiển thị tự sinh từ phần trước `@` email (US63). */
function displayNameFromEmail(email) {
  return email.split('@')[0];
}

/** Mã OTP 6 chữ số ngẫu nhiên — CSPRNG (randomInt) vì toàn bộ bảo mật login phụ thuộc tính khó đoán. */
function issueOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

/** Hash OTP: "salt:sha256(code:salt)" — tránh offline-crack khi DB lộ (6 số entropy thấp). */
function hashOtpCode(code, salt) {
  return `${salt}:${crypto.createHash('sha256').update(`${code}:${salt}`).digest('hex')}`;
}

/** So khớp mã với hash đã lưu (timing-safe, hex cùng độ dài). */
function codeMatches(row, code) {
  const [salt, hash] = String(row.code_hash).split(':');
  if (!salt || !hash) return false;
  const trial = crypto.createHash('sha256').update(`${code}:${salt}`).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(trial, 'hex'));
}

/** Hàng OTP hiện tại của email (mới nhất — upsert 1 hàng/email). */
function currentOtp(db, email) {
  return db
    .prepare('SELECT * FROM otp_codes WHERE email = ? ORDER BY id DESC LIMIT 1')
    .get(email);
}

function deleteOtp(db, email) {
  db.prepare('DELETE FROM otp_codes WHERE email = ?').run(email);
}

/** Lưu OTP mới (thay OTP cũ đã hết hạn / resend) — reset attempts. */
function storeOtp(db, email, code, config, now) {
  const salt = crypto.randomBytes(8).toString('hex');
  const expiresAt = now + config.otp.ttlMs;
  const resendAt = now + config.otp.resendAfterMs;
  deleteOtp(db, email);
  db.prepare(
    'INSERT INTO otp_codes (email, code_hash, attempts, expires_at, resend_at) VALUES (?,?,0,?,?)',
  ).run(email, hashOtpCode(code, salt), expiresAt, resendAt);
}

/** Uppert user theo email (đăng nhập lần đầu → tự tạo; tên tự sinh từ @ — US63). */
function upsertUser(db, email, { name, demo = false } = {}) {
  const displayName = name || displayNameFromEmail(email);
  db.prepare('INSERT OR IGNORE INTO users (email, display_name, is_demo) VALUES (?,?,?)').run(
    email,
    displayName,
    demo ? 1 : 0,
  );
  return db
    .prepare('SELECT id, email, display_name, is_demo FROM users WHERE email = ?')
    .get(email);
}

function toUser(row) {
  return {
    id: Number(row.id),
    email: row.email,
    displayName: row.display_name,
    isDemo: Boolean(row.is_demo),
  };
}

function signUser(app, user) {
  const config = app.get('config');
  return jwt.sign({ sub: user.id, email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

/** Đặt cookie httpOnly `sacviet_session`; maxAge khớp đúng thời điểm JWT hết hạn. */
function setSessionCookie(res, token, config) {
  const decoded = jwt.decode(token);
  const maxAge = decoded && decoded.exp ? decoded.exp * 1000 - Date.now() : undefined;
  const base = { httpOnly: true, secure: config.cookie.secure, sameSite: 'lax', path: '/' };
  if (maxAge != null && maxAge > 0) res.cookie(SESSION_COOKIE, token, { ...base, maxAge });
  else res.cookie(SESSION_COOKIE, token, base);
}

function clearSessionCookie(res, config) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: 'lax',
    path: '/',
  });
}

/**
 * Middleware đọc session JWT từ cookie httpOnly → set `req.user` (id + email).
 * JWT lỗi/hết hạn / không có cookie → coi như guest (req.user = undefined).
 * Cần đăng ký bằng `bootAuth` (app.use) TRƯỚC các route gating.
 */
export function authUser(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    try {
      const config = req.app.get('config');
      const payload = jwt.verify(token, config.jwt.secret);
      if (payload && payload.sub) {
        req.user = { id: Number(payload.sub), email: payload.email };
      }
    } catch {
      // Cookie giả/hết hạn → guest (người dùng đăng nhập lại).
    }
  }
  next();
}

/** Đăng ký authUser + toàn bộ endpoint auth (dev/prod/test dùng chung qua `boot`). */
export function bootAuth(app) {
  app.use(authUser);
  const db = app.get('db');
  const config = app.get('config');

  // Lưu ý: request body là plain object từ express.json; dùng req.body?.field an toàn.
  app.post('/api/auth/request-otp', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    if (!EMAIL_RE.test(email)) throw badRequest('Email không hợp lệ');

    const now = Date.now();
    const existing = currentOtp(db, email);

    // Lockout (chống brute-force + email-bomb): hàng OTP đang khóa (đã nhập sai đủ
    // `maxAttempts` lần) → chặn cấp mã mới tới khi hết khóa. verify-otp GIỮ hàng
    // thay vì xóa nên không thể vòng lại path "tạo mới ngay" không có cooldown.
    if (existing && existing.attempts >= config.otp.maxAttempts) {
      if (now < existing.expires_at) {
        throw new HttpError(429, 'RESEND_TOO_SOON', 'Quá nhiều lần nhập sai, thử lại sau một lát', {
          detail: {
            email,
            resendAfter: Math.max(1, existing.expires_at - now),
            otpExpiresIn: existing.expires_at - now,
          },
        });
      }
      // Lockout đã hết hạn → rơi xuống tạo mới (storeOtp thay hàng cũ).
    }

    // Đã có OTP còn hiệu lực (chưa hết hạn + chưa quá số lần thử).
    if (existing && existing.expires_at > now && existing.attempts < config.otp.maxAttempts) {
      if (now < existing.resend_at) {
        // Chưa đủ 60s → bị chặn (chống spam). detail giúp client đếm ngược / phục hồi bước 2.
        throw new HttpError(429, 'RESEND_TOO_SOON', 'Gửi lại quá nhanh, chờ một lát', {
          detail: {
            email,
            resendAfter: existing.resend_at - now,
            otpExpiresIn: existing.expires_at - now,
          },
        });
      }
      // Đủ 60s → resend: OTP mới thay thế (mã cũ hết hiệu lực).
      const code = issueOtpCode();
      storeOtp(db, email, code, config, now);
      void sendOtpEmail({ to: email, otp: code, config });
      return ok(res, {
        email,
        pending: true,
        otpExpiresIn: config.otp.ttlMs,
        resendAfter: config.otp.resendAfterMs,
      });
    }

    // Không có OTP / hết hạn / quá số lần thử → tạo mới (lần đầu hoặc yêu cầu lại).
    const code = issueOtpCode();
    storeOtp(db, email, code, config, now);
    void sendOtpEmail({ to: email, otp: code, config });
    return ok(res, {
      email,
      pending: true,
      otpExpiresIn: config.otp.ttlMs,
      resendAfter: config.otp.resendAfterMs,
    });
  });

  // Reload-recovery (US68): client mở lại ở bước 2 → xác nhận OTP còn hiệu lực.
  app.get('/api/auth/pending', (req, res) => {
    const email = normalizeEmail(req.query?.email);
    if (!EMAIL_RE.test(email)) throw badRequest('Email không hợp lệ');

    const now = Date.now();
    const row = currentOtp(db, email);
    const valid = row && row.expires_at > now && row.attempts < config.otp.maxAttempts;
    if (!valid) {
      return ok(res, { email, pending: false });
    }
    return ok(res, {
      email,
      pending: true,
      otpExpiresIn: row.expires_at - now,
      resendAfter: Math.max(0, row.resend_at - now),
    });
  });

  app.post('/api/auth/verify-otp', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const code = String(req.body?.code ?? '').trim();
    if (!EMAIL_RE.test(email)) throw badRequest('Email không hợp lệ');
    if (!OTP_RE.test(code)) throw badRequest('Mã xác minh gồm 6 chữ số');

    const now = Date.now();
    const row = currentOtp(db, email);

    if (!row) {
      // Chưa gửi OTP hoặc đã tiêu dùng/trôi khỏi max-attempts → coi như hết hạn.
      throw new HttpError(410, 'OTP_EXPIRED', 'Mã hết hạn, gửi lại');
    }
    if (row.expires_at <= now) {
      deleteOtp(db, email);
      throw new HttpError(410, 'OTP_EXPIRED', 'Mã hết hạn, gửi lại');
    }
    if (!codeMatches(row, code)) {
      // Đã khóa (đủ maxAttempts) → không gia hạn, chỉ chặn thêm lần thử này.
      if (row.attempts >= config.otp.maxAttempts) {
        throw new HttpError(400, 'OTP_INVALID', 'Mã không đúng, hãy thử lại');
      }
      const attempts = row.attempts + 1;
      if (attempts >= config.otp.maxAttempts) {
        // Khóa tạm thời (chống brute-force + email-bomb): GIỮ hàng làm marker
        // lockout với hết hạn = now + lockoutMs — KHÔNG xóa như cũ, để request-otp
        // vẫn thấy hàng bị khóa và chặn cấp mã mới tới khi hết khóa.
        db.prepare('UPDATE otp_codes SET attempts = ?, expires_at = ? WHERE id = ?').run(
          attempts,
          now + config.otp.lockoutMs,
          row.id,
        );
      } else {
        db.prepare('UPDATE otp_codes SET attempts = ? WHERE id = ?').run(attempts, row.id);
      }
      throw new HttpError(400, 'OTP_INVALID', 'Mã không đúng, hãy thử lại');
    }

    // Đúng mã → OTP dùng 1 lần; tạo/trả user + đặt cookie httpOnly (US68).
    deleteOtp(db, email);
    const user = upsertUser(db, email);
    const token = signUser(app, user);
    setSessionCookie(res, token, config);
    return ok(res, { user: toUser(user) });
  });

  // Session hiện tại — client dùng khi load lại trang để phục hồi user menu
  // (cookie httpOnly nên JS không đọc được; /me là nguồn sự thật).
  app.get('/api/auth/me', (req, res) => {
    if (!req.user) return ok(res, { user: null });
    const row = db
      .prepare('SELECT id, email, display_name, is_demo FROM users WHERE id = ?')
      .get(req.user.id);
    return ok(res, { user: row ? toUser(row) : null });
  });

  // Đổi tên hiển thị (US63 — "tự sinh từ @, đổi được trong menu").
  app.patch('/api/auth/me', requireAuth, (req, res) => {
    const name = String(req.body?.displayName ?? '').trim();
    if (!name || name.length > 40 || /[\u0000-\u001F\u007F]/.test(name)) {
      throw badRequest('Tên hiển thị không hợp lệ');
    }
    db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(name, req.user.id);
    const row = db
      .prepare('SELECT id, email, display_name, is_demo FROM users WHERE id = ?')
      .get(req.user.id);
    return ok(res, { user: toUser(row) });
  });

  // Chỉ hoạt động ở dev (spec — login demo user, không phụ thuộc SMTP · US40).
  app.post('/api/auth/login-demo', (req, res) => {
    if (config.nodeEnv !== 'development') throw notFound();
    const user = upsertUser(db, DEMO_EMAIL, { name: DEMO_NAME, demo: true });
    const token = signUser(app, user);
    setSessionCookie(res, token, config);
    return ok(res, { user: toUser(user) });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(res, config);
    return ok(res, { loggedOut: true });
  });
}
