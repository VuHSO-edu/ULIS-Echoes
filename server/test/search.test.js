import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootSearch } from '../src/content/search.js';
import { seedAll } from '../src/seed/seed.js';

function mount(seed = true) {
  const { app, db } = createTestApp(bootSearch);
  if (seed) seedAll(db, { verbose: false });
  return { app, db };
}

test('search: "pho" → Phở (dấu-insensitive, F32/US67) + gợi ý «phở» khi không exact', async () => {
  const { app, db } = mount();
  const res = await request(app).get('/api/content/search?q=pho&locale=vi');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  const d = res.body.data;
  assert.equal(d.locale, 'vi');

  // Khớp gần qua tên mục — "pho" (thiếu dấu) vẫn ra Phở.
  assert.ok(d.results.items.some((i) => i.slug === 'pho'), 'items chứa mục pho');
  assert.ok(d.results.vocabulary.length > 0, 'vocabulary có kết quả');
  assert.ok(d.results.scripts.length > 0, 'scripts có kết quả (các script viện dẫn Phở)');

  // Không khớp CHÍNH XÁC (giữ dấu) → has_exact false + suggestion đúng dấu.
  assert.equal(d.has_exact, false);
  assert.ok(d.suggestion && d.suggestion.term === 'Phở', `suggestion.term = "${d.suggestion?.term}" (kỳ vọng Phở)`);

  // Mỗi kết quả kèm metadata dạng khớp + ngôn ngữ khớp.
  for (const item of d.results.items) {
    assert.equal(typeof item.exact, 'boolean');
    assert.ok(['vi', 'en', 'zh', 'ko', 'ja', 'fr'].includes(item.matched_locale));
    assert.ok(['name', 'article'].includes(item.match_in));
  }
  db.close();
});

test('search: "mien" → Văn Miếu; "tet" → Tết (đ → d, thanh điệu) — dấu-insensitive phổ quát', async () => {
  const { app, db } = mount();
  const mien = await request(app).get('/api/content/search?q=mien&locale=vi');
  assert.ok(mien.body.data.results.items.some((i) => i.slug === 'van-mieu'), '"mien" → Văn Miếu');

  const tet = await request(app).get('/api/content/search?q=tet&locale=vi');
  assert.ok(tet.body.data.results.items.some((i) => i.slug === 'tet'), '"tet" → Tết');
  db.close();
});

test('search: exact-first — "Phở" (đúng dấu) → exact true, suggestion null, exact xếp trước', async () => {
  const { app, db } = mount();
  const res = await request(app).get('/api/content/search?q=Ph%E1%BB%9F&locale=vi'); // q=Phở
  const d = res.body.data;
  assert.equal(d.has_exact, true);
  assert.equal(d.suggestion, null);

  // Mục khớp chính xác tên "Phở" đứng đầu, exact true.
  assert.equal(d.results.items[0].slug, 'pho');
  assert.equal(d.results.items[0].exact, true);
  assert.equal(d.results.items[0].matched_locale, 'vi');

  // Từ vựng khớp chính xác đứng đầu trước các từ chứa "Phở" (Phở bò, Bánh phở…).
  assert.equal(d.results.vocabulary[0].term, 'Phở');
  assert.equal(d.results.vocabulary[0].exact, true);
  db.close();
});

test('search: quét 3 nhóm + excerpt script khớp nội dung "Tết Nguyên Đán"', async () => {
  const { app, db } = mount();
  const res = await request(app).get('/api/content/search?q=T%E1%BA%BFt%20Nguy%C3%AAn%20%C4%90%C3%A1n&locale=vi');
  const d = res.body.data;
  assert.equal(d.has_exact, true); // tet item name exact

  const items = d.results.items.map((i) => i.slug);
  assert.ok(items.includes('tet'), 'items chứa tet');

  for (const s of d.results.scripts) {
    // Script không khớp tiêu đề (tiêu đề là tình huống) → khớp nội dung + excerpt.
    assert.equal(s.match_in, 'body');
    assert.ok(s.excerpt && s.excerpt.includes('Tết'), `${s.slug}: excerpt nhắc Tết ("${s.excerpt}")`);
  }
  db.close();
});

test('search: khớp bài viết mục → match_in=article + excerpt đoạn nhắc từ khóa', async () => {
  const { app, db } = mount();
  // "Vân Cù" chỉ xuất hiện trong bài viết Phở (nguồn gốc), không phải tên.
  const res = await request(app).get('/api/content/search?q=V%C3%A2n%20C%C3%B9&locale=vi');
  const d = res.body.data;
  const pho = d.results.items.find((i) => i.slug === 'pho');
  assert.ok(pho, 'pho khớp qua bài viết');
  assert.equal(pho.match_in, 'article');
  assert.ok(pho.excerpt && pho.excerpt.includes('Vân Cù'), 'excerpt chứa từ khóa');
  db.close();
});

test('search: đa ngôn ngữ — vẫn trả kết quả ngôn ngữ khác kèm matched_locale (chip US62)', async () => {
  const { app, db } = mount();

  // Đang xem vi, gõ từ NHẬT "スープ" (thuật ngữ Nước dùng của Phở) → kết quả chip ja.
  const res = await request(app).get(`/api/content/search?q=${encodeURIComponent('スープ')}&locale=vi`);
  const d = res.body.data;
  const vocab = d.results.vocabulary.find((v) => v.item_slug === 'pho');
  assert.ok(vocab, 'tìm thấy thuật ngữ Phở từ chữ Nhật');
  assert.equal(vocab.matched_locale, 'ja');
  assert.equal(vocab.exact, true);
  // Song ngữ: term theo locale đang xem (vi) + term_matched ở ngôn ngữ khớp (ja).
  assert.equal(vocab.term, 'Nước dùng');
  assert.equal(vocab.term_matched, 'スープ');
  assert.equal(vocab.exact, true);

  // Gõ từ tiếng Anh "Rice noodle" khi đang xem vi → chip en + song ngữ.
  const en = await request(app).get('/api/content/search?q=rice%20noodle&locale=vi');
  const ev = en.body.data.results.vocabulary.find((v) => v.item_slug === 'pho');
  assert.ok(ev, 'khớp "Rice noodle"');
  assert.equal(ev.matched_locale, 'en');
  assert.equal(ev.exact, true);
  assert.equal(ev.term, 'Bánh phở');
  assert.equal(ev.term_matched, 'Rice noodle');
  db.close();
});

test('search: không khớp → 3 nhóm rỗng, not crash; has_exact false', async () => {
  const { app, db } = mount();
  const res = await request(app).get('/api/content/search?q=zzzznothing&locale=en');
  assert.equal(res.status, 200);
  const d = res.body.data;
  assert.deepEqual(d.results, { items: [], vocabulary: [], scripts: [] });
  assert.equal(d.has_exact, false);
  assert.equal(d.suggestion, null);
  db.close();
});

test('search: xử lý mềm — thiếu q rỗng sạch; locale lạ → fallback vi; limit sai → clamp', async () => {
  const { app, db } = mount();

  const noQuery = await request(app).get('/api/content/search?locale=vi');
  assert.equal(noQuery.status, 200);
  assert.deepEqual(noQuery.body.data.results, { items: [], vocabulary: [], scripts: [] });
  assert.equal(noQuery.body.data.suggestion, null);

  const badLocale = await request(app).get('/api/content/search?q=pho&locale=xx');
  assert.equal(badLocale.body.data.locale, 'vi', 'locale lạ → fallback vi');
  assert.ok(badLocale.body.data.results.items.some((i) => i.slug === 'pho'));

  const badLimit = await request(app).get('/api/content/search?q=pho&limit=abc');
  assert.equal(badLimit.status, 200, 'limit không phải số → mềm (mặc định), không crash');

  const zeroLimit = await request(app).get('/api/content/search?q=Ph%E1%BB%9F&limit=0');
  assert.equal(zeroLimit.status, 200, 'limit 0 → clamp lên 1, không crash');
  assert.equal(zeroLimit.body.data.results.items.length, 1, 'limit clamp ≥1');
  db.close();
});

test('search: không seed (DB rỗng) → 3 nhóm rỗng, không crash', async () => {
  const { app, db } = mount(false);
  const res = await request(app).get('/api/content/search?q=pho&locale=en');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data.results, { items: [], vocabulary: [], scripts: [] });
  db.close();
});
