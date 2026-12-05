# 19: Search API

**What to build:** API tìm kiếm server-side trên tên + từ vựng + bài viết + script, đa ngôn ngữ: xếp hạng **exact-first** (khớp chính xác trước, rồi khớp gần), **matching dấu-insensitive** (gõ "pho" vẫn ra "Phở" — US67, design F32), ưu tiên ngôn ngữ đang chọn nhưng vẫn trả kết quả ngôn ngữ khác; nhóm kết quả theo Mục · Từ vựng · Kịch bản kèm chỉ thị ngôn ngữ khớp (chip). Khi không có khớp chính xác → thêm dòng gợi ý "Có thể bạn muốn tìm «phở»?". Trả về metadata cho client biết dạng khớp.

**Blocked by:** 03

**Status:** done

- [x] Tìm theo tên/từ vựng/bài viết/script, đa ngôn ngữ, nhóm 3 loại (US38, 62)
- [x] "pho" → "Phở" (dấu-insensitive) (US67)
- [x] Exact-first; ưu tiên ngôn ngữ đang chọn + vẫn trả ngôn ngữ khác (US62)
- [x] Không khớp chính xác → gợi ý "Có thể bạn muốn tìm «…»?" (US67)
- [x] Test API: khớp chính xác/gần, dấu-insensitive, đa ngôn ngữ, không khớp

**Ghi chú khi đóng:** (ticket 19 · US38/62/67 · design §6.3/§9 — nền cho trang /search 20 + SearchBar/autocomplete 21)
- **Endpoint** `GET /api/content/search?q=&locale=&limit=` hay `server/src/content/search.js` — tìm trên **TÊN + BÀI VIẾT** (nhóm Mục) · **THUẬT NGỮ từ vựng** (nhóm Từ vựng) · **TIÊU ĐỀ + NỘI DUNG script** (nhóm Kịch bản), quét TOÀN BỘ 6 locale.
- **Hai mức matching (F32/US67):** `normalizeExact` — giữ dấu, hạ chữ/gom khoảng trắng → **khớp chính xác** (exact-first, xếp trước); `stripDiacritics` (NFD + gỡ combining marks U+0300–036F + Đ/đ→d) → **khớp gần dấu-insensitive** ("pho"→"Phở", "mien"→"Văn Miếu", "tet"→"Tết"). Khi có kết quả nhưng KHÔNG exact `suggestion={term}` = thuật ngữ đúng dấu (ưu tiên khớp trên nhãn chính name/term/title, bỏ khớp article/body) — client vẽ "Có thể bạn muốn tìm «phở»?".
- **Đa ngôn ngữ + chip (US62):** thứ tự locale = [đang chọn, ...còn lại] — khớp ở locale yêu cầu → `matched_locale` chính nó; vẫn trả kết quả từ ngôn ngữ khác kèm chip. Kết quả kèm metadata `exact` (dạng khớp) + `matched_locale` (chip) + `match_in` ('name'/'article' · 'title'/'body'); từ vựng thêm `term/term_vi/term_matched` (song ngữ + thuật ngữ ở ngôn ngữ khớp), `item_slug/item_name` ("trong «Phở»"); script/mục khớp bài viết có `excerpt` đoạn nhắc từ khóa (…, F9 snippet).
- **Xử lý mềm (US69):** q thiếu → 3 nhóm rỗng sạch; locale lạ → fallback vi; `limit` sai → mặc định 20, clamp 1..50 mỗi nhóm.
- **Kiểm chứng:** `server/test/search.test.js` — **9 test** (pho→Phở + suggestion; mien/tet; exact-first + suggestion null; quét 3 nhóm + excerpt script; match_in article + excerpt; đa ngôn ngữ chip ja/en + song ngữ term_matched; không khớp rỗng; mềm locale/limit; không seed). Server **77/77 xanh**.
