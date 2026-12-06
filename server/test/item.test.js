import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootItem } from '../src/content/item.js';
import { seedAll } from '../src/seed/seed.js';

const LOCALES = ['vi', 'en', 'zh', 'ko', 'ja', 'fr'];

test('item: chi tiết mục theo slug (mặc định vi) — đủ metadata + bài viết + từ vựng', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/items/pho');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);

  const d = res.body.data;
  assert.equal(d.slug, 'pho');
  assert.equal(d.locale, 'vi');
  assert.equal(d.name, 'Phở');
  assert.equal(d.name_vi, 'Phở', 'nút loa cần tên tiếng Việt gốc (ticket 15)');
  assert.equal(d.phonetic, '/fɤː˧˩/');
  assert.equal(d.category, 'cuisine');
  assert.equal(d.category_label, 'Ẩm thực');
  assert.equal(d.subgroup_key, 'traditional_dish');
  assert.equal(d.subgroup_label, 'Món truyền thống');
  assert.ok(typeof d.tags === 'string' && d.tags.length > 0, 'tags không rỗng');
  assert.ok('image_url' in d, 'phải có trường image_url (placeholder nullable)');
  assert.equal(d.image_url, '/images/pho.jpg');
  assert.equal(d.sections.length, 4, 'bài viết đúng 4 đoạn');
  assert.equal(d.vocabulary.length, 4, 'từ vựng đúng 4 bậc');
  db.close();
});

test('item: bài viết 4 đoạn cấu trúc cố định, mỗi đoạn không rỗng (US56)', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/items/pho');
  const sections = res.body.data.sections;

  assert.equal(sections.length, 4);
  assert.ok(sections.every((p) => typeof p === 'string' && p.trim().length > 0));
  // Đoạn 1 = giới thiệu chung; đoạn 4 = mẹo giới thiệu/trải nghiệm (giọng hướng dẫn).
  assert.ok(sections[0].startsWith('Phở là'), 'đoạn 1 là giới thiệu chung');
  assert.ok(sections[3].includes('Hãy') || sections[3].includes('mô tả'), 'đoạn 4 mang tính mẹo hướng dẫn');
  db.close();
});

test('item: từ vựng nhóm 4 bậc cố định kèm tiêu đề phụ, 12 từ (US57)', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/items/pho');
  const vocab = res.body.data.vocabulary;

  assert.deepEqual(vocab.map((t) => t.tier), [1, 2, 3, 4], 'đủ 4 bậc theo thứ tự');
  assert.ok(vocab.every((t) => typeof t.tier_label === 'string' && t.tier_label.length > 0));
  assert.deepEqual(
    vocab.map((t) => t.tier_label),
    ['Tên gọi & biến thể', 'Nguyên liệu / thành phần', 'Động từ / đặc tính chế biến', 'Thuật ngữ văn hóa'],
  );

  const total = vocab.reduce((n, t) => n + t.words.length, 0);
  assert.equal(total, 12, '8–12 từ/mục → 12 từ');
  for (const tier of vocab) {
    assert.ok(tier.words.length >= 1, `bậc ${tier.tier} phải có ít nhất 1 từ`);
    for (const w of tier.words) {
      assert.ok(w.term.length > 0);
      assert.ok(w.phonetic.length > 0, 'mọi từ phải có phiên âm');
      assert.ok(w.explanation.length > 0, 'mọi từ phải có giải thích');
    }
  }

  const tier1 = vocab[0].words.map((w) => w.term);
  assert.deepEqual(tier1, ['Phở', 'Phở bò', 'Phở gà'], 'thứ tự từ trong bậc giữ nguyên sort_order');
  assert.equal(vocab[0].words[0].phonetic, '/fɤː˧˩/');
  db.close();
});

test('item: phiên âm theo đúng hệ chữ từng ngôn ngữ (US16 — IPA/Pinyin/Romaji)', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/items/pho');
  // Cùng mục, mỗi locale một hệ chữ: IPA (khung /…) vs Pinyin/Romaji (không khung).
  const byLocale = new Map();
  for (const locale of LOCALES) {
    const r = await request(app).get(`/api/content/items/pho?locale=${locale}`);
    const d = r.body.data;
    assert.equal(d.locale, locale);
    assert.ok(d.phonetic.length > 0);
    byLocale.set(locale, d.phonetic);
  }
  // IPA cho vi/en/fr — có dấu gạch chéo khung; zh/ja/ko — tiếng Latin/phiên âm không khung.
  assert.match(byLocale.get('vi'), /^\//);
  assert.match(byLocale.get('en'), /^\//);
  assert.match(byLocale.get('fr'), /^\//);
  assert.doesNotMatch(byLocale.get('zh'), /^\//, 'zh là Pinyin, không dùng khung IPA');
  assert.doesNotMatch(byLocale.get('ja'), /^\//, 'ja là Romaji');
  assert.doesNotMatch(byLocale.get('ko'), /^\//, 'ko là romanization');
  db.close();
});

test('item: theo locale — tên, phiên âm, từ vựng và nhãn danh mục đều dịch', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  const zh = await request(app).get('/api/content/items/pho?locale=zh');
  const d = zh.body.data;
  assert.equal(d.locale, 'zh');
  assert.equal(d.name, '河粉');
  assert.equal(d.name_vi, 'Phở', 'tên hiển thị dịch nhưng name_vi luôn là tiếng Việt gốc');
  assert.equal(d.phonetic, 'hé fěn');
  assert.equal(d.category_label, '饮食');
  assert.equal(d.vocabulary[0].words[0].term, '河粉');
  assert.equal(d.vocabulary[0].words[0].term_vi, 'Phở', 'flipcard cần term_vi (tên tiếng Việt) dù locale khác');
  assert.equal(d.vocabulary[0].words[0].phonetic, 'hé fěn');
  assert.ok(d.vocabulary[0].words[0].explanation.length > 0, 'giải thích theo locale');

  const en = await request(app).get('/api/content/items/pho?locale=en');
  assert.equal(en.body.data.name, 'Phở');
  assert.equal(en.body.data.category_label, 'Cuisine');
  // Mặt trước flipcard = tên tiếng Việt mọi locale (JOIN thêm term_vi luôn có).
  for (const locale of LOCALES) {
    const r = await request(app).get(`/api/content/items/pho?locale=${locale}`);
    const first = r.body.data.vocabulary[0].words[0];
    assert.ok(first.term_vi && first.term_vi.length > 0, `${locale}: term_vi không rỗng`);
    assert.equal(first.term_vi, 'Phở', `${locale}: term_vi = tên tiếng Việt gốc`);
  }
  db.close();
});

test('item: cả 3 mục MVP × 6 locale đều đủ bài 4 đoạn + từ vựng 4 bậc 12 từ (US55)', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  for (const slug of ['pho', 'tet', 'van-mieu']) {
    for (const locale of LOCALES) {
      const res = await request(app).get(`/api/content/items/${slug}?locale=${locale}`);
      assert.equal(res.status, 200, `${slug}@${locale} phải 200`);
      const d = res.body.data;
      assert.equal(d.slug, slug);
      assert.ok(d.name && d.name.length > 0, `${slug}@${locale} có tên`);
      assert.ok(d.phonetic && d.phonetic.length > 0, `${slug}@${locale} có phiên âm`);
      assert.equal(d.sections.length, 4, `${slug}@${locale} đúng 4 đoạn`);
      const total = d.vocabulary.reduce((n, t) => n + t.words.length, 0);
      assert.equal(total, 12, `${slug}@${locale} đủ 12 từ`);
      assert.deepEqual(d.vocabulary.map((t) => t.tier), [1, 2, 3, 4]);
    }
  }
  db.close();
});

test('item: slug sai → 404 theo envelope chuẩn (US69)', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  for (const bad of ['khong-ton-tai', 'PHO', 'pho-bò', 'van-mieu-extra', '..']) {
    const res = await request(app).get(`/api/content/items/${encodeURIComponent(bad)}`);
    assert.equal(res.status, 404, `slug "${bad}" → 404`);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.error.code, 'NOT_FOUND');
    assert.ok(typeof res.body.error.message === 'string' && res.body.error.message.length > 0);
  }
  db.close();
});

test('item: locale sai → fallback mềm về vi, không crash (báo locale thực tế)', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  for (const bad of ['xx', 'vi-VN', 'zh-Hant-TW', 'ENGLISH', 'fr-FR']) {
    const res = await request(app).get(`/api/content/items/pho?locale=${encodeURIComponent(bad)}`);
    assert.equal(res.status, 200, `locale ${bad} phải không crash`);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.locale, 'vi', `locale ${bad} → fallback vi`);
    assert.equal(res.body.data.name, 'Phở');
    assert.equal(res.body.data.sections.length, 4);
  }
  db.close();
});

test('item: thiếu tham số locale → mặc định vi', async () => {
  const { app, db } = createTestApp(bootItem);
  seedAll(db, { verbose: false });

  for (const q of ['', '?locale=']) {
    const res = await request(app).get(`/api/content/items/pho${q}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.locale, 'vi');
  }
  db.close();
});

test('item: không seed (DB rỗng) → slug bất kỳ trả 404, không crash', async () => {
  const { app, db } = createTestApp(bootItem);
  // Không seed.

  const res = await request(app).get('/api/content/items/pho');
  assert.equal(res.status, 404);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  db.close();
});
