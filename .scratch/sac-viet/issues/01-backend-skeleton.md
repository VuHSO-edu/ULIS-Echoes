# 01: Backend skeleton

**What to build:** Khung backend Express chạy được: khởi động không lỗi, phục vụ JSON REST API theo envelope nhất quán, đường health trả 200, và cơ chế lỗi chung nhất quán (400/401/404 dùng cùng format) để tầng client bật popup login khi gặp 401. Cấu hình qua biến môi trường (`.env`) và có hạ tầng test supertest + SQLite in-memory sẵn sàng. Kế thừa code `server/` hiện có (đã có config/schema/pho) — không dựng lại từ đầu, chỉ hoàn thiện cho đủ chạy + test.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] `npm run dev`/`start` khởi động backend không lỗi
- [x] `GET /api/health` trả 200
- [x] Mọi response dùng chung format envelope (data / error)
- [x] Lỗi 401 trả theo envelope đúng chuẩn để client nhận biết cần login
- [x] Có fixture test supertest + SQLite in-memory, ít nhất 1 test health xanh
- [x] `.env.example` liệt kê đủ biến (port, SMTP, JWT secret)

**Ghi chú khi đóng:** `npm test` 5/5 xanh (health, 404, 401, HttpError-404, 500 không lộ message). Cấu trúc: `src/app.js` (factory `createApp({db, config, boot})` — test inject SQLite `:memory:`, ticket sau đăng ký route qua `boot`), `src/lib/errors.js` (HttpError + unauthorized/notFound/badRequest), `src/lib/envelope.js` (ok/fail), `src/store.js` (mở DB + schema, tự tạo thư mục `data/`), `src/middleware/requireAuth.js` (contract 401 cho gating), `test/helpers.js` (fixture), `test/health.test.js`. Thêm `config.database.path` (mặc định `data/sacviet.db`) + `DATABASE_PATH` vào `.env.example`. Script test sửa thành `node --test "test/*.test.js"` (default discovery chạy nhầm cả fixture).
