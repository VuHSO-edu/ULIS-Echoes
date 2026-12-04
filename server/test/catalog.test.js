import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { bootCatalog } from '../src/content/catalog.js';
import { seedAll } from '../src/seed/seed.js';

test('catalog: 3 danh mục đủ nhóm con theo dải phân loại spec (mặc định vi)', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/catalog');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.locale, 'vi');

  const cats = res.body.data.categories;
  assert.deepEqual(cats.map((c) => c.key), ['cuisine', 'culture', 'architecture']);

  // Ẩm thực: 2 nhóm · Văn hóa: 3 nhóm · Kiến trúc: 2 nhóm (design §7.4)
  assert.deepEqual(cats[0].subgroups.map((s) => s.key), ['street_food', 'traditional_dish']);
  assert.deepEqual(cats[1].subgroups.map((s) => s.key), [
    'customs',
    'traditional_festival',
    'traditional_costume',
  ]);
  assert.deepEqual(cats[2].subgroups.map((s) => s.key), ['traditional_building', 'historical_site']);
  db.close();
});

test('catalog: item preview chỉ ở nhóm có dữ liệu, nhóm trống đánh dấu rõ (US10)', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/catalog');
  const cats = res.body.data.categories;

  const group = (cat, sub) =>
    cats.find((c) => c.key === cat).subgroups.find((s) => s.key === sub);

  // Cuisine: street_food trống, traditional_dish có pho
  assert.equal(group('cuisine', 'street_food').empty, true);
  assert.deepEqual(group('cuisine', 'street_food').items, []);

  const pho = group('cuisine', 'traditional_dish');
  assert.equal(pho.empty, false);
  assert.equal(pho.items.length, 1);
  assert.equal(pho.items[0].slug, 'pho');
  assert.equal(pho.items[0].name, 'Phở');
  assert.equal(typeof pho.items[0].tags, 'string');
  assert.ok(pho.items[0].tags.length > 0);
  assert.ok('image_url' in pho.items[0], 'preview phải có trường image_url (nullable placeholder)');
  assert.equal(pho.items[0].subgroup_label, 'Món truyền thống');

  // Culture: customs + traditional_costume trống; traditional_festival có tet
  assert.equal(group('culture', 'customs').empty, true);
  assert.equal(group('culture', 'traditional_costume').empty, true);
  assert.equal(group('culture', 'traditional_festival').items[0].slug, 'tet');

  // Architecture: traditional_building trống; historical_site có van-mieu
  assert.equal(group('architecture', 'traditional_building').empty, true);
  assert.equal(group('architecture', 'historical_site').items[0].slug, 'van-mieu');
  db.close();
});

test('catalog: nhãn theo locale (en) — danh mục, nhóm con, tên item đều dịch', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/catalog?locale=en');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.locale, 'en');

  const cats = res.body.data.categories;
  assert.equal(cats[0].label, 'Cuisine');
  assert.equal(cats[1].label, 'Culture');
  assert.equal(cats[2].label, 'Architecture');

  const culture = cats[1].subgroups;
  assert.equal(culture.find((s) => s.key === 'traditional_festival').label, 'Festivals');

  const vanMieu = cats[2].subgroups.find((s) => s.key === 'historical_site').items[0];
  assert.equal(vanMieu.name, 'Temple of Literature – Imperial Academy');
  db.close();
});

test('catalog: locale non-vi thay tên item theo ngôn ngữ (zh → 河粉)', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/catalog?locale=zh');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.locale, 'zh');

  const pho = res.body.data.categories[0].subgroups.find((s) => s.key === 'traditional_dish').items[0];
  assert.equal(pho.name, '河粉');
  db.close();
});

test('catalog: locale sai → fallback mềm về vi (không crash, vẫn envelope hợp lệ)', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  for (const bad of ['xx', 'vi-VN', 'zh-Hant', 'ENGLISH']) {
    const res = await request(app).get(`/api/content/catalog?locale=${encodeURIComponent(bad)}`);
    assert.equal(res.status, 200, `locale ${bad} phải không crash`);
    assert.equal(res.body.ok, true, `locale ${bad} → vẫn ok:true`);
    assert.equal(res.body.data.locale, 'vi', `locale ${bad} → fallback vi`);
    assert.equal(res.body.data.categories.length, 3);
  }
  db.close();
});

test('catalog: khoảng trắng quanh locale được trim (vẫn là mã hợp lệ)', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/catalog?locale=%20%20en%20');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.locale, 'en');
  db.close();
});

test('catalog: thiếu tham số locale → mặc định vi (mềm) và nhãn danh mục đúng', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/catalog?locale=');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.locale, 'vi');
  assert.deepEqual(res.body.data.categories.map((c) => c.label), ['Ẩm thực', 'Văn hóa', 'Kiến trúc']);
  db.close();
});

test('catalog: route con chưa khai báo vẫn theo envelope lỗi chuẩn (404)', async () => {
  const { app, db } = createTestApp(bootCatalog);
  seedAll(db, { verbose: false });

  const res = await request(app).get('/api/content/chua-co');
  assert.equal(res.status, 404);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  db.close();
});

test('catalog: không seed → nhóm đều empty, không crash (client biết hiện "Sắp cập nhật")', async () => {
  const { app, db } = createTestApp(bootCatalog);
  // Không seed: DB rỗng.

  const res = await request(app).get('/api/content/catalog');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  const allEmpty = res.body.data.categories.every((c) => c.subgroups.every((s) => s.empty === true));
  assert.equal(allEmpty, true);
  db.close();
});
