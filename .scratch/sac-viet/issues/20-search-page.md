# 20: Search page `/search`

**What to build:** Trang kết quả tìm kiếm `/search?q=...`: nhóm kết quả Mục · Từ vựng · Kịch bản, từ khớp highlight (nền `accent-tint`, không đổi màu chữ), **chip ngôn ngữ** khớp (ví dụ [VI]) với tooltip "ngôn ngữ khớp"; dòng gợi ý "Có thể bạn muốn tìm «phở»?" khi không khớp chính xác. Mỗi nhóm hiển thị danh sách kết quả; click Mục → `/item/:slug`, từ vựng/script → điều hướng phù hợp (mở mục chứa nó). Tham số tìm kiếm sai/không q → xử lý mềm (hiển thị trạng thái rỗng rõ, không lỗi chết).

**Blocked by:** 19, 04

**Status:** ready-for-agent

- [ ] Trang `/search?q=...` hiển thị nhóm Mục/Từ vựng/Kịch bản (US38)
- [ ] Highlight từ khớp (`accent-tint` nền, không đổi màu chữ) + chip ngôn ngữ khớp (US62)
- [ ] Dòng gợi ý "Có thể bạn muốn tìm «…»?" khi không khớp chính xác (US67)
- [ ] Điều hướng đúng từ từng loại kết quả (Mục → item; từ vựng/script → mục chứa)
- [ ] Empty state rõ; tham số lỗi không crash (US69)
