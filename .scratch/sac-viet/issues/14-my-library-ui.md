# 14: My Library UI `/my-library`

**What to build:** Trang `/my-library` (gated) với 3 tab: Danh sách yêu thích (từ vựng) · Ghi chú (notes) · Kịch bản đã lưu (bookmarks). Mỗi tab liệt kê dữ liệu của user từ Library API, cho phép quản lý 1-by-1: bỏ yêu thích, sửa/xóa ghi chú, bỏ bookmark. Hiển thị đối tượng tham chiếu (từ vựng/script với ngôn ngữ đang chọn). Trạng thái rỗng mỗi tab có thông báo rõ ràng. Ghim "truy cập khi có mạng" (không hứa offline thật — US53).

**Blocked by:** 13, 08

**Status:** ready-for-agent

- [ ] 3 tab hoạt động, chỉ hiện khi đã đăng nhập (đúng gating) (US24)
- [ ] Bỏ yêu thích / sửa-xóa note / bỏ bookmark từ giao diện, cập nhật ngay
- [ ] Empty state từng tab rõ ràng
- [ ] Ghi chú hiển thị/văn bản ≤1000 ký tự
- [ ] Không có batch-select/sort/search-within ở MVP (đang chờ design)
