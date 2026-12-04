# 18: Script Library UI

**What to build:** Section Script Library trên landing (và liên kết từ item page): 3 tình huống kịch bản hiển thị **song ngữ cạnh nhau** (tiếng Việt + ngôn ngữ đang chọn) với nút chuyển ngôn ngữ linh hoạt; AudioPlayer dạng thanh `[▶ 0:00 / 1:24]` (placeholder Web Speech, nhãn "Bản phát âm mẫu (thử nghiệm)", US27); bookmark kịch bản (gated — popup nếu guest, giữ ý định); nút tải PDF/Word (nối ticket 16). Đổi ngôn ngữ → cột song ngữ đổi theo.

**Blocked by:** 17, 04, 12

**Status:** ready-for-agent

- [ ] Script Library hiển thị 3 tình huống song ngữ cạnh nhau (US25–26)
- [ ] Chuyển ngôn ngữ đổi nội dung song ngữ, không reload (US26)
- [ ] AudioPlayer script phát/thể hiện placeholder đúng (US27)
- [ ] Bookmark kịch bản gated đúng + giữ ý định (US22, 29, 70)
- [ ] Nút tải PDF/Word hoạt động (nối 16) (US28)
