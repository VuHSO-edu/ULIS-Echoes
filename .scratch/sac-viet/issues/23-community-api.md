# 23: Community API

**What to build:** API gated cho cộng đồng: `suggestions` (tạo đề xuất với giới hạn thuật ngữ ≤80 · bản dịch ≤200 · ngữ cảnh ≤500; đọc công khai), `comments` (tạo + xóa comment của chính mình — không xóa được của người khác; ≤500 ký tự; sắp mới nhất trước; nạp thêm 10/lần khi bấm "Xem thêm"), `upvotes` (1 lượt/user, toggle bỏ chọn được, unique). Trạng thái suggestion (`reviewed`/`pending`) quyết định huy hiệu hiển thị. Mọi thao tác ghi yêu cầu đăng nhập → 401 khi guest.

**Blocked by:** 11, 03

**Status:** done

- [x] Tạo suggestion đúng giới hạn độ dài; danh sách có trạng thái reviewed/pending (US33–34)
- [x] Comment create + delete-own (không xóa được người khác) (US32)
- [x] Comment mới nhất trước + load-more 10/lần (US64)
- [x] Upvote 1 lượt/user + toggle bỏ chọn (US31)
- [x] 401 khi guest cho thao tác ghi (US22)
- [x] Test: giới hạn, delete-own, upvote unique, load-more, 401

**Ghi chú khi đóng:** (ticket 23 · US31–34/64/22 · design §6.13/§7.7 — API gated community; UI ở ticket 24)
- **`server/src/community/community.js`** (mới) — `bootCommunity(app)` gọi sau bootAuth (giống bootLibrary):
  - `GET /api/community/suggestions` — ĐỌC CÔNG KHAI, mới nhất trước, kèm `author{id,displayName}` · `status` · `upvotes` · `commentCount` · `upvotedByMe` (tính theo `req.user` khi có session — `authUser` là middleware toàn cục).
  - `POST /api/community/suggestions` — GATED; giới hạn spec §15 (thuật ngữ ≤80 · bản dịch ≤200 · ngữ cảnh ≤500 · `targetLang` thuộc 6 locale); tạo với `status='pending'` → trả suggestion đầy đủ (201) để client thêm ngay lên đầu "Đang chờ rà soát".
  - `GET/POST /api/community/suggestions/:id/comments` — GET công khai mới nhất trước + phân trang 10/lần (`offset`, `hasMore`, `nextOffset` cho "Xem thêm" US64); POST gated ≤500 ký tự, trả kèm `commentCount` mới.
  - `DELETE /api/community/comments/:id` — GATED delete-own (US32): đúng chủ → xóa; của người khác → **403 FORBIDDEN**; không tồn tại → 404.
  - `POST/DELETE /api/community/suggestions/:id/upvote` — GATED, 1 lượt/user (`UNIQUE(suggestion_id,user_id)` + `INSERT OR IGNORE` idempotent), toggle bỏ chọn (US31); trả số upvote mới + trạng thái.
- **`server/src/lib/errors.js`** — thêm helper `forbidden()` (403 FORBIDDEN) cho delete-own (additive, không đổi cách cũ).
- **`server/src/index.js`** — đăng ký `bootCommunity` sau `bootLibrary`.
- **Seed:** tái dùng seed sẵn `server/src/seed/data/community.js` (4 bài Nước béo/Xông đất/Bia tiến sĩ/Mâm ngũ quả — 3 reviewed + 1 pending; 30 upvote; 5 comment) — không đổi.
- **Kiểm chứng:** `server/test/community.test.js` (9 test): GET công khai + huy hiệu theo status · 401 toàn bộ ghi khi guest · POST suggestion (pending + đầu list) · giới hạn độ dài/biên · comment create/delete-own/list mới nhất · xóa của người khác 403/không tồn tại 404 · load-more 10/lần không trùng · upvote unique + toggle + upvotedByMe theo user · 404/400 id sai. Server **86/86 xanh** (77 + 9 mới).
