# 07: Item API

**What to build:** API read-only chi tiết mục theo slug + locale: tên + phiên âm (IPA/Pinyin/Romaji theo hệ chữ), bài viết 4 đoạn (Giới thiệu chung · Nguồn gốc/lịch sử · Đặc trưng & ý nghĩa văn hóa · Mẹo khi giới thiệu/trải nghiệm), bộ từ vựng 8–12 từ nhóm theo 4 bậc, subgroup/category, ảnh placeholder `image_url`. Slug không tồn tại → 404 theo envelope đúng chuẩn (US69 cho client xử lý). Locale sai → fallback về `vi`.

**Blocked by:** 03

**Status:** done

- [x] Chi tiết mục đủ 4 đoạn + từ vựng 4 bậc theo locale (US15–16, 57)
- [x] Phiên âm theo đúng hệ chữ từng ngôn ngữ
- [x] Slug sai → 404 envelope; locale sai → fallback `vi` (US69)
- [x] Test API chi tiết: theo lang, theo slug, 404

**Ghi chú khi đóng:** Module `server/src/content/item.js` — `GET /api/content/items/:slug?locale=`:
- **`getItem(db, { slug, locale })`** (pure, test trực tiếp được): tra `items` theo slug → không có thì `throw notFound(...)` (HttpError 404 → envelope `{ ok:false, error:{code:'NOT_FOUND', message} }` qua `fail` của app). Dùng lại `resolveLocale` từ `catalog.js` nên **locale sai fallback mềm về `vi`** và `data.locale` báo locale thực tế; thiếu param → mặc định vi.
- **Payload:** `slug · locale · name · phonetic · category · category_label (theo locale, từ taxonomy — cho breadcrumb §8) · subgroup_key · subgroup_label (vi, nhất quán preview card) · tags · image_url (luôn null — placeholder §5.3)`. Bài viết DB lưu 1 chuỗi ngăn `\n\n` → tách `sections` mảng **4 đoạn** (US56). Từ vựng `ORDER BY tier, sort_order` → nhóm **4 bậc** `{ tier, tier_label, words[] }` với `term/phonetic/explanation` theo locale (US57).
- **Phiên âm hệ chữ (US16):** đúng dữ liệu seed — IPA (vi/en/fr, khung `/…/`) · Pinyin (zh) · Romaji (ja) · romanization (ko); không server-side chuyển đổi (content viết sẵn theo hệ chữ).
- **Boot:** `bootItem(app)` đăng ký cùng nhánh `/api/content`; `index.js` đổi `boot` thành gộp `bootCatalog + bootItem` (test mỗi boot riêng như quy ước `helpers.createTestApp`).
- **Kiểm chứng:** `server/test/item.test.js` — **10 test xanh** (200 theo slug · 4 đoạn · 4 bậc 12 từ + tiêu đề phụ · phiên âm hệ chữ · theo locale · 3 mục × 6 locale đủ 4 đoạn/12 từ · slug sai → 404 khắp trường hợp · locale sai → fallback vi · thiếu param → vi · không seed → 404 không crash). Tổng server **41/41 xanh**. Smoke HTTP live: `/api/content/items/tet?locale=fr` → 200 `Nouvel An lunaire`, 4 đoạn, 12 từ; `/api/content/items/xyz` → 404 NOT_FOUND.
