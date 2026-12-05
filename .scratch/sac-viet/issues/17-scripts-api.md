# 17: Scripts API

**What to build:** API read-only trả `scripts`: 3 kịch bản "tổng theo tình huống" (dẫn tour thực tế · giới thiệu bàn ăn · giao lưu văn hóa quốc tế), mỗi cái 1 nội dung 150–250 từ bao trùm văn hóa–ẩm thực Việt, viện dẫn Phở/Tết/Văn Miếu làm ví dụ, đủ 6 ngôn ngữ với nội dung song ngữ (tiếng Việt + ngôn ngữ đang chọn). Không nhân 3 kịch bản theo món — đúng bản chất "script tổng" (US59, 61).

**Blocked by:** 03

**Status:** done

- [x] API trả đủ 3 script `<situations>` × 6 ngôn ngữ, nội dung song ngữ theo locale (US25–26)
- [x] Mỗi script 150–250 từ, viện dẫn Phở/Tết/Văn Miếu (US59, 61)
- [x] Test API: scripts theo tình huống + theo lang

**Ghi chú khi đóng:** `GET /api/content/scripts?locale=` (ticket 17 · design §7.5b):
- **Song ngữ trong payload:** mỗi script trả đủ 2 cột — `body_vi`/`title_vi` (bản tiếng Việt gốc, JOIN variant locale 'vi' — cột trái + loa luôn đọc tiếng Việt) + `title`/`body` (bản theo locale yêu cầu, fallback vi) — client vẽ 2 cột cạnh nhau không cần gọi thêm.
- **3 tình huống không nhân món:** `tour_guide` · `dining_table` · `cultural_exchange` (slug = scenario), nhãn tình huống tiếng Việt `scenario_label_vi`, `vi_title`, `sort_order` ổn định.
- **Xử lý locale mềm** (như catalog/item): sai → fallback `vi`, không crash; thiếu tham số → mặc định `vi`; `data.locale` báo locale thực tế.
- **Kiểm chứng:** `scripts.test.js` mới — **5 test** (3×6 song ngữ · 150–250 từ + viện dẫn ≥2/3 biểu tượng, corpus phủ cả 3 · cột vi bất biến / bản dịch đổi theo locale · fallback/locale mặc định · DB rỗng → list rỗng không crash). Server **68/68 xanh** (63 + 5).
