# 16: Tải PDF/Word

**What to build:** Tải kịch bản thuyết minh đang xem về định dạng PDF hoặc Word — **sinh file thật client-side** (jsPDF cho PDF, thư viện docx cho Word) từ chính nội dung script đang xem (song ngữ theo ngôn ngữ đang chọn). Gated: guest bấm tải → popup login (giữ ý định tải — sau login tải tiếp, ticket 12). Không dùng dịch vụ sinh file giả.

**Blocked by:** 08, 12

**Status:** done

- [x] Bấm tải PDF tạo file PDF thật tải về; tương tự Word (US28)
- [x] Nội dung file khớp kịch bản đang xem (ngôn ngữ đang chọn, song ngữ khi phù hợp)
- [x] Guest → popup login và sau login tự tải tiếp (US22, 70)
- [x] Không có file đường dẫn giả — sinh từ nội dung thật

**Ghi chú khi đóng:** (ticket 16 · US28 · design §7.5b — nối AudioPlayer/download/bookmark ở Section ticket 18)
- **Sinh file THẬT client-side:** `client/src/lib/download.ts` — PDF bằng `jspdf` (+ font tiếng Việt `BeVietnamPro-Regular` nhúng qua `lib/pdfFont.ts`, fetch `public/fonts/…` → base64 → `addFileToVFS`/`addFont`, vì font chuẩn jsPDF thiếu glyph dấu tiếng Việt) · Word bằng `docx` (`Packer.toBlob` → `<a download>`). `doc.save()` mở tải trực tiếp (không file giả/ảnh placeholder).
- **Code-split:** jsPDF/html2canvas/docx **chỉ nạp lúc bấm tải** (dynamic import trong `renderPdfDocument`/`renderDocxBlob`) — bundle chính giữ 417 kB (gzip 138), không kéo ~770 kB thư viện tải về khi mở trang.
- **Nội dung khớp kịch bản đang xem:** `scriptExportContent` tách 2 cột song ngữ từ chính `ScriptData` đang hiển thị (`body_vi`/`title_vi` + `body`/`title` theo ngôn ngữ đang chọn), tiêu đề + nhãn cột i18n; tên file `sac-viet-<scenario>-vi-<lang>.(pdf|docx)`.
- **Gating + giữ ý định (§6.1 · US70):** nút Tải gọi `guard(() => downloadScript(...), 'download')` — guest → popup login context `download`, **sau login tự tải tiếp** (`finishLogin` chạy pending run); lỗi sinh file → toast `script.downloadFailed`.
- **Kiểm chứng:** `lib/download.test.ts` (4 test: tên file · nội dung song ngữ khớp · PDF thật không trống + font BeVietnamPro gắn · Word blob MIME `.docx` đúng) + `ScriptLibrarySection.test.tsx` phủ gating (member chạy ngay / guest popup không tải). Client **93/93 xanh**.
