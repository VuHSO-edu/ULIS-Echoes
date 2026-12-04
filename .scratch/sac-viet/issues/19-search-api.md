# 19: Search API

**What to build:** API tìm kiếm server-side trên tên + từ vựng + bài viết + script, đa ngôn ngữ: xếp hạng **exact-first** (khớp chính xác trước, rồi khớp gần), **matching dấu-insensitive** (gõ "pho" vẫn ra "Phở" — US67, design F32), ưu tiên ngôn ngữ đang chọn nhưng vẫn trả kết quả ngôn ngữ khác; nhóm kết quả theo Mục · Từ vựng · Kịch bản kèm chỉ thị ngôn ngữ khớp (chip). Khi không có khớp chính xác → thêm dòng gợi ý "Có thể bạn muốn tìm «phở»?". Trả về metadata cho client biết dạng khớp.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Tìm theo tên/từ vựng/bài viết/script, đa ngôn ngữ, nhóm 3 loại (US38, 62)
- [ ] "pho" → "Phở" (dấu-insensitive) (US67)
- [ ] Exact-first; ưu tiên ngôn ngữ đang chọn + vẫn trả ngôn ngữ khác (US62)
- [ ] Không khớp chính xác → gợi ý "Có thể bạn muốn tìm «…»?" (US67)
- [ ] Test API: khớp chính xác/gần, dấu-insensitive, đa ngôn ngữ, không khớp
