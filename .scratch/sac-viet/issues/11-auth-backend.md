# 11: Auth backend

**What to build:** Luồng magic link/OTP phía server: gửi OTP 6 số qua transport email giả (không gửi mail thật khi test), xác minh OTP, hết hạn 10 phút, resend bị chặn khi chưa đủ 60s, **reload-recovery** (server giữ OTP + email tới khi hết hạn nên client mở lại không cần nhập từ đầu — US68), JWT trong httpOnly cookie, logout, session chuẩn. Endpoint login-demo chỉ hoạt động ở dev (đăng nhập demo user, not phụ thuộc SMTP — US40). Mọi endpoint gating trả 401 theo envelope chuẩn để client bật popup login. Dùng demo user từ seed.

**Blocked by:** 02

**Status:** ready-for-agent

- [x] Gửi OTP → xác minh thành công tạo session (cookie httpOnly)
- [x] OTP sai → lỗi chuẩn; OTP hết hạn 10 phút → lỗi chuẩn (US68)
- [x] Resend bị chặn trước 60s; reload/đóng giữa chừng → OTP+email còn hiệu lực (US68)
- [x] login-demo chỉ chạy ở dev; logout xóa session
- [x] Endpoint gating (favorite/note/download/bookmark/upvote/comment/suggestion) trả 401 khi guest (US22)
- [x] Test: gửi/xác minh OTP, hết hạn, cooldown resend, reload-recovery, 401 gating
