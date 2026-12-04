import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { seedAll } from '../src/seed/seed.js';

test('seed: 3 mục × 6 locale + từ vựng + script + community đủ dữ liệu', () => {
  const db = createStore({ path: ':memory:' });
  const s = seedAll(db, { verbose: false });

  assert.equal(s.items, 3);                 // pho · tet · van-mieu
  assert.equal(s.item_locales, 3 * 6);      // 18 bài viết
  assert.equal(s.vocabulary, 12 * 3);       // 36 từ (12 từ × 3 mục)
  assert.equal(s.vocabulary_locales, 12 * 3 * 6); // 216
  assert.equal(s.scripts, 3);               // tour_guide · dining_table · cultural_exchange
  assert.equal(s.script_variants, 3 * 6);   // 18 biến thể
  assert.equal(s.suggestions, 4);           // 3 reviewed + 1 pending
  assert.equal(s.upvotes, 12 + 9 + 7 + 2);  // 30 lượt theo draft
  assert.ok(s.comments >= 5);               // 2+1+1+1 bình luận mẫu
  db.close();
});

test('seed: mỗi item đủ 6 locale; mỗi từ vựng đủ 6 ngôn ngữ', () => {
  const db = createStore({ path: ':memory:' });
  seedAll(db, { verbose: false });

  const perItem = db.prepare('SELECT item_id, COUNT(*) n FROM item_locales GROUP BY item_id').all();
  assert.equal(perItem.length, 3);
  assert.ok(perItem.every((r) => r.n === 6));

  const perVocab = db
    .prepare('SELECT vocabulary_id, COUNT(*) n FROM vocabulary_locales GROUP BY vocabulary_id')
    .all();
  assert.equal(perVocab.length, 36);
  assert.ok(perVocab.every((r) => r.n === 6));
  db.close();
});

test('seed idempotent: chạy 2 lần — số bản ghi không tăng (không nhân đôi)', () => {
  const db = createStore({ path: ':memory:' });
  const s1 = seedAll(db, { verbose: false });
  const s2 = seedAll(db, { verbose: false });
  assert.deepEqual(s2, s1);
  db.close();
});

test('seed: bài 4 để pending để demo trạng thái "Đang chờ rà soát"; 3 bài reviewed', () => {
  const db = createStore({ path: ':memory:' });
  seedAll(db, { verbose: false });

  const pending = db.prepare('SELECT status FROM suggestions WHERE term = ?').get('Mâm ngũ quả');
  assert.equal(pending.status, 'pending');

  const reviewed = db.prepare('SELECT COUNT(*) n FROM suggestions WHERE status = ?').get('reviewed');
  assert.equal(reviewed.n, 3);
  db.close();
});

test('seed: bài 1 có đúng 12 upvote và 2 bình luận mẫu theo draft', () => {
  const db = createStore({ path: ':memory:' });
  seedAll(db, { verbose: false });

  const sug = db.prepare('SELECT id FROM suggestions WHERE term = ?').get('Nước béo');
  const up = db.prepare('SELECT COUNT(*) n FROM upvotes WHERE suggestion_id = ?').get(sug.id);
  assert.equal(up.n, 12);

  const cm = db.prepare('SELECT COUNT(*) n FROM comments WHERE suggestion_id = ?').get(sug.id);
  assert.equal(cm.n, 2);
  db.close();
});

test('seed: có 1 demo user (is_demo=1) và ít nhất 2 crafted script có đủ 6 biến thể', () => {
  const db = createStore({ path: ':memory:' });
  seedAll(db, { verbose: false });

  const demo = db.prepare('SELECT is_demo FROM users WHERE email = ?').get('demo@sacviet.vn');
  assert.equal(demo.is_demo, 1);

  const variants = db
    .prepare('SELECT script_id, COUNT(*) n FROM script_variants GROUP BY script_id')
    .all();
  assert.equal(variants.length, 3);
  assert.ok(variants.every((r) => r.n === 6));
  db.close();
});
