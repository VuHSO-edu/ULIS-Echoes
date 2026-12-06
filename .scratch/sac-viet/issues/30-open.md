# 30-open: 404 + polish + sweep — ghi chú thiếu sót còn lại

**Trạng thái:** ticket 30 đã đóng (commit ...). Phần "Ghi chú thiếu sót còn lại"
theo checklist — không mở scope mới, ghi rõ để phần sau tiếp tục.

## Đã xác nhận trong ticket 30

- 404 riêng (US69): `*` route → NotFoundPage giữ header/footer + "Về trang chủ";
  slug sai ở `/item/:slug` cũng đổ về đúng trang 404 (ItemPage.test). Search thiếu
  q / sai q → empty state mềm, không crash (US69).
- Responsive: đủ 3 mốc ≤1024 / ≤800 / ≤640 (layout burger, landing grid stack,
  footer 1 cột, hero chồng cột). Hit-target header controls 44px + min-height
  48px khi `(pointer: coarse)`.
- sloplint: 0 FAIL / 1 WARN (F7 auth.css baseline) — gate Floor trắng.
- Copy khóa lock đúng nguyên văn (Bản A · slogan · CTA · trust chip US46 · 404):
  test `client/src/lib/copyLock.test.ts` — vi.ts là nguồn sự thật + component
  tiêu thụ qua key i18n, không hardcode.
- A11y cơ bản: focus-visible tức thì, reduced-motion toàn cục + hero tĩnh,
  `text-wrap: balance` chống orphan title; test `client/src/lib/uiSweep.test.ts`.
- R6-F10 visited chỉ áp cho content link: chrome (brand · site-nav · btn) reset
  :visited trong layout.css — test uiSweep + themeA11y assert.

## Điểm open — còn lại cho phần sau (KHÔNG thêm scope vô ticket 30)

1. **Header lang/theme trigger** mới chỉ `min-height: 48px` khi coarse pointer qua
   media query chung — chưa có test render cảm nhận (eyeball). Nên review trực
   quan trên thiết bị thật, không phải emulator.
2. **404 nút "Về trang chủ"** trỏ `to="/"` — được; nhưng chưa có test i18n riêng
   cho nút 404 khi đổi locale (chỉ vi). Nếu muốn chắc có thể thêm test đổi en/fr.
3. **Font-display swap / self-host**: vẫn dùng Google Fonts CDN (documented);
   nếu muốn offline/PWA thì đổi self-host + preload — ngoài scope.
4. **`favicon.svg` / `og.svg`** là asset placeholder của skeleton — chưa có bản
   minh họa thật (Sắc Việt mark). Cần design asset thật trước khi public.
5. **`data-slot` placeholder** (email/phone/Forms/social) còn `href="#"` — chờ
   thông tin thật từ dự án; không bịa (design §18).
6. **Hiệu ứng scroll reveal** chỉ 1 per page (hero) theo rule 62 — các section
   khác hiện tức thì. Nếu phần sau muốn reveal nhiều hơn phải cân nhắc reduced-
   motion + content-hiển-thị-khi-script-chết (đã có `.js .hero-reveal`).
7. **Auth gating** các trang library/search vẫn là popup login (ticket 12) — chưa
   có route guard chặn hẳn; intentional theo spec ban đầu.
8. **Ảnh thư viện** là placeholder (foot credit "chờ thay ảnh thật") — cần ảnh
   thật + ghi credit đúng nguồn library trước khi public.
9. **OG/meta** dùng đường dẫn tương đối (`/og.svg`, `og:url="/"`) — khi deploy
   cần set base URL tuyệt đối cho chia sẻ mạng xã hội chính xác.
10. **Performance budget giấy**: bundle ~497 kB (gzip ~165 kB) chủ yếu jsPDF/
    html2canvas cho tải kịch bản (ticket 16) — nếu cần tối ưu thì lazy-load phân
    đoạn tải PDF; chưa làm để giữ ticket nhỏ.
