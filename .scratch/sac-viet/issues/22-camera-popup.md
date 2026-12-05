# 22: Camera popup

**What to build:** Icon máy ảnh trong thanh tìm kiếm mở popup chọn ảnh mẫu nhận diện: 3 ảnh mẫu (Phở/Tết/Văn Miếu). Chọn ảnh khớp → mở mục tương ứng (`/item/:slug`); chọn ảnh không có trong dữ liệu → thông báo "Chưa có kết quả" + gợi ý tìm chữ. Đóng popup bằng đóng ngoài/Esc/✕; a11y (focus trap, aria-modal). Dùng ảnh mẫu từ seed 3 mục (đúng dữ liệu, không bịa ảnh mới).

**Blocked by:** 03

**Status:** done

- [x] Bấm icon máy ảnh mở popup chọn ảnh mẫu (US4)
- [x] Chọn ảnh đúng → mở đúng mục (US5)
- [x] Chọn ảnh không trong data → "Chưa có kết quả" + gợi ý tìm chữ (US6)
- [x] Đóng bằng Esc/click ngoài/✕; focus trap hoạt động
- [x] Popup dùng đúng ảnh mẫu của 3 mục (không bịa)

**Ghi chú khi đóng:** (ticket 22 · US4–6 · design §6.3/§6.15 — giải pháp tile placeholder đã được user chốt: cả 3 mục `image_url=null`, repo không có asset ảnh → tile hiển thị placeholder với TÊN THẬT + phiên âm thật của mục seed, KHÔNG bịa URL ảnh mới)
- **`client/src/lib/cameraSamples.ts`** — 3 mẫu THẬT (pho/tet/van-mieu) copy nguyên từ seed `server/src/seed/data/{pho,tet,van-mieu}.js` (tên + phiên âm đủ 6 locale) + nhãn nhóm/danh mục từ `server/src/content/taxonomy.js` (tuples `mk(vi,en,zh,ko,ja,fr)`).
- **`client/src/components/search/CameraPopup.tsx`** — modal theo mẫu LoginPopup (§6.15): overlay scrim + `role=dialog aria-modal=true aria-labelledby` + click ngoài (`e.target===currentTarget`) · Esc · ✕ · focus trap (Tab/Shift+Tab quay vòng) · khóa cuộn body · focus tile đầu (`data-autofocus`) · reset no-result mỗi lần mở lại. Lưới 3 tile: chọn → `/item/:slug` (US5) + `onClose` + `onNavigate` (đóng menu mobile). Nút demo "Thử ảnh không có trong dữ liệu" rõ nhãn (không phải ảnh thật) → «Chưa có kết quả» + gợi ý tìm chữ = 3 từ khóa thật → `/search?q=…` + "Quay lại chọn ảnh" (US6).
- **`client/src/components/layout/Header.tsx`** — cả 2 SearchBar (desktop + overlay mobile) nhận `onCameraClick` → mở popup; render `<CameraPopup>`; trên mobile đóng menu trước khi mở popup; `onNavigate` đóng menu sau điều hướng.
- **i18n:** `search.camera{Title,Hint,Close,NoResult,TextSuggest,Demo,Back}` đủ 6 locale (vi/en/zh/ko/ja/fr) — «Chưa có kết quả» là 1 chuỗi R4-F1 (`cameraNoResult`), «» không nằm trong JSX (sloplint 63). Tái dùng `content.openItem` (aria-label tile, có sẵn cả 6).
- **CSS:** `search.css` — `.camera-overlay` (scrim `--overlay-scrim` + `--z-modal`) · `.camera-dialog` (**shadow-pop + radius-l, không viền** — mẫu auth modal giữ F24) · `.camera-grid` 3 cột (1 cột ≤520) · `.camera-tile` placeholder (`--surface-well`, `--font-display`, phiên âm `--font-ipa`) · `.camera-noresult__kw` pill viền (`--border-rule-strong`); dùng `--space-3xs`/`--dur-*`/`--ease-out`, outline focus theo chuẩn base. Animation `modal-in` dùng chung (auth.css).
- **Kiểm chứng:** `client/src/components/search/CameraPopup.test.tsx` (11 test: đóng không render · dialog a11y + 3 mẫu THẬT (tên/phiên âm/nhãn vi) · focus đầu + khóa scroll · chọn → /item/:slug + đóng + onNavigate · ✕ · Esc · click ngoài (trong panel không đóng) · focus trap Tab/Shift+Tab · demo → «Chưa có kết quả» + từ khóa → /search?q=Phở · quay lại + reset mở lại · en locale). Dùng MemoryRouter+Probe + fireEvent (real timers). Client **137/137 xanh**, tsc sạch, vite build ok, sloplint **0 FAIL** (WARN F7 auth.css baseline). Server **77/77** (không đổi server ở ticket 22).
