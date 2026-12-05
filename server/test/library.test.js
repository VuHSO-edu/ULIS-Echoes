/**
 * Ticket 13 — Library API tests.
 * Kiểm chứng các mục checklist:
 *  1. Favorites — thêm/xóa (toggle) từ vựng + danh sách kèm từ/item (US20, 24).
 *  2. Notes — tạo/sửa/xóa ghi chú ≤1000 ký tự + danh sách (US21, 24).
 *  3. Bookmarks — toggle kịch bản + danh sách script đã lưu (US29, 53).
 *  4. 401 khi chưa xác thực — toàn bộ endpoint gating (US22).
 *  5. Dữ liệu cô lập theo user.
 *  6. Locale — nội dung theo locale yêu cầu + fallback mềm về vi.
 */
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootAuth } from '../src/auth/auth.js';
import { bootLibrary } from '../src/library/library.js';
import { seedAll } from '../src/seed/seed.js';
import { getLastOtp, clearFakeMailbox } from '../src/auth/email.js';

// Dọn mailbox ảo giữa các test (email module là state toàn cục).
beforeEach(() => clearFakeMailbox());

/** Mount auth + library — thứ tự như index.js (auth trước, library gating sau). */
function bootAll(app) {
  bootAuth(app);
  bootLibrary(app);
}

/** Lấy chuỗi cookie session từ response (set-cookie). */
function sessionCookie(res) {
  const raw = res.headers['set-cookie'];
  const sc = (raw || []).find((c) => c.startsWith('sacviet_session='));
  return sc ? sc.split(';')[0] : undefined;
}

/** Đăng nhập qua OTP thật (mailbox ảo) → trả cookie session. */
async function login(app, email) {
  await request(app).post('/api/auth/request-otp').send({ email });
  const code = getLastOtp(email);
  const res = await request(app).post('/api/auth/verify-otp').send({ email, code });
  assert.equal(res.status, 200);
  return sessionCookie(res);
}

/** ID từ vựng tier 1, sort 1 của item (mặc định 'pho' → "Phở"). */
function firstVocabId(db, slug = 'pho') {
  return db
    .prepare(
      `SELECT v.id FROM vocabulary v JOIN items i ON i.id = v.item_id
        WHERE i.slug = ? AND v.tier = 1 AND v.sort_order = 1`,
    )
    .get(slug).id;
}

/** ID từ vựng tier 1, sort 2 của item (mặc định 'pho' → "Phở bò"). */
function secondVocabId(db, slug = 'pho') {
  return db
    .prepare(
      `SELECT v.id FROM vocabulary v JOIN items i ON i.id = v.item_id
        WHERE i.slug = ? AND v.tier = 1 AND v.sort_order = 2`,
    )
    .get(slug).id;
}

/** ID script theo slug (mặc định 'tour_guide'). */
function scriptId(db, slug = 'tour_guide') {
  return db.prepare('SELECT id FROM scripts WHERE slug = ?').get(slug).id;
}

test('library: mọi endpoint gating trả 401 khi guest — client bật popup login (US22)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const vocabId = firstVocabId(db);
  const script = scriptId(db);

  const guests = [
    request(app).get('/api/library/favorites'),
    request(app).get('/api/library/notes'),
    request(app).get('/api/library/bookmarks'),
    request(app).post(`/api/library/favorites/${vocabId}`),
    request(app).delete(`/api/library/favorites/${vocabId}`),
    request(app).put(`/api/library/notes/${vocabId}`).send({ note: 'x' }),
    request(app).delete(`/api/library/notes/${vocabId}`),
    request(app).post(`/api/library/bookmarks/${script}`),
    request(app).delete(`/api/library/bookmarks/${script}`),
  ];
  for (const req of guests) {
    const res = await req;
    assert.equal(res.status, 401, `${res.request.method} ${res.request.path} phải 401 khi guest`);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
    assert.equal(res.body.error.message, 'Yêu cầu đăng nhập để tiếp tục');
  }
  db.close();
});

test('library: favorites — thêm → list (từ + IPA + item) → thêm lại idempotent → xóa (US20/24)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'tim@sacviet.vn');
  const v1 = firstVocabId(db);
  const v2 = secondVocabId(db);

  // Chưa lưu gì → danh sách rỗng.
  const empty0 = await request(app).get('/api/library/favorites').set('Cookie', cookie);
  assert.equal(empty0.status, 200);
  assert.equal(empty0.body.data.locale, 'vi');
  assert.deepEqual(empty0.body.data.favorites, []);

  // Thêm v1 — POST trả kèm favorite đã tạo để client cập nhật UI ngay (gating retention).
  const add1 = await request(app).post(`/api/library/favorites/${v1}`).set('Cookie', cookie);
  assert.equal(add1.status, 200);
  assert.equal(add1.body.data.vocabularyId, v1);
  assert.equal(add1.body.data.favorited, true);
  assert.ok(add1.body.data.favorite, 'trả kèm favorite vừa lưu');
  assert.equal(add1.body.data.favorite.term, 'Phở');
  assert.equal(add1.body.data.favorite.itemSlug, 'pho');

  // Thêm lại → idempotent (unique user_id+vocabulary_id, không nhân đôi).
  const addAgain = await request(app).post(`/api/library/favorites/${v1}`).set('Cookie', cookie);
  assert.equal(addAgain.status, 200);
  assert.equal(addAgain.body.data.favorited, true);

  // Thêm v2 → list đủ 2, kèm thông tin cho /my-library (từ + IPA + item — design §10).
  await request(app).post(`/api/library/favorites/${v2}`).set('Cookie', cookie);
  const list = await request(app).get('/api/library/favorites').set('Cookie', cookie);
  assert.equal(list.status, 200);
  assert.equal(list.body.ok, true);
  assert.equal(list.body.data.favorites.length, 2, 'v1 lặp không nhân đôi');
  const ids = list.body.data.favorites.map((f) => f.vocabularyId);
  assert.ok(ids.includes(v1) && ids.includes(v2));

  const row = list.body.data.favorites.find((f) => f.vocabularyId === v1);
  assert.equal(row.term, 'Phở');
  assert.equal(row.termVi, 'Phở', 'term_vi luôn kèm (mặt trước flipcard)');
  assert.equal(row.phonetic, '/fɤː˧˩/', 'có phiên âm IPA');
  assert.ok(row.explanation.length > 0);
  assert.equal(row.tier, 1);
  assert.ok(row.tierLabel.length > 0);
  assert.equal(row.itemSlug, 'pho');
  assert.equal(row.itemName, 'Phở');
  assert.equal(row.itemCategory, 'cuisine');
  assert.ok(Number.isInteger(row.itemId));

  // Xóa v1 → còn v2; xóa lại idempotent vẫn 200.
  const del = await request(app).delete(`/api/library/favorites/${v1}`).set('Cookie', cookie);
  assert.equal(del.status, 200);
  assert.equal(del.body.data.vocabularyId, v1);
  assert.equal(del.body.data.favorited, false);

  const after = await request(app).get('/api/library/favorites').set('Cookie', cookie);
  assert.equal(after.body.data.favorites.length, 1);
  assert.equal(after.body.data.favorites[0].vocabularyId, v2);

  const delAgain = await request(app).delete(`/api/library/favorites/${v1}`).set('Cookie', cookie);
  assert.equal(delAgain.status, 200);
  assert.equal(delAgain.body.data.favorited, false);

  db.close();
});

test('library: favorites — từ vựng không tồn tại → 404; id sai/không hợp lệ → 400', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'tim-loi@sacviet.vn');

  const nf = await request(app).post('/api/library/favorites/999999').set('Cookie', cookie);
  assert.equal(nf.status, 404);
  assert.equal(nf.body.error.code, 'NOT_FOUND');
  assert.equal(nf.body.error.detail.vocabularyId, 999999);

  for (const bad of ['abc', '-5', '0', '1.5']) {
    const res = await request(app)
      .post(`/api/library/favorites/${encodeURIComponent(bad)}`)
      .set('Cookie', cookie);
    assert.equal(res.status, 400, `id "${bad}" → 400`);
    assert.equal(res.body.error.code, 'BAD_REQUEST');
  }

  // Chuỗi rỗng (seg cuối trống) không khớp route param → rơi về 404 envelope (không crash).
  const emptySeg = await request(app).post('/api/library/favorites/').set('Cookie', cookie);
  assert.equal(emptySeg.status, 404);
  assert.equal(emptySeg.body.error.code, 'NOT_FOUND');
  db.close();
});

test('library: notes — PUT tạo → list → PUT sửa (không nhân đôi) → DELETE (US21/24)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'ghi.chu@sacviet.vn');
  const v1 = firstVocabId(db);

  // Tạo — trim chuỗi, trả note đã lưu + updatedAt.
  const create = await request(app)
    .put(`/api/library/notes/${v1}`)
    .set('Cookie', cookie)
    .send({ note: '  Nhớ: nước dùng ninh từ xương bò nhiều giờ.  ' });
  assert.equal(create.status, 200);
  assert.equal(create.body.data.vocabularyId, v1);
  assert.equal(create.body.data.note, 'Nhớ: nước dùng ninh từ xương bò nhiều giờ.');
  assert.ok(create.body.data.updatedAt, 'có updatedAt');

  // Sửa — cùng unique(user_id, vocabulary_id), không tạo hàng mới.
  const update = await request(app)
    .put(`/api/library/notes/${v1}`)
    .set('Cookie', cookie)
    .send({ note: 'Bản ghi chú mới đã sửa.' });
  assert.equal(update.status, 200);
  assert.equal(update.body.data.note, 'Bản ghi chú mới đã sửa.');

  // List — kèm từ + item nguồn cho tab Notes của /my-library.
  const list = await request(app).get('/api/library/notes').set('Cookie', cookie);
  assert.equal(list.status, 200);
  assert.equal(list.body.data.locale, 'vi');
  assert.equal(list.body.data.notes.length, 1, 'sửa không nhân đôi');
  const row = list.body.data.notes[0];
  assert.equal(row.vocabularyId, v1);
  assert.equal(row.note, 'Bản ghi chú mới đã sửa.');
  assert.equal(row.term, 'Phở');
  assert.equal(row.itemSlug, 'pho');
  assert.equal(row.itemName, 'Phở');
  assert.ok(row.updatedAt, 'list có updatedAt');

  // Xóa → list rỗng; xóa lại idempotent vẫn 200 (note null).
  const del = await request(app).delete(`/api/library/notes/${v1}`).set('Cookie', cookie);
  assert.equal(del.status, 200);
  assert.equal(del.body.data.vocabularyId, v1);
  assert.equal(del.body.data.note, null);

  const delAgain = await request(app).delete(`/api/library/notes/${v1}`).set('Cookie', cookie);
  assert.equal(delAgain.status, 200);
  assert.equal(delAgain.body.data.note, null);

  const after = await request(app).get('/api/library/notes').set('Cookie', cookie);
  assert.deepEqual(after.body.data.notes, []);

  db.close();
});

test('library: notes — trống → 400; >1000 ký tự → 400; vocab không tồn tại → 404', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'ghi-chu-loi@sacviet.vn');
  const v1 = firstVocabId(db);

  const empty = await request(app)
    .put(`/api/library/notes/${v1}`)
    .set('Cookie', cookie)
    .send({ note: '   ' });
  assert.equal(empty.status, 400);
  assert.equal(empty.body.error.code, 'BAD_REQUEST');
  assert.equal(empty.body.error.message, 'Ghi chú không được để trống');

  const long = await request(app)
    .put(`/api/library/notes/${v1}`)
    .set('Cookie', cookie)
    .send({ note: 'x'.repeat(1001) });
  assert.equal(long.status, 400);
  assert.equal(long.body.error.code, 'BAD_REQUEST');
  assert.equal(long.body.error.message, 'Ghi chú tối đa 1000 ký tự');

  // Đúng 1000 ký tự là hợp lệ (limit biên).
  const okMax = await request(app)
    .put(`/api/library/notes/${v1}`)
    .set('Cookie', cookie)
    .send({ note: 'x'.repeat(1000) });
  assert.equal(okMax.status, 200);
  assert.equal(okMax.body.data.note.length, 1000);

  const nf = await request(app)
    .put('/api/library/notes/999999')
    .set('Cookie', cookie)
    .send({ note: 'x' });
  assert.equal(nf.status, 404);
  assert.equal(nf.body.error.code, 'NOT_FOUND');

  db.close();
});

test('library: bookmarks — thêm → list (script + tình huống) → xóa; idempotent; script ảo → 404 (US29/53)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'bookmark@sacviet.vn');
  const s1 = scriptId(db, 'tour_guide');
  const s2 = scriptId(db, 'cultural_exchange');

  const add = await request(app).post(`/api/library/bookmarks/${s1}`).set('Cookie', cookie);
  assert.equal(add.status, 200);
  assert.equal(add.body.data.scriptId, s1);
  assert.equal(add.body.data.bookmarked, true);

  // Thêm lại idempotent → không nhân đôi; thêm script thứ 2.
  await request(app).post(`/api/library/bookmarks/${s1}`).set('Cookie', cookie);
  await request(app).post(`/api/library/bookmarks/${s2}`).set('Cookie', cookie);

  const list = await request(app).get('/api/library/bookmarks').set('Cookie', cookie);
  assert.equal(list.status, 200);
  assert.equal(list.body.data.locale, 'vi');
  assert.equal(list.body.data.bookmarks.length, 2);
  const row = list.body.data.bookmarks.find((b) => b.scriptId === s1);
  assert.equal(row.scriptSlug, 'tour_guide');
  assert.equal(row.scenario, 'tour_guide');
  assert.equal(row.scenarioLabelVi, 'Dẫn tour thực tế');
  assert.equal(row.viTitle, 'Dẫn tour thực tế');
  assert.equal(row.title, 'Dẫn tour thực tế');
  assert.ok(row.body.includes('Phở'), 'nội dung script đầy đủ theo locale');

  // Xóa s1 → còn s2; xóa lại idempotent vẫn 200.
  const del = await request(app).delete(`/api/library/bookmarks/${s1}`).set('Cookie', cookie);
  assert.equal(del.status, 200);
  assert.equal(del.body.data.scriptId, s1);
  assert.equal(del.body.data.bookmarked, false);
  const delAgain = await request(app).delete(`/api/library/bookmarks/${s1}`).set('Cookie', cookie);
  assert.equal(delAgain.status, 200);

  const after = await request(app).get('/api/library/bookmarks').set('Cookie', cookie);
  assert.equal(after.body.data.bookmarks.length, 1);
  assert.equal(after.body.data.bookmarks[0].scriptId, s2);

  const nf = await request(app).post('/api/library/bookmarks/999999').set('Cookie', cookie);
  assert.equal(nf.status, 404);
  assert.equal(nf.body.error.code, 'NOT_FOUND');
  assert.equal(nf.body.error.detail.scriptId, 999999);

  db.close();
});

test('library: dữ liệu cô lập theo user — B không thấy/sửa được dữ liệu của A', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookieA = await login(app, 'user.a@sacviet.vn');
  const cookieB = await login(app, 'user.b@sacviet.vn');
  const v1 = firstVocabId(db);
  const s1 = scriptId(db, 'tour_guide');

  // A lưu favorite + note + bookmark.
  await request(app).post(`/api/library/favorites/${v1}`).set('Cookie', cookieA);
  await request(app)
    .put(`/api/library/notes/${v1}`)
    .set('Cookie', cookieA)
    .send({ note: 'note của A' });
  await request(app).post(`/api/library/bookmarks/${s1}`).set('Cookie', cookieA);

  // B nhìn: cả 3 loại đều rỗng.
  const bFavs = await request(app).get('/api/library/favorites').set('Cookie', cookieB);
  assert.deepEqual(bFavs.body.data.favorites, [], 'B không thấy favorite của A');
  const bNotes = await request(app).get('/api/library/notes').set('Cookie', cookieB);
  assert.deepEqual(bNotes.body.data.notes, [], 'B không thấy note của A');
  const bBms = await request(app).get('/api/library/bookmarks').set('Cookie', cookieB);
  assert.deepEqual(bBms.body.data.bookmarks, [], 'B không thấy bookmark của A');

  // B thao tác cùng tài nguyên → không ảnh hưởng dữ liệu A.
  await request(app).post(`/api/library/bookmarks/${s1}`).set('Cookie', cookieB);
  await request(app).delete(`/api/library/notes/${v1}`).set('Cookie', cookieB);
  await request(app).delete(`/api/library/favorites/${v1}`).set('Cookie', cookieB);

  const aNotes = await request(app).get('/api/library/notes').set('Cookie', cookieA);
  assert.equal(aNotes.body.data.notes.length, 1, 'note của A không bị B xóa');
  assert.equal(aNotes.body.data.notes[0].note, 'note của A');

  const aFavs = await request(app).get('/api/library/favorites').set('Cookie', cookieA);
  assert.equal(aFavs.body.data.favorites.length, 1, 'favorite của A không bị B xóa');

  const aBms = await request(app).get('/api/library/bookmarks').set('Cookie', cookieA);
  assert.equal(aBms.body.data.bookmarks.length, 1, 'A vẫn giữ bookmark của mình');

  db.close();
});

test('library: ?locale= — term/phonetic/explanation theo locale + term_vi; locale sai → fallback vi (mềm)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'locale@sacviet.vn');
  const v1 = firstVocabId(db);
  const s1 = scriptId(db, 'tour_guide');

  await request(app).post(`/api/library/favorites/${v1}`).set('Cookie', cookie);
  await request(app).put(`/api/library/notes/${v1}`).set('Cookie', cookie).send({ note: 'note' });
  await request(app).post(`/api/library/bookmarks/${s1}`).set('Cookie', cookie);

  // favorites en: term "Phở", itemName "Phở", vẫn kèm term_vi.
  const favEn = await request(app).get('/api/library/favorites?locale=en').set('Cookie', cookie);
  assert.equal(favEn.body.data.locale, 'en');
  const f = favEn.body.data.favorites[0];
  assert.equal(f.term, 'Phở');
  assert.equal(f.termVi, 'Phở');
  assert.equal(f.phonetic, '/fəː/');
  assert.ok(f.explanation.length > 0);
  assert.equal(f.itemName, 'Phở');

  // favorites zh: term theo Pinyin script (河粉) giống item API.
  const favZh = await request(app).get('/api/library/favorites?locale=zh').set('Cookie', cookie);
  assert.equal(favZh.body.data.locale, 'zh');
  assert.equal(favZh.body.data.favorites[0].term, '河粉');

  // notes zh: term theo locale, note giữ nguyên (dữ liệu ghi chú không đổi theo locale).
  const noteZh = await request(app).get('/api/library/notes?locale=zh').set('Cookie', cookie);
  assert.equal(noteZh.body.data.locale, 'zh');
  assert.equal(noteZh.body.data.notes[0].term, '河粉');
  assert.equal(noteZh.body.data.notes[0].note, 'note');

  // bookmarks en: title/bài theo locale.
  const bmEn = await request(app).get('/api/library/bookmarks?locale=en').set('Cookie', cookie);
  assert.equal(bmEn.body.data.locale, 'en');
  assert.equal(bmEn.body.data.bookmarks[0].title, 'Guided Tour');

  // Locale sai → fallback mềm về vi (không crash), báo locale thực tế (như catalog/item).
  for (const bad of ['xx', 'vi-VN', 'en_US']) {
    const res = await request(app)
      .get(`/api/library/favorites?locale=${encodeURIComponent(bad)}`)
      .set('Cookie', cookie);
    assert.equal(res.status, 200, `locale "${bad}" không crash`);
    assert.equal(res.body.data.locale, 'vi');
    assert.equal(res.body.data.favorites[0].term, 'Phở');
  }

  db.close();
});
