import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { runSchema } from './seed/schema.js';

/**
 * Mở SQLite + chạy toàn bộ schema.
 * - path = ':memory:'  → DB tạm trong RAM (dùng cho test, supertest).
 * - path = đường dẫn file → DB thật cho dev/prod (tự tạo thư mục chứa file nếu chưa có).
 */
export function createStore({ path = ':memory:' } = {}) {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  runSchema(db);
  return db;
}
