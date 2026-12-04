# 03: Seed corpus 3 mục

**What to build:** Seed dữ liệu đầy đủ cho 3 mục MVP — Phở (Món truyền thống), Tết Nguyên Đán (Lễ hội truyền thống), Văn Miếu – Quốc Tử Giám (Di tích lịch sử) — mỗi mục đủ **6 ngôn ngữ**: bài viết 4 đoạn cố định 250–400 từ, bộ từ vựng 8–12 từ chia 4 bậc (Tên gọi & biến thể · Nguyên liệu/thành phần · Động từ/đặc tính chế biến · Thuật ngữ văn hóa – kiến trúc), mỗi từ kèm phiên âm theo hệ chữ (IPA cho vi/en/fr, Pinyin cho zh, Romaji cho ja, romanization cho ko). Thêm 3 script 150–250 từ (mỗi tình huống 1 "script tổng": dẫn tour · bàn ăn · giao lưu văn hóa quốc tế), 1 demo user, vài suggestion có huy hiệu reviewed và vài comment mẫu. Bám seed thật từ `docs/content-drafts/` (3 mục + script + testimonial/faq/community-seed), không tự bịa thuật ngữ ngoài seed. Seed idempotent: chạy nhiều lần không trùng dữ liệu.

**Blocked by:** 02

**Status:** ready-for-agent

- [x] Mỗi mục MVP đủ 6 ngôn ngữ với bài viết 4 đoạn + 8–12 từ vựng + phiên âm (US55, 56, 57)
- [x] Từ vựng chia đúng 4 bậc kèm tiêu đề phụ
- [x] 3 script "tổng theo tình huống" (không nhân theo món) (US59, 61)
- [x] Demo user đăng nhập được ở dev; suggestion reviewed/pending + comment mẫu hiển thị được
- [x] Content đồng nhất với `docs/content-drafts/` (không tự bịa)
- [x] Seed chạy lại không nhân đôi dữ liệu

**Ghi chú khi đóng:** Seed corpus đi qua `server/src/seed/`:
- **Dữ liệu** (`data/*.js`, bám nguyên `docs/content-drafts/`): `pho.js` (sẵn có — thêm cột `tags` cho preview US19), `tet.js` + `van-mieu.js` (mới, theo đúng mẫu phoItem/phoArticleLocales/phoVocab), `scripts.js` (3 script tổng theo tình huống: tour_guide · dining_table · cultural_exchange — copy nguyên văn VI + 5 bản dịch từ `scripts/*.md`), `community.js` (4 suggestion từ `community-seed.md`: Phở→en, Tết→fr, Văn Miếu→ja reviewed + 1 bài Tết→ko **pending** để demo "Đang chờ rà soát"; comment mẫu; user placeholder sinh viên/giảng viên ULIS/khách + 1 demo user `demo@sacviet.vn`).
- **Mỗi item**: bài viết 4 đoạn (`\n\n`) × 6 locale; vocab 12 từ × 4 bậc — nhãn bậc lấy đúng từ draft (Tết: "Nguyên liệu / vật phẩm" + "Động từ / nghi thức"; Văn Miếu: "Công trình / vật thể kiến trúc" + "Động từ / hoạt động"); phiên âm vi/IPA · zh/Pinyin · ja/Romaji lấy từ draft, en/fr (IPA) + ko (romanization) không có trong draft điền chuẩn tối thiểu theo tiền lệ pho.js (chờ review — đã ghi chú đầu file).
- **Idempotent**: INSERT OR IGNORE trên unique constraint (thêm `UNIQUE(item_id, tier, sort_order)` vào `vocabulary` trong schema); suggestions/comments không có unique → tự kiểm tra tồn tại theo khóa tự nhiên trước khi insert. Chạy `npm run seed` 2 lần — số bản ghi không đổi.
- **Kiểm chứng**: `npm run seed` đc counts items=3 · item_locales=18 · vocabulary=36 · vocabulary_locales=216 · scripts=3 · script_variants=18 · users=35 · suggestions=4 · comments=5 · upvotes=30. Thêm `test/seed.test.js` (6 case: đủ dữ liệu, mỗi item/vocab đủ 6 locale, idempotent deepEqual, pending demo, upvote+comment bài 1, demo user). `npm test` 22/22 xanh. Đã xóa DB dev cũ (schema thêm unique không tự alter) rồi seed lại.
