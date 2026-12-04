# 09: Flipcard component

**What to build:** Thẻ từ lật (flipcard) dùng chung: mặt trước (ảnh, tag chủ đề, tên tiếng Việt, nút loa placeholder, hint "Lật thẻ" + icon xoay), mặt sau (bản dịch, phiên âm, giải thích ngắn theo ngôn ngữ đang chọn); click/tap lật bằng flip 3D thật (`rotateY(180deg)` 300ms), lướt (swipe) sang card kế tiếp, hỗ trợ bàn phím (Tab + Space/Enter); SR chỉ đọc 1 mặt tại 1 thời điểm (mặt sau `aria-hidden` tới khi lật). Kèm nút 💗/📝 (gating — popup hiện khi chưa đăng nhập, logic gating nối với ticket 12).

**Blocked by:** 08

**Status:** ready-for-agent

- [ ] Lật 3D khi click/tap, swipe sang card kế tiếp (US18–19)
- [ ] Hoạt động bằng bàn phím; SR không đọc 2 mặt cùng lúc
- [ ] Hint "Lật thẻ" có chữ + icon (không icon-only)
- [ ] Mặt sau hiển thị bản dịch + phiên âm + giải thích theo ngôn ngữ đang chọn
- [ ] Nút 💗/📝 hiện đúng state gating khi guest
