/**
 * Ticket 27 — Partners API tests (form "Đồng hành cùng dự án").
 * Kiểm chứng các mục checklist (spec US35/36/70):
 *  1. POST /api/partners — CÔNG KHAI (guest không cần login): ghi nhận hợp lệ → 201,
 *     dữ liệu tồn tại trong DB (endpoint có thật, không fake send).
 *  2. Validation (US35): họ tên bắt buộc · email bắt buộc + đúng định dạng ·
 *     vai trò trong đúng 5 giá trị spec · lời nhắn ≤500.
 *  3. Thành công → trả partner record; nhiều lần gửi đều ghi nhận (không unique email).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootPartners } from '../src/partners/partners.js';
import { PARTNER_ROLES } from '../src/seed/schema.js';

function bootAll(app) {
  bootPartners(app);
}

/** Payload hợp lệ mặc định. */
const valid = {
  fullName: 'Minh Anh',
  email: 'minh.anh@email.com',
  role: 'dong-gop-noi-dung',
  message: 'Tôi muốn góp nội dung chủ đề ẩm thực miền Trung.',
};

test('partners: POST công khai (guest) ghi nhận hợp lệ → 201, kèm record + DB lưu thật', async () => {
  const { app, db } = createTestApp(bootAll);

  const res = await request(app).post('/api/partners').send(valid);
  assert.equal(res.status, 201);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.partner.fullName, 'Minh Anh');
  assert.equal(res.body.data.partner.email, 'minh.anh@email.com');
  assert.equal(res.body.data.partner.role, 'dong-gop-noi-dung');
  assert.equal(res.body.data.partner.message, 'Tôi muốn góp nội dung chủ đề ẩm thực miền Trung.');
  assert.ok(Number(res.body.data.partner.id) > 0, 'có id bản ghi');
  assert.ok(res.body.data.partner.createdAt, 'có created_at');

  // DB thật — không "fake send" (US70): query trực tiếp.
  const row = db
    .prepare('SELECT full_name, email, role, message FROM partners WHERE id = ?')
    .get(res.body.data.partner.id);
  assert.equal(row.full_name, 'Minh Anh');

  // Message tùy chọn — bỏ trống vẫn 201 (mặc định '').
  const noMsg = await request(app)
    .post('/api/partners')
    .send({ fullName: 'Tuấn Kiệt', email: 'tuan.kiet@email.com', role: 'khac' });
  assert.equal(noMsg.status, 201);
  assert.equal(noMsg.body.data.partner.message, '');

  db.close();
});

test('partners: 5 giá trị vai trò spec — từng giá trị hợp lệ → 201', async () => {
  const { app, db } = createTestApp(bootAll);
  assert.deepEqual(PARTNER_ROLES, [
    'nguoi-dung-thu',
    'dong-gop-noi-dung',
    'kiem-tra-ban-dich',
    'huong-dan-vien-du-lich',
    'khac',
  ]);
  for (const role of PARTNER_ROLES) {
    const res = await request(app)
      .post('/api/partners')
      .send({ fullName: 'A', email: 'a@b.co', role });
    assert.equal(res.status, 201, `role "${role}" hợp lệ → 201`);
    assert.equal(res.body.data.partner.role, role);
  }
  db.close();
});

test('partners: validation — họ tên/email bắt buộc, email đúng định dạng, lời nhắn ≤500', async () => {
  const { app, db } = createTestApp(bootAll);

  // Họ tên thiếu/trống → 400.
  const noName = await request(app).post('/api/partners').send({ ...valid, fullName: '   ' });
  assert.equal(noName.status, 400);
  assert.equal(noName.body.error.code, 'BAD_REQUEST');
  assert.equal(noName.body.error.message, 'Họ và tên không được để trống');

  // Email thiếu → 400.
  const noEmail = await request(app).post('/api/partners').send({ ...valid, email: '' });
  assert.equal(noEmail.status, 400);
  assert.equal(noEmail.body.error.message, 'Email liên hệ không được để trống');

  // Email sai định dạng → 400.
  for (const bad of ['abc', 'a@b', 'a b@c.d', '@x.y', 'a@.'] ) {
    const res = await request(app).post('/api/partners').send({ ...valid, email: bad });
    assert.equal(res.status, 400, `email "${bad}" → 400`);
    assert.equal(res.body.error.message, 'Email chưa đúng định dạng');
  }

  // Vai trò không hợp lệ / thiếu → 400.
  const badRole = await request(app).post('/api/partners').send({ ...valid, role: 'giang-vien' });
  assert.equal(badRole.status, 400);
  assert.equal(badRole.body.error.message, 'Vai trò không hợp lệ');
  const noRole = await request(app).post('/api/partners').send({ ...valid, role: '' });
  assert.equal(noRole.status, 400);

  // Lời nhắn quá 500 → 400; đúng 500 → 201.
  const longMsg = await request(app)
    .post('/api/partners')
    .send({ ...valid, message: 'x'.repeat(501) });
  assert.equal(longMsg.status, 400);
  assert.equal(longMsg.body.error.message, 'Lời nhắn tối đa 500 ký tự');

  const okMax = await request(app)
    .post('/api/partners')
    .send({ ...valid, message: 'x'.repeat(500) });
  assert.equal(okMax.status, 201);

  db.close();
});

test('partners: gửi liên tiếp nhiều bản ghi đều ghi nhận (không unique email)', async () => {
  const { app, db } = createTestApp(bootAll);
  for (let i = 1; i <= 3; i += 1) {
    const res = await request(app)
      .post('/api/partners')
      .send({ ...valid, fullName: `Người ${i}` });
    assert.equal(res.status, 201);
  }
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM partners').get();
  assert.equal(n, 3);
  db.close();
});
