# 12: Login popup + gating retention

**What to build:** Popup login 2 bước: bước 1 nhập email → bước 2 nhập OTP 6 số (dán cả chuỗi 6 số, auto-nhảy ô, vẫn giữ nút [Xác nhận], lỗi dùng chuỗi cố định "Mã không đúng, hãy thử lại" / "Mã hết hạn, gửi lại", resend = inline link "Gửi lại sau 60s"); đóng/reload giữa chừng → mở lại ở bước 2 với email đã điền + bộ đếm resend đúng (không nhập lại từ đầu). **Gating retention (US70):** bất kỳ nút gating nào (tim, ghi chú, download, bookmark, upvote, comment, đề xuất) khi guest đều giữ nguyên ý định → sau khi đăng nhập xong, tự thực hiện tiếp hành động dở, không bắt bấm lại. Tên hiển thị tự sinh từ phần trước `@` email (US63). Login-demo hiển thị nút nhỏ ở bước 1 (chỉ dev).

**Blocked by:** 11, 04

**Status:** ready-for-agent

- [ ] Popup 2 bước: email → OTP; paste 6 số + giữ [Xác nhận] (US23, 68)
- [ ] Resend inline "Gửi lại sau 60s"; đóng/reload mở lại ở bước 2, không nhập lại (US68)
- [ ] Mọi nút gating guest → mở popup và giữ hành động (tim/note/download/bookmark/upvote/comment/suggestion) (US22)
- [ ] Đăng nhập xong → hành động dở được thực hiện tiếp tự động (US70)
- [ ] Tên hiển thị tự sinh từ `@` + đổi được (US63)
- [ ] Dialog: Esc/click ngoài/✕ đóng; focus trap; chỉ 1 nút primary trong popup
