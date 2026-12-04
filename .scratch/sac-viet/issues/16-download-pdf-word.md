# 16: Tải PDF/Word

**What to build:** Tải kịch bản thuyết minh đang xem về định dạng PDF hoặc Word — **sinh file thật client-side** (jsPDF cho PDF, thư viện docx cho Word) từ chính nội dung script đang xem (song ngữ theo ngôn ngữ đang chọn). Gated: guest bấm tải → popup login (giữ ý định tải — sau login tải tiếp, ticket 12). Không dùng dịch vụ sinh file giả.

**Blocked by:** 08, 12

**Status:** ready-for-agent

- [ ] Bấm tải PDF tạo file PDF thật tải về; tương tự Word (US28)
- [ ] Nội dung file khớp kịch bản đang xem (ngôn ngữ đang chọn, song ngữ khi phù hợp)
- [ ] Guest → popup login và sau login tự tải tiếp (US22, 70)
- [ ] Không có file đường dẫn giả — sinh từ nội dung thật
