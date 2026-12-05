import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootScripts } from '../src/content/scripts.js';
import { seedAll } from '../src/seed/seed.js';

const LOCALES = ['vi', 'en', 'zh', 'ko', 'ja', 'fr'];
const SCRIPTS = ['tour_guide', 'dining_table', 'cultural_exchange'];

function countWords(text) {
  return String(text).split(/\s+/).filter(Boolean).length;
}

test('scripts: 3 tình huống × 6 ngôn ngữ, mỗi cái song ngữ vi + locale (US25–26)', async () => {
  const { app, db } = createTestApp(bootScripts);
  seedAll(db, { verbose: false });

  for (const locale of LOCALES) {
    const res = await request(app).get(`/api/content/scripts?locale=${locale}`);
    assert.equal(res.status, 200, `${locale} → 200`);
    assert.equal(res.body.ok, true);
    const d = res.body.data;
    assert.equal(d.locale, locale, `${locale}: báo locale thực tế`);
    assert.equal(d.scripts.length, 3, `${locale}: đủ 3 script`);
    assert.deepEqual(
      d.scripts.map((s) => s.slug),
      SCRIPTS,
      'thứ tự theo sort_order cố định',
    );

    for (const s of d.scripts) {
      assert.ok(Number.isInteger(s.id) && s.id > 0, `${locale}/${s.slug}: id số cho bookmark`);
      assert.equal(s.scenario, s.slug, 'scenario = slug tình huống');
      assert.ok(s.scenario_label_vi.length > 0, `${locale}/${s.slug}: nhãn tình huống vi không rỗng`);
      assert.ok(s.vi_title.length > 0, `${locale}/${s.slug}: vi_title không rỗng`);
      // Cột phải theo locale yêu cầu.
      assert.ok(s.title && s.title.length > 0, `${locale}/${s.slug}: title locale không rỗng`);
      assert.ok(s.body && s.body.length > 0, `${locale}/${s.slug}: body locale không rỗng`);
      // Cột trái (tiếng Việt) luôn có dù đang xem ngôn ngữ khác.
      assert.ok(s.title_vi.length > 0, `${locale}/${s.slug}: title_vi không rỗng`);
      assert.ok(s.body_vi.length > 0, `${locale}/${s.slug}: body_vi không rỗng`);
    }
  }
  db.close();
});

test('scripts: mỗi script 150–250 từ, viện dẫn Phở/Tết/Văn Miếu (US59/61)', async () => {
  const { app, db } = createTestApp(bootScripts);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/scripts?locale=en');
  for (const s of res.body.data.scripts) {
    for (const [label, text] of [['vi', s.body_vi], ['en', s.body]]) {
      const words = countWords(text);
      assert.ok(words >= 150 && words <= 250, `${s.slug}/${label}: ${words} từ (150–250)`);
    }
    // Script "tổng" bao trùm văn hóa–ẩm thực: mỗi script viện dẫn ≥2/3 biểu tượng
    // (Phở/Tết/Văn Miếu), cả 3 script gộp lại phủ đủ cả ba (US59/61 — spec khóa).
    const marks = ['Phở', 'Tết', 'Văn Miếu'].filter((m) => s.body_vi.includes(m));
    assert.ok(marks.length >= 2, `${s.slug}: viện dẫn ${marks.length}/3 (Phở/Tết/Văn Miếu)`);
  }
  db.close();
});

test('scripts: song ngữ đúng — body_vi = bản vi bất biến; body lấy theo locale', async () => {
  const { app, db } = createTestApp(bootScripts);
  seedAll(db, { verbose: false });

  const viRes = await request(app).get('/api/content/scripts?locale=vi');
  const viBySlug = new Map(viRes.body.data.scripts.map((s) => [s.slug, s]));

  for (const locale of LOCALES.filter((l) => l !== 'vi')) {
    const res = await request(app).get(`/api/content/scripts?locale=${locale}`);
    for (const s of res.body.data.scripts) {
      const vi = viBySlug.get(s.slug);
      // Cột trái luôn đúng bản tiếng Việt gốc (không đổi theo locale).
      assert.equal(s.body_vi, vi.body_vi, `${locale}/${s.slug}: cột vi bất biến`);
      assert.equal(s.title_vi, vi.title_vi, `${locale}/${s.slug}: title_vi bất biến`);
      // Cột phải là bản dịch — tiêu đề/nội dung đổi so với bản vi.
      assert.notEqual(s.title, vi.title, `${locale}/${s.slug}: tiêu đề đã dịch ≠ vi`);
    }
  }
  db.close();
});

test('scripts: locale sai → fallback mềm về vi; thiếu tham số → mặc định vi', async () => {
  const { app, db } = createTestApp(bootScripts);
  seedAll(db, { verbose: false });

  for (const bad of ['xx', 'vi-VN', 'zh-Hant-TW', 'ENGLISH']) {
    const res = await request(app).get(`/api/content/scripts?locale=${encodeURIComponent(bad)}`);
    assert.equal(res.status, 200, `locale ${bad} không crash`);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.locale, 'vi', `locale ${bad} → fallback vi`);
    assert.equal(res.body.data.scripts.length, 3);
  }

  const def = await request(app).get('/api/content/scripts');
  assert.equal(def.status, 200);
  assert.equal(def.body.data.locale, 'vi');
  db.close();
});

test('scripts: không seed (DB rỗng) → trả danh sách rỗng, không crash', async () => {
  const { app, db } = createTestApp(bootScripts);
  // Không seed.

  const res = await request(app).get('/api/content/scripts?locale=en');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.deepEqual(res.body.data.scripts, []);
  db.close();
});
