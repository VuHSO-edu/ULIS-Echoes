import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { unauthorized, notFound } from '../src/lib/errors.js';

test('GET /api/health trả 200 theo envelope chuẩn', async () => {
  const { app, db } = createTestApp();
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.status, 'ok');
  assert.equal(typeof res.body.data.timestamp, 'string');
  db.close();
});

test('route chưa khai báo trả 404 envelope chuẩn (not-found handler)', async () => {
  const { app, db } = createTestApp();
  const res = await request(app).get('/api/khong-ton-tai');
  assert.equal(res.status, 404);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  assert.equal(typeof res.body.error.message, 'string');
  db.close();
});

test('lỗi 401 trả envelope đúng chuẩn để client bật popup login', async () => {
  const { app, db } = createTestApp((app) => {
    app.get('/api/protected-demo', () => {
      throw unauthorized(); // chính là lỗi requireAuth sẽ ném
    });
  });
  const res = await request(app).get('/api/protected-demo');
  assert.equal(res.status, 401);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'UNAUTHORIZED');
  db.close();
});

test('lỗi 404 từ HttpError giữ nguyên status/code trong envelope', async () => {
  const { app, db } = createTestApp((app) => {
    app.get('/api/missing-item', () => {
      throw notFound('Không tìm thấy mục này');
    });
  });
  const res = await request(app).get('/api/missing-item');
  assert.equal(res.status, 404);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  assert.equal(res.body.error.message, 'Không tìm thấy mục này');
  db.close();
});

test('lỗi lạ (Error thường) trả 500 envelope, không lộ message nội bộ', async () => {
  const { app, db } = createTestApp((app) => {
    app.get('/api/boom', () => {
      throw new Error('secret-noi-bo-khong-duoc-lo');
    });
  });
  const res = await request(app).get('/api/boom');
  assert.equal(res.status, 500);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'INTERNAL');
  assert.ok(!JSON.stringify(res.body).includes('secret-noi-bo'));
  db.close();
});
