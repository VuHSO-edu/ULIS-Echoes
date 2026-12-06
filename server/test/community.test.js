/**
 * Ticket 23 — Community API tests.
 * Kiểm chứng các mục checklist:
 *  1. GET suggestions — đọc CÔNG KHAI (guest không cần login), mới nhất trước, kèm
 *     author/status/upvotes/commentCount; `upvotedByMe` chỉ đúng khi có session (US33–34).
 *  2. POST suggestion — gated 401 guest; giới hạn thuật ngữ ≤80 / dịch ≤200 / ngữ cảnh ≤500;
 *     status=pending; target_lang hợp lệ (US33).
 *  3. Comments — GET công khai mới nhất trước; POST gated ≤500; load-more 10/lần (US64);
 *     DELETE own OK · người khác 403 · không tồn tại 404 (US32).
 *  4. Upvote — 1 lượt/user (unique), toggle bỏ chọn; đếm đúng; 401 guest (US31).
 */
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootAuth } from '../src/auth/auth.js';
import { bootCommunity } from '../src/community/community.js';
import { seedAll } from '../src/seed/seed.js';
import { getLastOtp, clearFakeMailbox } from '../src/auth/email.js';

// Dọn mailbox ảo giữa các test (email module là state toàn cục).
beforeEach(() => clearFakeMailbox());

/** Mount auth + community — thứ tự như index.js (auth trước, community sau). */
function bootAll(app) {
  bootAuth(app);
  bootCommunity(app);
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

/** Lấy id suggestion theo term (giống hình dạng seed — helper cho test). */
function suggestionIdByTerm(db, term) {
  return db.prepare('SELECT id FROM suggestions WHERE term = ?').get(term).id;
}

test('community: GET suggestions công khai — 4 bài seed, mới nhất trước, huy hiệu theo status', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });

  // Guest — không cần đăng nhập để đọc (US33).
  const res = await request(app).get('/api/community/suggestions');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.suggestions.length, 4);

  // Mới nhất trước: bài pending "Mâm ngũ quả" tạo cuối → trên cùng.
  const first = res.body.data.suggestions[0];
  assert.equal(first.term, 'Mâm ngũ quả');
  assert.equal(first.status, 'pending');

  // Guest → toàn bộ upvotedByMe = false (không có session).
  assert.ok(res.body.data.suggestions.every((s) => s.upvotedByMe === false));

  // Huy hiệu: 3 bài reviewed + 1 pending; số upvote theo seed.
  const byTerm = Object.fromEntries(res.body.data.suggestions.map((s) => [s.term, s]));
  assert.equal(byTerm['Nước béo'].status, 'reviewed');
  assert.equal(byTerm['Nước béo'].upvotes, 12);
  assert.equal(byTerm['Nước béo'].commentCount, 2);
  assert.equal(byTerm['Nước béo'].targetLang, 'en');
  assert.equal(byTerm['Nước béo'].author.displayName, 'Ngọc Linh');
  assert.equal(byTerm['Xông đất'].targetLang, 'fr');
  assert.equal(byTerm['Bia tiến sĩ'].targetLang, 'ja');
  assert.equal(byTerm['Bia tiến sĩ'].upvotes, 7);

  db.close();
});

test('community: mọi thao tác GHI trả 401 khi guest — client bật popup login (US22)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const sid = suggestionIdByTerm(db, 'Nước béo');

  const guests = [
    request(app).post('/api/community/suggestions').send({ term: 'x', translation: 'y', targetLang: 'en' }),
    request(app).post(`/api/community/suggestions/${sid}/comments`).send({ message: 'x' }),
    request(app).delete('/api/community/comments/1'),
    request(app).post(`/api/community/suggestions/${sid}/upvote`),
    request(app).delete(`/api/community/suggestions/${sid}/upvote`),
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

test('community: POST suggestion — tạo status pending, kèm huy hiệu; xuất hiện đầu list (US33)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'suggest@sacviet.vn');

  const create = await request(app)
    .post('/api/community/suggestions')
    .set('Cookie', cookie)
    .send({
      term: 'Ô mai',
      translation: 'salted dried plum',
      targetLang: 'en',
      context: 'Món ngâm chua ngọt ăn vặt, thường dùng bên trà.',
    });
  assert.equal(create.status, 201);
  assert.equal(create.body.data.suggestion.term, 'Ô mai');
  assert.equal(create.body.data.suggestion.targetLang, 'en');
  assert.equal(create.body.data.suggestion.status, 'pending', 'bài mới luôn "Đang chờ rà soát"');
  assert.equal(create.body.data.suggestion.upvotes, 0);
  assert.equal(create.body.data.suggestion.commentCount, 0);
  assert.equal(create.body.data.suggestion.author.displayName, 'suggest', 'tên tự sinh từ @');

  // Xuất hiện trên đầu list (mới nhất).
  const list = await request(app).get('/api/community/suggestions').set('Cookie', cookie);
  assert.equal(list.body.data.suggestions.length, 5);
  assert.equal(list.body.data.suggestions[0].term, 'Ô mai');
  assert.equal(list.body.data.suggestions[0].status, 'pending');

  db.close();
});

test('community: POST suggestion — giới hạn độ dài + target_lang hợp lệ (spec §15)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'suggest-loi@sacviet.vn');

  const base = { term: 'Từ', translation: 'word', targetLang: 'en' };

  const emptyTerm = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie).send({ ...base, term: '   ' });
  assert.equal(emptyTerm.status, 400);
  assert.equal(emptyTerm.body.error.code, 'BAD_REQUEST');

  const longTerm = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie)
    .send({ ...base, term: 'x'.repeat(81) });
  assert.equal(longTerm.status, 400);
  assert.equal(longTerm.body.error.message, 'Thuật ngữ gốc tối đa 80 ký tự');

  const emptyTrans = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie).send({ ...base, translation: '' });
  assert.equal(emptyTrans.status, 400);

  const longTrans = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie)
    .send({ ...base, translation: 'x'.repeat(201) });
  assert.equal(longTrans.status, 400);
  assert.equal(longTrans.body.error.message, 'Bản dịch đề xuất tối đa 200 ký tự');

  const badLang = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie).send({ ...base, targetLang: 'xx' });
  assert.equal(badLang.status, 400);
  assert.equal(badLang.body.error.message, 'Ngôn ngữ đích không hợp lệ');

  const longCtx = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie)
    .send({ ...base, context: 'x'.repeat(501) });
  assert.equal(longCtx.status, 400);
  assert.equal(longCtx.body.error.message, 'Ngữ cảnh/mô tả tối đa 500 ký tự');

  // Ngưỡng biên hợp lệ: đúng 80/200/500.
  const okMax = await request(app)
    .post('/api/community/suggestions').set('Cookie', cookie)
    .send({ ...base, term: 'x'.repeat(80), translation: 'y'.repeat(200), context: 'z'.repeat(500) });
  assert.equal(okMax.status, 201);

  db.close();
});

test('community: comments — tạo (gated ≤500), mới nhất trước, xóa của mình OK (US32/64)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const sid = suggestionIdByTerm(db, 'Nước béo');
  const cookieA = await login(app, 'binh.luan.a@sacviet.vn');

  // Tạo 2 comment mới (A).
  const c1 = await request(app)
    .post(`/api/community/suggestions/${sid}/comments`).set('Cookie', cookieA)
    .send({ message: 'Bình luận đầu tiên.' });
  assert.equal(c1.status, 201);
  assert.equal(c1.body.data.comment.message, 'Bình luận đầu tiên.');
  assert.equal(c1.body.data.comment.author.displayName, 'binh.luan.a');
  assert.equal(c1.body.data.commentCount, 3, '2 seed + 1 mới');

  await request(app)
    .post(`/api/community/suggestions/${sid}/comments`).set('Cookie', cookieA)
    .send({ message: 'Bình luận thứ hai.' });

  // List — mới nhất trước (comment vừa tạo trên cùng).
  const list = await request(app).get(`/api/community/suggestions/${sid}/comments`);
  assert.equal(list.status, 200);
  assert.equal(list.body.data.suggestionId, sid);
  assert.equal(list.body.data.comments.length, 4);
  assert.equal(list.body.data.comments[0].message, 'Bình luận thứ hai.');
  assert.equal(list.body.data.comments[1].message, 'Bình luận đầu tiên.');
  assert.equal(list.body.data.hasMore, false);
  // 2 comment seed vẫn còn nguyên (đủ 4 bản ghi).
  assert.ok(list.body.data.comments.some((c) => c.message.includes('Tôi đã kiểm tra')));
  assert.ok(list.body.data.comments.some((c) => c.message.includes('fat cap')));

  // Xóa comment của chính mình (US32): id của "Bình luận đầu tiên.".
  const myId = c1.body.data.comment.id;
  const del = await request(app).delete(`/api/community/comments/${myId}`).set('Cookie', cookieA);
  assert.equal(del.status, 200);
  assert.equal(del.body.data.deleted, true);
  assert.equal(del.body.data.commentCount, 3);

  const after = await request(app).get(`/api/community/suggestions/${sid}/comments`);
  assert.equal(after.body.data.comments.length, 3);
  assert.ok(!after.body.data.comments.some((c) => c.id === myId));

  db.close();
});

test('community: comments — xóa comment người khác → 403; không tồn tại → 404; trống → 400', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const sid = suggestionIdByTerm(db, 'Nước béo');
  const cookieA = await login(app, 'owner@sacviet.vn');
  const cookieB = await login(app, 'thief@sacviet.vn');

  // A tạo comment; B (người khác) xóa → 403 FORBIDDEN (US32).
  const created = await request(app)
    .post(`/api/community/suggestions/${sid}/comments`).set('Cookie', cookieA)
    .send({ message: 'Comment của A.' });
  const commentId = created.body.data.comment.id;

  const steal = await request(app).delete(`/api/community/comments/${commentId}`).set('Cookie', cookieB);
  assert.equal(steal.status, 403);
  assert.equal(steal.body.error.code, 'FORBIDDEN');
  assert.equal(steal.body.error.message, 'Bạn chỉ xóa được bình luận của mình');

  // Vẫn còn sau khi B xóa hụt.
  const after = await request(app).get(`/api/community/suggestions/${sid}/comments`);
  assert.ok(after.body.data.comments.some((c) => c.id === commentId));

  // Comment không tồn tại → 404.
  const nf = await request(app).delete('/api/community/comments/999999').set('Cookie', cookieA);
  assert.equal(nf.status, 404);
  assert.equal(nf.body.error.code, 'NOT_FOUND');

  // Comment trống → 400.
  const empty = await request(app)
    .post(`/api/community/suggestions/${sid}/comments`).set('Cookie', cookieA).send({ message: '   ' });
  assert.equal(empty.status, 400);

  const long = await request(app)
    .post(`/api/community/suggestions/${sid}/comments`).set('Cookie', cookieA)
    .send({ message: 'x'.repeat(501) });
  assert.equal(long.status, 400);
  assert.equal(long.body.error.message, 'Bình luận tối đa 500 ký tự');

  db.close();
});

test('community: comments — load-more 10/lần với offset + hasMore/nextOffset (US64)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const sid = suggestionIdByTerm(db, 'Nước béo');
  const cookie = await login(app, 'loadmore@sacviet.vn');

  // Tạo thêm 10 comment → tổng = 2 seed + 10 = 12 (bài Nước béo có 2 comment mẫu).
  for (let i = 1; i <= 10; i += 1) {
    await request(app)
      .post(`/api/community/suggestions/${sid}/comments`).set('Cookie', cookie)
      .send({ message: `Comment số ${i}` });
  }
  const totalComments = 12;

  // Trang 1 — 10 comment, hasMore=true, nextOffset=10.
  const page1 = await request(app).get(`/api/community/suggestions/${sid}/comments?offset=0`);
  assert.equal(page1.body.data.comments.length, 10);
  assert.equal(page1.body.data.hasMore, true);
  assert.equal(page1.body.data.nextOffset, 10);

  // Trang 2 — phần còn lại (totalComments - 10), hasMore=false.
  const page2 = await request(app).get(`/api/community/suggestions/${sid}/comments?offset=10`);
  assert.equal(page2.body.data.comments.length, totalComments - 10);
  assert.equal(page2.body.data.hasMore, false);

  // Không trùng lặp giữa 2 trang.
  const ids = new Set([...page1.body.data.comments, ...page2.body.data.comments].map((c) => c.id));
  assert.equal(ids.size, totalComments);

  db.close();
});

test('community: upvote — 1 lượt/user + toggle bỏ; đếm đúng theo user (US31)', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const sid = suggestionIdByTerm(db, 'Nước béo'); // seed 12 upvote
  const cookieA = await login(app, 'vote.a@sacviet.vn');
  const cookieB = await login(app, 'vote.b@sacviet.vn');

  // A upvote → 13; idempotent thêm lại → vẫn 13 (unique user+suggestion).
  const vote = await request(app).post(`/api/community/suggestions/${sid}/upvote`).set('Cookie', cookieA);
  assert.equal(vote.status, 200);
  assert.equal(vote.body.data.upvoted, true);
  assert.equal(vote.body.data.upvotes, 13);

  const again = await request(app).post(`/api/community/suggestions/${sid}/upvote`).set('Cookie', cookieA);
  assert.equal(again.body.data.upvotes, 13, 'bấm lại không nhân đôi (1 lượt/user)');

  // B upvote → 14.
  const voteB = await request(app).post(`/api/community/suggestions/${sid}/upvote`).set('Cookie', cookieB);
  assert.equal(voteB.body.data.upvotes, 14);

  // A toggle bỏ → 13; bỏ lại idempotent vẫn 13.
  const unvote = await request(app).delete(`/api/community/suggestions/${sid}/upvote`).set('Cookie', cookieA);
  assert.equal(unvote.status, 200);
  assert.equal(unvote.body.data.upvoted, false);
  assert.equal(unvote.body.data.upvotes, 13);

  const unvoteAgain = await request(app).delete(`/api/community/suggestions/${sid}/upvote`).set('Cookie', cookieA);
  assert.equal(unvoteAgain.body.data.upvotes, 13);

  // Trạng thái theo từng user ở list (upvotedByMe đúng người xem).
  const listA = await request(app).get('/api/community/suggestions').set('Cookie', cookieA);
  assert.equal(listA.body.data.suggestions[0].upvotedByMe, false);
  const listB = await request(app).get('/api/community/suggestions').set('Cookie', cookieB);
  const rowB = listB.body.data.suggestions.find((s) => s.term === 'Nước béo');
  assert.equal(rowB.upvotedByMe, true);
  assert.equal(rowB.upvotes, 13);

  db.close();
});

test('community: suggestion không tồn tại → 404 cho comments/upvote; id sai → 400', async () => {
  const { app, db } = createTestApp(bootAll);
  seedAll(db, { verbose: false });
  const cookie = await login(app, 'nf@sacviet.vn');

  const nfComments = await request(app).get('/api/community/suggestions/999999/comments');
  assert.equal(nfComments.status, 404);

  const nfPost = await request(app)
    .post('/api/community/suggestions/999999/comments').set('Cookie', cookie).send({ message: 'x' });
  assert.equal(nfPost.status, 404);

  const nfVote = await request(app)
    .post('/api/community/suggestions/999999/upvote').set('Cookie', cookie);
  assert.equal(nfVote.status, 404);

  for (const bad of ['abc', '-5', '0', '1.5']) {
    const res = await request(app)
      .get(`/api/community/suggestions/${encodeURIComponent(bad)}/comments`);
    assert.equal(res.status, 400, `id "${bad}" → 400`);
    assert.equal(res.body.error.code, 'BAD_REQUEST');
  }

  db.close();
});
