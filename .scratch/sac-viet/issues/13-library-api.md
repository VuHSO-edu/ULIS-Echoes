# 13: Library API

**What to build:** API gated (yêu cầu đăng nhập, 401 khi guest) cho 3 loại dữ liệu cá nhân: `favorites` (lưu từ vựng), `notes` (ghi chú riêng trên từ vựng), `bookmarks` (kịch bản đã lưu). Thêm/xóa favorite (toggle), tạo/sửa/xóa ghi chú, toggle bookmark; tất cả theo user (không xem được của người khác). Quản lý danh sách 1-by-1 (không batch-select — đang chờ design chốt).

**Blocked by:** 11, 03

**Status:** done

- [x] Thêm/xóa favorite từ vựng; trả về danh sách favorites của user (US20, 24)
- [x] Tạo/sửa/xóa ghi chú trên từ vựng (≤1000 ký tự); trả về danh sách notes (US21, 24)
- [x] Toggle bookmark kịch bản; trả về danh sách bookmarks (US29, 53)
- [x] 401 khi chưa xác thực (US22)
- [x] Dữ liệu cô lập theo user
- [x] Test API cho cả 3 loại + 401

**Ghi chú khi đóng:** Module `server/src/library/library.js` — base `/api/library`, toàn bộ qua `requireAuth` (guest → `401 UNAUTHORIZED` chuẩn để client mở popup login):
- **Favorites (từ vựng):** `GET /api/library/favorites?locale=` · `POST /api/library/favorites/:vocabId` · `DELETE /api/library/favorites/:vocabId`. POST idempotent nhờ `UNIQUE(user_id, vocabulary_id)` (INSERT OR IGNORE) và trả kèm `favorite` đã lưu (join đủ từ + item) để client cập nhật UI ngay sau gating retention (US70).
- **Notes (ghi chú ≤1000 ký tự):** `GET /api/library/notes?locale=` · `PUT /api/library/notes/:vocabId {note}` (upsert — tạo HOẶC sửa theo unique, không nhân đôi; trống → 400 "Ghi chú không được để trống", >1000 → 400 "Ghi chú tối đa 1000 ký tự") · `DELETE /api/library/notes/:vocabId` (idempotent). `updated_at` cập nhật khi sửa.
- **Bookmarks (kịch bản):** `GET /api/library/bookmarks?locale=` · `POST /api/library/bookmarks/:scriptId` · `DELETE /api/library/bookmarks/:scriptId` — idempotent như favorites; script/vocab không tồn tại → `404 NOT_FOUND` kèm `detail`.
- **Locale mềm** như catalog/item: `resolveLocale` (sai/triều thiếu → `vi`), response `data.locale` báo locale thực tế; payload các list JOIN đủ dữ liệu cho `/my-library` (design §10): favorites = từ + IPA + tên item + `termVi` (mặt trước flipcard) · notes = note + item nguồn · bookmarks = script + tình huống + title/body theo locale (COALESCE về vi nếu thiếu). Thứ tự mới nhất trước (`created_at DESC`).
- **Cô lập user:** mọi SELECT/DELETE/UPDATE đều khóa `WHERE user_id = ?` lấy từ `req.user.id` — user B không xem được và không thao tác được dữ liệu của A (test riêng).
- **Boot:** `bootLibrary(app)` đăng ký sau `bootAuth` trong `index.js` (`bootAuth → bootCatalog → bootItem → bootLibrary`).
- **Kiểm chứng:** `server/test/library.test.js` — **8 test xanh** (401 khắp 9 endpoint gating · favorites thêm/list/idempotent/xóa + join item · 404 vocab ảo + 400 id lỗi · notes tạo/sửa/không nhân đôi/xóa + validation biên 1000 · bookmarks thêm/list/xóa + script ảo 404 · cô lập 2 user · locale en/zh + fallback vi). Tổng server **63/63 xanh**. Smoke HTTP live: guest `GET /api/library/favorites` → 401; login-demo → POST favorite/1 → 200 kèm `favorite` join đầy đủ → list → 200.
