/**
 * Schema SQLite — Sắc Việt (node:sqlite DatabaseSync)
 * Mọi bảng đều khởi tạo trong hàm runSchema(db).
 *
 * Quy ước:
 * - 6 mã locale theo SPEC: vi · en · zh · ko · ja · fr (CHECK ở mỗi bảng theo locale).
 * - Bảng "partition theo locale" dùng cột `locale`: item_locales, vocabulary_locales, script_variants.
 * - Ràng buộc unique được dùng làm cơ chế "idempotent" cho seed và toggle (upvote/favorite/bookmark).
 */
export function runSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT NOT NULL UNIQUE,
      display_name  TEXT NOT NULL,
      is_demo       INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT NOT NULL,
      code_hash     TEXT NOT NULL,
      attempts      INTEGER NOT NULL DEFAULT 0,
      expires_at    INTEGER NOT NULL,
      resend_at     INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Mục văn hóa – ẩm thực
    CREATE TABLE IF NOT EXISTS items (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      slug          TEXT NOT NULL UNIQUE,
      category      TEXT NOT NULL CHECK (category IN ('cuisine', 'culture', 'architecture')),
      subgroup_key  TEXT NOT NULL,            -- vi-du: traditional_dish
      subgroup_label_vi TEXT NOT NULL,        -- "Món truyền thống"
      tags          TEXT NOT NULL DEFAULT '', -- tag chủ đề (dấu '·' phân cách, tiếng Việt từ content-drafts)
      image_url     TEXT DEFAULT NULL,
      sort_order    INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS item_locales (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id       INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      locale        TEXT NOT NULL CHECK (locale IN ('vi','en','zh','ko','ja','fr')),
      name          TEXT NOT NULL,
      phonetic      TEXT NOT NULL DEFAULT '',
      article       TEXT NOT NULL DEFAULT '',
      UNIQUE(item_id, locale)
    );

    -- Từ vựng (thuộc mục; tier = 1..4; sort_order đánh số 1..n trong từng tier)
    CREATE TABLE IF NOT EXISTS vocabulary (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id       INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      tier          INTEGER NOT NULL CHECK (tier BETWEEN 1 AND 4),
      tier_label_vi TEXT NOT NULL,
      sort_order    INTEGER NOT NULL DEFAULT 0,
      UNIQUE(item_id, tier, sort_order)  -- cơ chế idempotent cho seed
    );

    CREATE TABLE IF NOT EXISTS vocabulary_locales (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      vocabulary_id INTEGER NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
      locale        TEXT NOT NULL CHECK (locale IN ('vi','en','zh','ko','ja','fr')),
      term          TEXT NOT NULL,
      phonetic      TEXT NOT NULL DEFAULT '',
      explanation   TEXT NOT NULL DEFAULT '',
      UNIQUE(vocabulary_id, locale)
    );

    -- Kịch bản thuyết minh (3 tổng theo tình huống)
    CREATE TABLE IF NOT EXISTS scripts (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      slug          TEXT NOT NULL UNIQUE,      -- tour_guide | dining_table | cultural_exchange
      scenario      TEXT NOT NULL,             -- key phân biệt tình huống
      scenario_label_vi TEXT NOT NULL,
      vi_title      TEXT NOT NULL,
      sort_order    INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS script_variants (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      script_id     INTEGER NOT NULL REFERENCES scripts(id) ON DELETE CASCADE,
      locale        TEXT NOT NULL CHECK (locale IN ('vi','en','zh','ko','ja','fr')),
      title         TEXT NOT NULL DEFAULT '',
      body          TEXT NOT NULL,
      UNIQUE(script_id, locale)
    );

    -- Cộng đồng
    CREATE TABLE IF NOT EXISTS suggestions (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      term          TEXT NOT NULL,
      translation   TEXT NOT NULL,
      target_lang   TEXT NOT NULL,
      context       TEXT NOT NULL DEFAULT '',
      status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('reviewed', 'pending')),
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS comments (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      suggestion_id INTEGER NOT NULL REFERENCES suggestions(id) ON DELETE CASCADE,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message       TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS upvotes (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      suggestion_id INTEGER NOT NULL REFERENCES suggestions(id) ON DELETE CASCADE,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(suggestion_id, user_id)
    );

    -- Thư viện cá nhân (gated)
    CREATE TABLE IF NOT EXISTS favorites (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vocabulary_id INTEGER NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, vocabulary_id)
    );

    CREATE TABLE IF NOT EXISTS notes (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vocabulary_id INTEGER NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
      note          TEXT NOT NULL,
      updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, vocabulary_id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      script_id     INTEGER NOT NULL REFERENCES scripts(id) ON DELETE CASCADE,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, script_id)
    );

    -- Form "Đồng hành cùng dự án"
    CREATE TABLE IF NOT EXISTS partners (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name     TEXT NOT NULL,
      email         TEXT NOT NULL,
      role          TEXT NOT NULL CHECK (role IN ('nguoi-dung-thu','dong-gop-noi-dung','kiem-tra-ban-dich','huong-dan-vien-du-lich','khac')),
      message       TEXT NOT NULL DEFAULT '',
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

/** Danh sách 6 mã locale hợp lệ của nền tảng (SPEC vi · en · zh · ko · ja · fr). */
const LOCALE_CODES = ['vi', 'en', 'zh', 'ko', 'ja', 'fr'];
export const LOCALES = Object.freeze([...LOCALE_CODES]);

/** Dữ liệu tĩnh — role cho form partners (đúng 5 giá trị spec). */
export const PARTNER_ROLES = [
  'nguoi-dung-thu',
  'dong-gop-noi-dung',
  'kiem-tra-ban-dich',
  'huong-dan-vien-du-lich',
  'khac',
];
