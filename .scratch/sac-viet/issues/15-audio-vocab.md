# 15: Audio mẫu từ vựng

**What to build:** Nút loa phát âm mẫu cho tên mục và từ vựng trên item page + flipcard. MVP dùng Web Speech API (giọng `vi`) làm placeholder; UI nhãn là **"Bản phát âm mẫu (thử nghiệm)"** — không dùng từ "TTS" trong giao diện (design R4-F13). AudioButton có 4 trạng thái: ready · loading · playing · lỗi (toast "Âm thanh chưa sẵn sàng"). Để sẵn điểm mở thay bằng file mp3/TTS dịch vụ sau. Đảm bảo không tự động gây chuyển động (a11y).

**Blocked by:** 08

**Status:** done

- [x] Bấm loa trên tên mục và từ vựng phát âm mẫu (tiếng Việt) (US17)
- [x] 4 trạng thái AudioButton đúng; lỗi → toast "Âm thanh chưa sẵn sàng"
- [x] Nhãn "Bản phát âm mẫu (thử nghiệm)" (không "TTS") (US17)
- [x] Không tự chạy audio khi tải trang (không gây motion bất ngờ)

**Ghi chú khi đóng:** AudioButton nâng từ placeholder 2-trạng-thái (ticket 08) lên đủ 4 trạng thái (ticket 15 · US17 · design §6.9):
- **4 trạng thái:** `ready` (icon loa) · `loading` (spinner 200ms — trong khung 150–300ms, `cursor: progress`, bỏ click trùng) · `playing` (icon pause + nền accent-tint, `aria-pressed`, bấm lần 2 để dừng → `cancelSpeech`) · `error` (nút hiện `is-error` ngắn 1.2s rồi TỰ về ready — không treo; feedback bền là toast **"Âm thanh chưa sẵn sàng"** qua `useToast`, tone error). Lỗi gồm: trình duyệt không có Web Speech (`speechSupported()` false) hoặc `utter.onerror` khi phát.
- **Giọng tiếng Việt mọi lúc:** nút loa luôn đọc tiếng Việt nên `speakLabel(text, cb, lang='vi')` (rate 0.95 cho dễ nghe). Vì tên mục thay đổi theo locale (Tết Nguyên Đán ≠ Lunar New Year ≠ 春节), server item API trả thêm **`name_vi`** (bản tiếng Việt gốc, JOIN locale 'vi' — cùng pattern `term_vi`); trang item truyền `data.name_vi` cho loa tên mục, từ vựng vẫn dùng `term_vi` đã có. Client `ItemData` thêm field bắt buộc `name_vi`.
- **Điểm mở thay mp3/TTS dịch vụ:** lớp phát âm tách ở `client/src/lib/speech.ts` (`speechSupported` · `speakLabel` · `cancelSpeech`) — sau khi có nguồn audio thật chỉ viết lại module này, các chỗ dùng (AudioButton, AudioPlayer ticket 18) không đổi.
- **Không tự gây motion:** audio chỉ phát sau click (không autoplay khi mount) — test "ready" xác nhận `speak` chưa gọi ở render đầu (a11y §6.9).
- **Nhãn "Bản phát âm mẫu (thử nghiệm)"** (R4-F13 — không dùng từ "TTS"): hiện cạnh nút loa tên mục trên trang item, đủ 6 locale (vi/en/zh/ko/ja/fr) qua `content.audioSample`; key `content.audioNotReady` = "Âm thanh chưa sẵn sàng". Flipcard/loa nhỏ giữ icon-only + aria-label (wireframe §6.7/§8); label đầy đủ dạng thanh phát dành cho AudioPlayer script — ticket 18.
- **CSS:** `.audio-btn.is-loading` + spinner (keyframe xoay, loader được phép; reduced-motion toàn cục tắt) · `.audio-btn.is-error` chỉ đổi màu icon sang `--color-danger` trên nền `.audio-btn` mặc định (sloplint: cặp danger/danger-tint ~4.0:1 ở dark nên không dùng tint nền); nhóm `.item-title__audio` inline-flex + label nhỏ. Sloplint **0 FAIL** (chỉ còn WARN auth.css F7 có sẵn).
- **Kiểm chứng:** `AudioButton.test.tsx` mới — **6 test** (ready + không autoplay · thiếu speechSynthesis → error + toast + về ready · loading→playing→end với giọng `vi`/rate 0.95 · bấm lần 2 → cancel + ready · click trùng khi loading bỏ qua · onerror → error + toast). Dùng `fireEvent` + fake timers (userEvent + fake timer gây timeout). Các test dựng loa trực tiếp (FlipCard · FlipCardDemoSection · MainContentSection) wrap thêm `ToastProvider` vì `useToast`. ItemPage thêm assert nhãn Việt/EN. Toàn bộ client **81/81 xanh** (75 + 6), server **63/63 xanh**, `tsc` + `vite build` sạch.
