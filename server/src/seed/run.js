/**
 * CLI seed — chạy `npm run seed` để nạp corpus vào DB dev (server/data/sacviet.db).
 * Idempotent: chạy lại không nhân đôi dữ liệu.
 *
 * Lưu ý: nếu DB dev tạo từ schema cũ (trước khi thêm UNIQUE vocabulary), nên xóa file
 * server/data/sacviet.db để schema tạo lại đúng ràng buộc, rồi chạy seed lại.
 */
import { fileURLToPath } from 'node:url';
import { createStore } from '../store.js';
import { seedAll } from './seed.js';

const DB_PATH = fileURLToPath(new URL('../../data/sacviet.db', import.meta.url));

const db = createStore({ path: DB_PATH });
try {
  seedAll(db);
  console.log(`DB seed: ${DB_PATH}`);
} finally {
  db.close();
}
