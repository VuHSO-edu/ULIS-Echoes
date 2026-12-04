# 13: Library API

**What to build:** API gated (yêu cầu đăng nhập, 401 khi guest) cho 3 loại dữ liệu cá nhân: `favorites` (lưu từ vựng), `notes` (ghi chú riêng trên từ vựng), `bookmarks` (kịch bản đã lưu). Thêm/xóa favorite (toggle), tạo/sửa/xóa ghi chú, toggle bookmark; tất cả theo user (không xem được của người khác). Quản lý danh sách 1-by-1 (không batch-select — đang chờ design chốt).

**Blocked by:** 11, 03

**Status:** ready-for-agent

- [ ] Thêm/xóa favorite từ vựng; trả về danh sách favorites của user (US20, 24)
- [ ] Tạo/sửa/xóa ghi chú trên từ vựng (≤1000 ký tự); trả về danh sách notes (US21, 24)
- [ ] Toggle bookmark kịch bản; trả về danh sách bookmarks (US29, 53)
- [ ] 401 khi chưa xác thực (US22)
- [ ] Dữ liệu cô lập theo user
- [ ] Test API cho cả 3 loại + 401
