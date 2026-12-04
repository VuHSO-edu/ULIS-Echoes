# 21: Search input + autocomplete

**What to build:** Thanh tìm kiếm ở Header và Hero với autocomplete: tối đa 6 gợi ý theo tiêu chí của Search API (dấu-insensitive, ưu tiên ngôn ngữ đang chọn); nhấn Enter khi chưa chọn gợi ý → `/search?q=<từ khóa>`; chọn 1 gợi ý → dẫn thẳng tới `/item/:slug` tương ứng (US38–39); nếu từ khóa không khớp chính xác → đưa cả gợi ý "Có thể bạn muốn tìm «…»?" vào dropdown. Không có khớp → dropdown trống/trạng thái rỗng rõ.

**Blocked by:** 19, 04

**Status:** ready-for-agent

- [ ] Header + Hero có thanh tìm kiếm cùng hành vi autocomplete (US3)
- [ ] ≤6 gợi ý, ưu tiên ngôn ngữ đang chọn, dấu-insensitive (US67)
- [ ] Enter không chọn → `/search?q=`; chọn gợi ý → `/item/:slug` (US38–39)
- [ ] Không khớp chính xác → có gợi ý "Có thể bạn muốn tìm «…»?" trong dropdown
- [ ] Empty state rõ khi không có gợi ý
