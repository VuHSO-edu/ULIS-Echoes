# 02: Schema 15 bảng

**What to build:** Hoàn thiện schema đầy đủ cho toàn hệ thống: users (kèm cờ demo), otp, items (category + subgroup + slug), item_locales (tên/phiên âm/bài viết/tabs theo 6 ngôn ngữ), vocabulary + vocabulary_locales (8–12 từ/mục, phiên âm theo hệ chữ), scripts + script_variants (3 tình huống × 6 ngôn ngữ), suggestions (trạng thái reviewed/pending), comments, upvotes (unique 1 lượt/user), favorites, notes, bookmarks, partners. Ràng buộc khóa ngoại và unique đúng để luồng gating/auth/community không bị lỗi dữ liệu.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] Đủ 15 bảng theo danh sách, đúng tên cột/khóa quan trọng theo SPEC
- [x] `upvotes` ràng buộc unique (user + suggestion)
- [x] `items.slug` unique
- [x] Bảng partition-theo-locale đều có cột `locale` đúng 6 mã (vi/en/zh/ko/ja/fr)
- [x] Có test schema: tạo được mọi bảng, hết ràng buộc cơ bản

**Ghi chú khi đóng:** `server/src/seed/schema.js` đã có sẵn đủ 15 bảng — hoàn thiện thêm: đổi cột `lang` → `locale` (item_locales/vocabulary_locales/script_variants) đúng tên ticket; thêm CHECK `locale IN (6 mã)` ×3 bảng, `items.category IN (cuisine/culture/architecture)`, `suggestions.status IN (reviewed/pending)` (mặc định pending), `partners.role` 5 giá trị; xuất `LOCALES` (6 mã bất biến) + `PARTNER_ROLES`. Test mới `test/schema.test.js` (11 case: đủ 15 bảng, FK on + có cột locale không còn lang, nhận đủ 6 mã, CHECK chặn locale/category/status sai, unique slug + (item,locale) + upvote, FK chặn item ảo). Toàn bộ `npm test` 16/16 xanh. Đã xóa DB file dev cũ (schema đổi không tự alter) — server boot lại tạo DB mới đúng schema.
