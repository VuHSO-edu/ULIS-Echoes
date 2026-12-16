/**
 * Core seed — nạp dữ liệu từ server/src/seed/data/ vào store.
 *
 * Idempotent (chạy lại không nhân đôi):
 * - Các bảng có unique constraint → INSERT OR IGNORE (items.slug, item_locales.(item_id,locale),
 *   vocabulary.(item_id,tier,sort_order), vocabulary_locales.(vocabulary_id,locale),
 *   scripts.slug, script_variants.(script_id,locale), users.email, upvotes.(suggestion_id,user_id)).
 * - suggestions / comments không có unique theo thiết kế → tự kiểm tra tồn tại trước khi insert
 *   (suggestions theo (user_id,term,target_lang); comments theo (suggestion_id,user_id,message)).
 */
import { LOCALES } from './schema.js';
import { phoItem, phoArticleLocales, phoVocab } from './data/pho.js';
import { tetItem, tetArticleLocales, tetVocab } from './data/tet.js';
import { vanMieuItem, vanMieuArticleLocales, vanMieuVocab } from './data/van-mieu.js';
import { scripts } from './data/scripts.js';
import { communityUsers, communitySuggestions } from './data/community.js';

const ITEMS = [
  { item: phoItem, articleLocales: phoArticleLocales, vocab: phoVocab },
  { item: tetItem, articleLocales: tetArticleLocales, vocab: tetVocab },
  { item: vanMieuItem, articleLocales: vanMieuArticleLocales, vocab: vanMieuVocab },
];

function run(db, sql, ...params) {
  return db.prepare(sql).run(...params);
}

function get(db, sql, ...params) {
  return db.prepare(sql).get(...params);
}

const countOf = (db, table) => get(db, `SELECT COUNT(*) AS n FROM ${table}`).n;

function seedItems(db) {
  for (const { item, articleLocales, vocab } of ITEMS) {
    // Vi nằm trong item.locales; en/zh/ko/ja/fr ở articleLocales → merge.
    const locales = { ...item.locales, ...articleLocales };
    const missing = LOCALES.filter((l) => !(l in locales));
    if (missing.length > 0) {
      throw new Error(`Item "${item.slug}" thiếu locale: ${missing.join(', ')}`);
    }

    run(
      db,
      'INSERT OR IGNORE INTO items (slug, category, subgroup_key, subgroup_label_vi, tags, image_url, sort_order) VALUES (?,?,?,?,?,?,?)',
      item.slug,
      item.category,
      item.subgroup_key,
      item.subgroup_label_vi,
      item.tags,
      item.image_url,
      item.sort_order,
    );
    // Đảm bảo item cũ đã seed trước đó (ví dụ van-mieu từng ở architecture) được đồng bộ category mới.
    run(db, 'UPDATE items SET category = ? WHERE slug = ? AND category != ?', item.category, item.slug, item.category);
    const itemId = get(db, 'SELECT id FROM items WHERE slug = ?', item.slug).id;

    for (const locale of LOCALES) {
      const l = locales[locale];
      run(
        db,
        'INSERT OR IGNORE INTO item_locales (item_id, locale, name, phonetic, article) VALUES (?,?,?,?,?)',
        itemId,
        locale,
        l.name,
        l.phonetic,
        l.article,
      );
    }

    // Từ vựng: sort_order đánh 1..n trong từng tier (unique(item_id, tier, sort_order)).
    for (const tier of [1, 2, 3, 4]) {
      const entries = vocab.filter((e) => e.tier === tier);
      entries.forEach((entry, idx) => {
        run(
          db,
          'INSERT OR IGNORE INTO vocabulary (item_id, tier, tier_label_vi, sort_order) VALUES (?,?,?,?)',
          itemId,
          tier,
          entry.tier_label_vi,
          idx + 1,
        );
        const vocabId = get(
          db,
          'SELECT id FROM vocabulary WHERE item_id=? AND tier=? AND sort_order=?',
          itemId,
          tier,
          idx + 1,
        ).id;
        for (const locale of LOCALES) {
          const v = entry.locales[locale];
          run(
            db,
            'INSERT OR IGNORE INTO vocabulary_locales (vocabulary_id, locale, term, phonetic, explanation) VALUES (?,?,?,?,?)',
            vocabId,
            locale,
            v.term,
            v.phonetic,
            v.explanation,
          );
        }
      });
    }
  }
}

function seedScripts(db) {
  for (const s of scripts) {
    run(
      db,
      'INSERT OR IGNORE INTO scripts (slug, scenario, scenario_label_vi, vi_title, sort_order) VALUES (?,?,?,?,?)',
      s.slug,
      s.scenario,
      s.scenario_label_vi,
      s.vi_title,
      s.sort_order,
    );
    const scriptId = get(db, 'SELECT id FROM scripts WHERE slug = ?', s.slug).id;
    for (const locale of LOCALES) {
      const v = s.locales[locale];
      run(
        db,
        'INSERT OR IGNORE INTO script_variants (script_id, locale, title, body) VALUES (?,?,?,?)',
        scriptId,
        locale,
        v.title,
        v.body,
      );
    }
  }
}

function seedCommunity(db) {
  for (const u of Object.values(communityUsers)) {
    run(db, 'INSERT OR IGNORE INTO users (email, display_name, is_demo) VALUES (?,?,?)',
      u.email, u.display_name, u.is_demo);
  }
  const userIdByEmail = (email) => get(db, 'SELECT id FROM users WHERE email = ?', email).id;

  // Voter placeholder "Khách N" — đếm toàn cục để email ổn định khi chạy lại (idempotent).
  let voterCounter = 0;

  for (const s of communitySuggestions) {
    const authorId = userIdByEmail(communityUsers[s.author].email);

    let suggestionId = get(
      db,
      'SELECT id FROM suggestions WHERE user_id=? AND term=? AND target_lang=?',
      authorId,
      s.term,
      s.target_lang,
    )?.id;
    if (suggestionId == null) {
      suggestionId = Number(
        run(
          db,
          'INSERT INTO suggestions (user_id, term, translation, target_lang, context, status) VALUES (?,?,?,?,?,?)',
          authorId,
          s.term,
          s.translation,
          s.target_lang,
          s.context,
          s.status,
        ).lastInsertRowid,
      );
    }

    for (const c of s.comments) {
      const commenterId = userIdByEmail(communityUsers[c.user].email);
      const exists = get(
        db,
        'SELECT 1 FROM comments WHERE suggestion_id=? AND user_id=? AND message=?',
        suggestionId,
        commenterId,
        c.message,
      );
      if (!exists) {
        run(db, 'INSERT INTO comments (suggestion_id, user_id, message) VALUES (?,?,?)',
          suggestionId, commenterId, c.message);
      }
    }

    for (let i = 0; i < s.upvotes; i += 1) {
      voterCounter += 1;
      const email = `khach.${voterCounter}@sacviet.vn`;
      run(db, 'INSERT OR IGNORE INTO users (email, display_name, is_demo) VALUES (?,?,?)',
        email, `Khách ${voterCounter}`, 1);
      const voterId = userIdByEmail(email);
      run(db, 'INSERT OR IGNORE INTO upvotes (suggestion_id, user_id) VALUES (?,?)',
        suggestionId, voterId);
    }
  }
}

/** Nạp toàn bộ seed vào db; trả về bảng thống kê số bản ghi sau seed. */
export function seedAll(db, { verbose = true } = {}) {
  db.exec('BEGIN');
  try {
    seedItems(db);
    seedScripts(db);
    seedCommunity(db);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const summary = {
    items: countOf(db, 'items'),
    item_locales: countOf(db, 'item_locales'),
    vocabulary: countOf(db, 'vocabulary'),
    vocabulary_locales: countOf(db, 'vocabulary_locales'),
    scripts: countOf(db, 'scripts'),
    script_variants: countOf(db, 'script_variants'),
    users: countOf(db, 'users'),
    suggestions: countOf(db, 'suggestions'),
    comments: countOf(db, 'comments'),
    upvotes: countOf(db, 'upvotes'),
  };

  if (verbose) {
    console.log('Seed xong (idempotent — chạy lại không nhân đôi):');
    console.table(summary);
  }
  return summary;
}
