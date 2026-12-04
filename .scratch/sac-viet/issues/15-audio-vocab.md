# 15: Audio mẫu từ vựng

**What to build:** Nút loa phát âm mẫu cho tên mục và từ vựng trên item page + flipcard. MVP dùng Web Speech API (giọng `vi`) làm placeholder; UI nhãn là **"Bản phát âm mẫu (thử nghiệm)"** — không dùng từ "TTS" trong giao diện (design R4-F13). AudioButton có 4 trạng thái: ready · loading · playing · lỗi (toast "Âm thanh chưa sẵn sàng"). Để sẵn điểm mở thay bằng file mp3/TTS dịch vụ sau. Đảm bảo không tự động gây chuyển động (a11y).

**Blocked by:** 08

**Status:** ready-for-agent

- [ ] Bấm loa trên tên mục và từ vựng phát âm mẫu (tiếng Việt) (US17)
- [ ] 4 trạng thái AudioButton đúng; lỗi → toast "Âm thanh chưa sẵn sàng"
- [ ] Nhãn "Bản phát âm mẫu (thử nghiệm)" (không "TTS") (US17)
- [ ] Không tự chạy audio khi tải trang (không gây motion bất ngờ)
