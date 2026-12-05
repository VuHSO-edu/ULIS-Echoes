/**
 * Ticket 11 — Auth backend tests.
 * Kiểm chứng các mục checklist:
 *  1. Gửi OTP → xác minh đúng tạo session (cookie httpOnly).
 *  2. OTP sai → OTP_INVALID; hết hạn 10 phút → OTP_EXPIRED (US68).
 *  3. Resend bị chặn trước 60s (429); reload/đóng giữa chừng → OTP+email còn hiệu lực (US68).
 *  4. login-demo chỉ chạy dev; logout xóa session.
 *  5. Endpoint gating trả 401 khi guest (US22).
 */
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootAuth } from '../src/auth/auth.js';
import { getLastOtp, clearFakeMailbox } from '../src/auth/email.js';
import { ok } from '../src/lib/envelope.js';
import { requireAuth } from '../src/middleware/requireAuth.js';

// Dọn mailbox ảo giữa các test (email module là state toàn cục).
beforeEach(() => clearFakeMailbox());

/** Lấy chuỗi cookie session từ response (set-cookie). */
function sessionCookie(res) {
  const raw = res.headers['set-cookie'];
  const sc = (raw || []).find((c) => c.startsWith('sacviet_session='));
  return sc ? sc.split(';')[0] : undefined;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test('auth: request-otp — email lỗi → 400; hợp lệ → 200 pending + OTP vào mailbox ảo', async () => {
  const { app } = createTestApp(bootAuth);

  const bad = await request(app).post('/api/auth/request-otp').send({ email: 'khong-phai-email' });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.ok, false);
  assert.equal(bad.body.error.code, 'BAD_REQUEST');

  // Email được trim + lowercase hóa (không phân biệt hoa thường).
  const res = await request(app)
    .post('/api/auth/request-otp')
    .send({ email: '  Học.Viên@SACVIET.VN  ' });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.pending, true);
  assert.equal(res.body.data.resendAfter, 60000, '60s cho phép gửi lại');
  assert.equal(res.body.data.otpExpiresIn, 600000, '10 phút hết hạn');

  assert.match(getLastOtp('học.viên@sacviet.vn'), /^\d{6}$/);
});

test('auth: verify-otp — sai → OTP_INVALID (1 chuỗi §15); đúng → user + cookie httpOnly', async () => {
  const { app, db } = createTestApp(bootAuth);
  const email = 'nguyen.van.a@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code = getLastOtp(email);

  // Sai mã → lỗi chuẩn, giữ input (không xóa OTP dùng lại được).
  const wrong = await request(app).post('/api/auth/verify-otp').send({ email, code: '000000' });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.error.code, 'OTP_INVALID');
  assert.equal(wrong.body.error.message, 'Mã không đúng, hãy thử lại');

  // Đúng mã → session cookie httpOnly + user tự tạo.
  const good = await request(app).post('/api/auth/verify-otp').send({ email, code });
  assert.equal(good.status, 200);
  assert.equal(good.body.data.user.email, email);
  assert.equal(good.body.data.user.displayName, 'nguyen.van.a', 'US63: tên tự sinh từ @');
  assert.equal(good.body.data.user.isDemo, false);
  assert.equal(Number.isInteger(good.body.data.user.id), true);

  const cookie = sessionCookie(good);
  assert.ok(cookie, 'có session cookie');
  assert.match(good.headers['set-cookie'][0], /HttpOnly/i, 'cookie httpOnly — JS không đọc được');
  assert.match(good.headers['set-cookie'][0], /SameSite=Lax/i);

  // User đã được tạo trong DB.
  const user = db.prepare('SELECT id, email, display_name FROM users WHERE email = ?').get(email);
  assert.equal(user.display_name, 'nguyen.van.a');

  // OTP dùng 1 lần: lặp lại mã cũ → không còn hiệu lực.
  const again = await request(app).post('/api/auth/verify-otp').send({ email, code });
  assert.equal(again.status, 410);
  assert.equal(again.body.error.code, 'OTP_EXPIRED');
});

test('auth: OTP hết hạn sau ttl (10 phút) → OTP_EXPIRED "Mã hết hạn, gửi lại" (US68)', async () => {
  const { app } = createTestApp(bootAuth, { otp: { ttlMs: 30, resendAfterMs: 60000 } });
  const email = 'het.han@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code = getLastOtp(email);

  await sleep(60); // chờ qua ttl
  const res = await request(app).post('/api/auth/verify-otp').send({ email, code });
  assert.equal(res.status, 410);
  assert.equal(res.body.error.code, 'OTP_EXPIRED');
  assert.equal(res.body.error.message, 'Mã hết hạn, gửi lại');
});

test('auth: resend bị chặn trước 60s (429); pending giữ OTP — reload-recovery (US68)', async () => {
  const { app } = createTestApp(bootAuth, { otp: { ttlMs: 120000, resendAfterMs: 60000 } });
  const email = 'reload@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code1 = getLastOtp(email);

  // Gửi lại ngay (chưa đủ 60s) → 429 RESEND_TOO_SOON kèm detail để đếm ngược.
  const resend = await request(app).post('/api/auth/request-otp').send({ email });
  assert.equal(resend.status, 429);
  assert.equal(resend.body.error.code, 'RESEND_TOO_SOON');
  assert.ok(
    resend.body.error.detail.resendAfter > 0 && resend.body.error.detail.resendAfter <= 60000,
  );

  // Reload/đóng giữa chừng: server KHÔNG thay mã khi bị chặn.
  assert.equal(getLastOtp(email), code1, 'không sinh mã mới trong lúc bị chặn');

  // Client mở lại bước 2 → /pending xác nhận OTP + email còn hiệu lực.
  const pending = await request(app).get('/api/auth/pending').query({ email });
  assert.equal(pending.status, 200);
  assert.equal(pending.body.data.pending, true);
  assert.ok(pending.body.data.otpExpiresIn > 0);
  assert.ok(pending.body.data.resendAfter > 0);

  // OTP cũ vẫn dùng được (không phải nhập từ đầu).
  const okRes = await request(app).post('/api/auth/verify-otp').send({ email, code: code1 });
  assert.equal(okRes.status, 200);
});

test('auth: sau 60s resend được — OTP mới thay thế, mã cũ hết hiệu lực', async () => {
  const { app } = createTestApp(bootAuth, { otp: { ttlMs: 120000, resendAfterMs: 20 } });
  const email = 'resend@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code1 = getLastOtp(email);

  await sleep(30); // qua resendAfterMs
  const res = await request(app).post('/api/auth/request-otp').send({ email });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.pending, true);

  const code2 = getLastOtp(email);
  assert.notEqual(code2, code1, 'OTP mới được gửi');

  const wrong = await request(app).post('/api/auth/verify-otp').send({ email, code: code1 });
  assert.equal(wrong.body.error.code, 'OTP_INVALID', 'mã cũ không còn dùng được');
  const good = await request(app).post('/api/auth/verify-otp').send({ email, code: code2 });
  assert.equal(good.status, 200);
});

test('auth: pending khi không có OTP → pending:false (client quay lại bước 1)', async () => {
  const { app } = createTestApp(bootAuth);
  const res = await request(app).get('/api/auth/pending').query({ email: 'chua-gui@sacviet.vn' });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.pending, false);
});

test('auth: brute-force lockout — 5 lần sai → xin mã mới bị chặn 429 (không bypass được)', async () => {
  const { app } = createTestApp(bootAuth, { otp: { ttlMs: 60000, resendAfterMs: 30000 } });
  const email = 'lockout@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });

  // 5 lần nhập sai → lần thứ 5 KHÓA hàng (attempts = maxAttempts).
  for (let i = 0; i < 5; i += 1) {
    const wrong = await request(app).post('/api/auth/verify-otp').send({ email, code: '000000' });
    assert.equal(wrong.status, 400);
    assert.equal(wrong.body.error.code, 'OTP_INVALID');
  }

  // Đang khóa → request-otp NGAY LẬP TỨC phải bị chặn (429). Trước fix H2, hàng
  // OTP bị XÓA ở lần sai thứ 5 → request-otp rơi vào "tạo mới tức thì" không
  // cooldown, kẻ tấn công lặp vô hạn request→đoán→…. Giờ hàng khóa vẫn còn.
  const blocked = await request(app).post('/api/auth/request-otp').send({ email });
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error.code, 'RESEND_TOO_SOON');
  assert.ok(blocked.body.error.detail.resendAfter > 0, 'cooldown lockout còn dư');

  // Khóa → client KHÔNG mở lại bước 2 trong lúc này (pending:false).
  const pending = await request(app).get('/api/auth/pending').query({ email });
  assert.equal(pending.body.data.pending, false);
});

test('auth: lockout hết hạn → xin được mã mới (không khóa vĩnh viễn)', async () => {
  const { app } = createTestApp(bootAuth, {
    otp: { ttlMs: 60000, resendAfterMs: 30000, lockoutMs: 30 },
  });
  const email = 'lockout-mo@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  for (let i = 0; i < 5; i += 1) {
    const wrong = await request(app).post('/api/auth/verify-otp').send({ email, code: '000000' });
    assert.equal(wrong.body.error.code, 'OTP_INVALID');
  }

  // Vẫn đang khóa → chặn.
  const blocked = await request(app).post('/api/auth/request-otp').send({ email });
  assert.equal(blocked.status, 429);

  await sleep(40); // qua lockoutMs
  const re = await request(app).post('/api/auth/request-otp').send({ email });
  assert.equal(re.status, 200);
  assert.equal(re.body.data.pending, true);
});

test('auth: body JSON hỏng → 400 BAD_REQUEST chứ không 500 INTERNAL (M3)', async () => {
  const { app } = createTestApp(bootAuth);
  const res = await request(app)
    .post('/api/auth/request-otp')
    .set('Content-Type', 'application/json')
    .send('{"email": "oops'); // JSON hỏng (thiếu dấu đóng)
  assert.equal(res.status, 400);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'BAD_REQUEST');
});

test('auth: gating 401 khi guest (US22) + login-demo (dev) → authed; logout xóa session', async () => {
  const { app, db } = createTestApp((a) => {
    bootAuth(a);
    // Endpoint gating mẫu — mọi endpoint gating (ticket 13+) đều dùng requireAuth.
    a.post('/api/library/_stub', requireAuth, (req, res) => ok(res, { user: req.user }));
  });

  // Guest → 401 envelope chuẩn (client bật popup login).
  const guest = await request(app).post('/api/library/_stub');
  assert.equal(guest.status, 401);
  assert.equal(guest.body.ok, false);
  assert.equal(guest.body.error.code, 'UNAUTHORIZED');
  assert.equal(guest.body.error.message, 'Yêu cầu đăng nhập để tiếp tục');

  // login-demo (dev): demo user từ seed (không phụ thuộc SMTP — US40).
  const demo = await request(app).post('/api/auth/login-demo');
  assert.equal(demo.status, 200);
  assert.equal(demo.body.data.user.email, 'demo@sacviet.vn');
  assert.equal(demo.body.data.user.displayName, 'Khách demo');
  assert.equal(demo.body.data.user.isDemo, true);
  const cookie = sessionCookie(demo);
  assert.ok(cookie);

  // Có session → request gating đi tiếp, req.user khớp user demo.
  const authed = await request(app).post('/api/library/_stub').set('Cookie', cookie);
  assert.equal(authed.status, 200);
  assert.equal(authed.body.data.user.id, demo.body.data.user.id);

  // logout → server gửi Set-Cookie xóa cookie httpOnly (browser tự xóa; JS không đọc được).
  const out = await request(app).post('/api/auth/logout').set('Cookie', cookie);
  assert.equal(out.status, 200);
  const cleared = (out.headers['set-cookie'] || []).find((c) => c.startsWith('sacviet_session='));
  assert.ok(cleared, 'logout phải gửi Set-Cookie xóa session');
  assert.match(cleared, /Expires=|Max-Age=0/i, 'cookie bị đặt hết hạn ngay');

  // Sau logout (browser đã xóa cookie) → request không có session = guest 401.
  const after = await request(app).post('/api/library/_stub');
  assert.equal(after.status, 401);
  db.close();
});

test('auth: login-demo CHỈ chạy dev — production trả 404 (không lộ endpoint)', async () => {
  const { app } = createTestApp(bootAuth, { nodeEnv: 'production' });
  const res = await request(app).post('/api/auth/login-demo');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

test('auth: kiểm tra session qua verify-otp thật — phiên đăng nhập email dùng được', async () => {
  const { app, db } = createTestApp((a) => {
    bootAuth(a);
    a.get('/api/gated', requireAuth, (req, res) => ok(res, { user: req.user }));
  });
  const email = 'phien@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code = getLastOtp(email);
  const login = await request(app).post('/api/auth/verify-otp').send({ email, code });
  const cookie = sessionCookie(login);

  const res = await request(app).get('/api/gated').set('Cookie', cookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.user.email, email);
  assert.equal(res.body.data.user.id, login.body.data.user.id);
  db.close();
});

test('auth: GET /me — guest → user:null; authed → user (phục hồi session khi load lại, US63)', async () => {
  const { app } = createTestApp(bootAuth);

  const guest = await request(app).get('/api/auth/me');
  assert.equal(guest.status, 200);
  assert.equal(guest.body.ok, true);
  assert.equal(guest.body.data.user, null);

  const email = 'me.kich@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code = getLastOtp(email);
  const login = await request(app).post('/api/auth/verify-otp').send({ email, code });
  const cookie = sessionCookie(login);

  const authed = await request(app).get('/api/auth/me').set('Cookie', cookie);
  assert.equal(authed.status, 200);
  assert.equal(authed.body.data.user.id, login.body.data.user.id);
  assert.equal(authed.body.data.user.displayName, 'me.kich', 'tên tự sinh từ @');
});

test('auth: PATCH /me — guest 401; authed đổi tên hiển thị (US63), lưu DB, tên trống/không hợp lệ → 400', async () => {
  const { app, db } = createTestApp(bootAuth);

  const guest = await request(app).patch('/api/auth/me').send({ displayName: 'X' });
  assert.equal(guest.status, 401);
  assert.equal(guest.body.error.code, 'UNAUTHORIZED');

  const email = 'doi.ten@sacviet.vn';
  await request(app).post('/api/auth/request-otp').send({ email });
  const code = getLastOtp(email);
  const login = await request(app).post('/api/auth/verify-otp').send({ email, code });
  const cookie = sessionCookie(login);
  const uid = login.body.data.user.id;

  // Tên mới (trim chuỗi, bỏ khoảng trắng thừa)
  const renamed = await request(app)
    .patch('/api/auth/me')
    .set('Cookie', cookie)
    .send({ displayName: '  Nguyễn Văn Sắc  ' });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.data.user.displayName, 'Nguyễn Văn Sắc');
  assert.equal(renamed.body.data.user.id, uid);

  // Đã lưu vào DB
  const row = db.prepare('SELECT display_name FROM users WHERE id = ?').get(uid);
  assert.equal(row.display_name, 'Nguyễn Văn Sắc');

  // Không hợp lệ
  const empty = await request(app)
    .patch('/api/auth/me')
    .set('Cookie', cookie)
    .send({ displayName: '   ' });
  assert.equal(empty.status, 400);
  assert.equal(empty.body.error.code, 'BAD_REQUEST');

  const long = await request(app)
    .patch('/api/auth/me')
    .set('Cookie', cookie)
    .send({ displayName: 'x'.repeat(41) });
  assert.equal(long.status, 400);

  db.close();
});
