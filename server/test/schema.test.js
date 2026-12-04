import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { LOCALES, PARTNER_ROLES } from '../src/seed/schema.js';

const EXPECTED_TABLES = [
  'bookmarks',
  'comments',
  'favorites',
  'item_locales',
  'items',
  'notes',
  'otp_codes',
  'partners',
  'script_variants',
  'scripts',
  'suggestions',
  'upvotes',
  'users',
  'vocabulary',
  'vocabulary_locales',
];

const LOCALE_TABLES = ['item_locales', 'vocabulary_locales', 'script_variants'];

function tableNames(db) {
  return db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map((r) => r.name);
}

function columns(db, table) {
  return db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .map((c) => c.name);
}

function insertItem(db, slug = 'pho') {
  return db
    .prepare(
      'INSERT INTO items (slug, category, subgroup_key, subgroup_label_vi) VALUES (?, ?, ?, ?)'
    )
    .run(slug, 'cuisine', 'traditional_dish', 'Món truyền thống').lastInsertRowid;
}

function insertUser(db) {
  return db
    .prepare('INSERT INTO users (email, display_name) VALUES (?, ?)')
    .run('user@example.vn', 'Người dùng').lastInsertRowid;
}

test('schema tạo đủ 15 bảng theo SPEC', () => {
  const db = createStore({ path: ':memory:' });
  assert.deepEqual(tableNames(db), [...EXPECTED_TABLES].sort());
  db.close();
});

test('foreign_keys bật và bảng locale có cột `locale` (không phải `lang`)', () => {
  const db = createStore({ path: ':memory:' });
  const pragma = db.prepare('PRAGMA foreign_keys').get();
  assert.equal(pragma.foreign_keys, 1);
  for (const t of LOCALE_TABLES) {
    const cols = columns(db, t);
    assert.ok(cols.includes('locale'), `${t} phải có cột locale`);
    assert.ok(!cols.includes('lang'), `${t} không được còn cột lang`);
  }
  db.close();
});

test('đủ 6 mã locale hợp lệ, mỗi bảng locale nhận đủ cả 6 mã', () => {
  assert.deepEqual([...LOCALES].sort(), ['en', 'fr', 'ja', 'ko', 'vi', 'zh']);
  const db = createStore({ path: ':memory:' });
  const itemId = insertItem(db);
  for (const loc of LOCALES) {
    db.prepare('INSERT INTO item_locales (item_id, locale, name) VALUES (?, ?, ?)').run(
      itemId,
      loc,
      'Phở'
    );
  }
  const rows = db.prepare('SELECT locale FROM item_locales WHERE item_id = ?').all(itemId);
  assert.equal(rows.length, 6);
  db.close();
});

test('locale không thuộc 6 mã bị CHECK chặn', () => {
  const db = createStore({ path: ':memory:' });
  const itemId = insertItem(db);
  assert.throws(() =>
    db
      .prepare('INSERT INTO item_locales (item_id, locale, name) VALUES (?, ?, ?)')
      .run(itemId, 'xx', 'X'),
  );
  db.close();
});

test('items.slug unique — nhập trùng bị chặn', () => {
  const db = createStore({ path: ':memory:' });
  insertItem(db, 'pho');
  assert.throws(() => insertItem(db, 'pho'));
  db.close();
});

test('item_locales unique theo (item_id, locale) — nhập trùng locale bị chặn', () => {
  const db = createStore({ path: ':memory:' });
  const itemId = insertItem(db);
  db.prepare('INSERT INTO item_locales (item_id, locale, name) VALUES (?, ?, ?)').run(itemId, 'vi', 'Phở');
  assert.throws(() =>
    db.prepare('INSERT INTO item_locales (item_id, locale, name) VALUES (?, ?, ?)').run(itemId, 'vi', 'Phở lần 2'),
  );
  db.close();
});

test('upvotes unique 1 lượt/user trên 1 suggestion', () => {
  const db = createStore({ path: ':memory:' });
  const userId = insertUser(db);
  const sugId = db
    .prepare(
      "INSERT INTO suggestions (user_id, term, translation, target_lang, status) VALUES (?, ?, ?, ?, 'pending')"
    )
    .run(userId, 'pho', 'pho noodle soup', 'en').lastInsertRowid;
  db.prepare('INSERT INTO upvotes (suggestion_id, user_id) VALUES (?, ?)').run(sugId, userId);
  assert.throws(() => db.prepare('INSERT INTO upvotes (suggestion_id, user_id) VALUES (?, ?)').run(sugId, userId));
  db.close();
});

test('items.category chỉ nhận 3 giá trị (cuisine/culture/architecture)', () => {
  const db = createStore({ path: ':memory:' });
  for (const cat of ['cuisine', 'culture', 'architecture']) {
    db.prepare(
      'INSERT INTO items (slug, category, subgroup_key, subgroup_label_vi) VALUES (?, ?, ?, ?)'
    ).run(`slug-${cat}`, cat, 'k', 'Nhãn');
  }
  assert.throws(() =>
    db
      .prepare('INSERT INTO items (slug, category, subgroup_key, subgroup_label_vi) VALUES (?, ?, ?, ?)')
      .run('bad', 'bogus', 'k', 'Nhãn'),
  );
  db.close();
});

test('suggestions.status chỉ nhận reviewed|pending; mặc định pending', () => {
  const db = createStore({ path: ':memory:' });
  const userId = insertUser(db);
  const id = db
    .prepare('INSERT INTO suggestions (user_id, term, translation, target_lang) VALUES (?, ?, ?, ?)')
    .run(userId, 'pho', 'pho', 'en').lastInsertRowid;
  const row = db.prepare('SELECT status FROM suggestions WHERE id = ?').get(id);
  assert.equal(row.status, 'pending');
  assert.throws(() =>
    db
      .prepare("INSERT INTO suggestions (user_id, term, translation, target_lang, status) VALUES (?, ?, ?, ?, 'weird')")
      .run(userId, 'pho', 'pho', 'en'),
  );
  db.close();
});

test('khóa ngoại: locale trỏ tới item không tồn tại bị chặn (FK)', () => {
  const db = createStore({ path: ':memory:' });
  assert.throws(() =>
    db.prepare('INSERT INTO item_locales (item_id, locale, name) VALUES (?, ?, ?)').run(999, 'vi', 'X'),
  );
  db.close();
});

test('partners.role nhận đủ 5 vai trò spec', () => {
  assert.deepEqual(PARTNER_ROLES, [
    'nguoi-dung-thu',
    'dong-gop-noi-dung',
    'kiem-tra-ban-dich',
    'huong-dan-vien-du-lich',
    'khac',
  ]);
});
