# 27: CTA form partners

**What to build:** Form "Đồng hành cùng dự án" (CTA) trên landing: 4 trường — Họ và tên (bắt buộc) · Email (bắt buộc, đúng định dạng) · Vai trò tham gia (dropdown 5 giá trị: Người dùng thử · Đóng góp nội dung · Kiểm tra bản dịch · Hướng dẫn viên du lịch · Khác) · Lời nhắn/Đề xuất (textarea ≤500). Validation inline lỗi đầu field đầu; submit → gọi endpoint `partners` thật (schema đã có), thành công → toast xác nhận + reset form + focus tiêu đề (a11y). Nút "Gửi" dùng kiểu outline/secondary (filled-primary của trang thuộc hero — F5-nút). Không gửi email thật — chỉ ghi nhận.

**Blocked by:** 02, 04

**Status:** ready-for-agent

- [ ] Form đủ 4 trường, dropdown đúng 5 vai trò theo spec (US35)
- [ ] Validation bắt buộc + email đúng; lỗi inline đầu field đầu (US35)
- [ ] Submit → toast xác nhận + reset (US36)
- [ ] Lời nhắn ≤500; nút "Gửi" outline (không phải primary)
- [ ] Test: validation, endpoint `partners` ghi nhận thành công
