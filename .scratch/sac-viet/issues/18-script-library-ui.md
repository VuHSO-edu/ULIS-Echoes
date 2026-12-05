# 18: Script Library UI

**What to build:** Section Script Library trên landing (và liên kết từ item page): 3 tình huống kịch bản hiển thị **song ngữ cạnh nhau** (tiếng Việt + ngôn ngữ đang chọn) với nút chuyển ngôn ngữ linh hoạt; AudioPlayer dạng thanh `[▶ 0:00 / 1:24]` (placeholder Web Speech, nhãn "Bản phát âm mẫu (thử nghiệm)", US27); bookmark kịch bản (gated — popup nếu guest, giữ ý định); nút tải PDF/Word (nối ticket 16). Đổi ngôn ngữ → cột song ngữ đổi theo.

**Blocked by:** 17, 04, 12

**Status:** done

- [x] Script Library hiển thị 3 tình huống song ngữ cạnh nhau (US25–26)
- [x] Chuyển ngôn ngữ đổi nội dung song ngữ, không reload (US26)
- [x] AudioPlayer script phát/thể hiện placeholder đúng (US27)
- [x] Bookmark kịch bản gated đúng + giữ ý định (US22, 29, 70)
- [x] Nút tải PDF/Word hoạt động (nối 16) (US28)

**Ghi chú khi đóng:** (ticket 18 · design §7.5b / §6.9 / §6.10-3 — nối Scripts API ticket 17)
- **Script LibrarySection** (`components/script/ScriptLibrarySection.tsx`) trên landing: **3 tab tình huống** (`Dẫn tour thực tế · Giới thiệu bàn ăn · Giao lưu văn hóa quốc tế` — `scenario_label_vi` từ server, §6.10 type 3, underline 2px), **song ngữ 2 cột** (trái TIẾNG VIỆT gốc luôn bất biến + phải theo ngôn ngữ đang chọn), **switcher ngôn ngữ cột phải** đổi KHÔNG reload (giữ tab + cuộn, US26). Dữ liệu qua `useScripts(locale)` giữ payload cũ khi đổi ngôn ngữ (không flash).
- **AudioPlayer** (`script/AudioPlayer.tsx`): thanh `[▶ 0:00 / ~1:2x]` + nhãn **"Bản phát âm mẫu (thử nghiệm)"** (R4-F13 — không dùng từ "TTS"); placeholder Web Speech đọc bản tiếng Việt `body_vi` (nối `lib/speech.ts`); tổng thời lượng ước lượng từ số từ.
- **Bookmark gated (§6.1 · US70):** `guard(..., 'bookmark')` — guest → popup login giữ ý định; member → toggle optimistic qua `useScriptBookmarks` (mutation cục bộ, rollback khi lỗi, toast `saved/unsavedBookmark`); state is-saved đúng sau re-load (fetch danh sách bookmark khi đăng nhập). Link teaser Script Library từ `/item/:slug` (`/#script-library`, scroll-margin-top).
- **Download/PDF/Word** nối ticket 16 (bounds `guard(..., 'download')`).
- **Kiểm chứng:** `ScriptLibrarySection.test.tsx` (8 test: 3 tab + song ngữ 2 cột · đổi tab · switcher ngôn ngữ giữ tab không reload · AudioPlayer nhãn + không "TTS" · guest tải/bookmark → popup đúng context, chưa chạy · member chạy ngay + toast · lỗi retry). Client **93/93 xanh**, sloplint **0 FAIL** (chỉ WARN F7 pre-existing auth.css).
