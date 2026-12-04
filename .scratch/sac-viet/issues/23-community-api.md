# 23: Community API

**What to build:** API gated cho cộng đồng: `suggestions` (tạo đề xuất với giới hạn thuật ngữ ≤80 · bản dịch ≤200 · ngữ cảnh ≤500; đọc công khai), `comments` (tạo + xóa comment của chính mình — không xóa được của người khác; ≤500 ký tự; sắp mới nhất trước; nạp thêm 10/lần khi bấm "Xem thêm"), `upvotes` (1 lượt/user, toggle bỏ chọn được, unique). Trạng thái suggestion (`reviewed`/`pending`) quyết định huy hiệu hiển thị. Mọi thao tác ghi yêu cầu đăng nhập → 401 khi guest.

**Blocked by:** 11, 03

**Status:** ready-for-agent

- [ ] Tạo suggestion đúng giới hạn độ dài; danh sách có trạng thái reviewed/pending (US33–34)
- [ ] Comment create + delete-own (không xóa được người khác) (US32)
- [ ] Comment mới nhất trước + load-more 10/lần (US64)
- [ ] Upvote 1 lượt/user + toggle bỏ chọn (US31)
- [ ] 401 khi guest cho thao tác ghi (US22)
- [ ] Test: giới hạn, delete-own, upvote unique, load-more, 401
