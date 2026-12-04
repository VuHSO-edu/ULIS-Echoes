# 22: Camera popup

**What to build:** Icon máy ảnh trong thanh tìm kiếm mở popup chọn ảnh mẫu nhận diện: 3 ảnh mẫu (Phở/Tết/Văn Miếu). Chọn ảnh khớp → mở mục tương ứng (`/item/:slug`); chọn ảnh không có trong dữ liệu → thông báo "Chưa có kết quả" + gợi ý tìm chữ. Đóng popup bằng đóng ngoài/Esc/✕; a11y (focus trap, aria-modal). Dùng ảnh mẫu từ seed 3 mục (đúng dữ liệu, không bịa ảnh mới).

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Bấm icon máy ảnh mở popup chọn ảnh mẫu (US4)
- [ ] Chọn ảnh đúng → mở đúng mục (US5)
- [ ] Chọn ảnh không trong data → "Chưa có kết quả" + gợi ý tìm chữ (US6)
- [ ] Đóng bằng Esc/click ngoài/✕; focus trap hoạt động
- [ ] Popup dùng đúng ảnh mẫu của 3 mục (không bịa)
