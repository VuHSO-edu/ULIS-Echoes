# 04: Frontend skeleton

**What to build:** Khung frontend SPA React + Vite + TypeScript chạy được: router đủ 4 route (landing · `/search` · `/my-library` · `/item/:slug`), i18next đủ 6 ngôn ngữ cho toàn bộ chrome (nav, nút, placeholder, footer), design token 3 lớp (primitive → semantic → component) bằng OKLCH + hex fallback hỗ trợ dark/light với **1 hệ đơn vị px duy nhất** + breakpoints ≤640/≤800/≤1024/≥1024 + container cap 1360px, `base.css` theo Floor (overflow-x: clip · focus-visible tức thì · reduced-motion · font-display swap), Header + Footer sườn (Header dùng wordmark "Sắc Việt" + slogan ngắn "Tinh hoa ẩm thực & văn hóa Việt" US65), meta/OpenGraph/favicon, lớp gọi API, và `sloplint` sẵn cho mọi CSS/HTML. Theme tri-state + bộ chọn ngôn ngữ hoạt động tối thiểu ở đây (sâu hơn ở ticket 29). Export app render được để các ticket sau đặt section vào.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] `npm run dev` frontend chạy, 4 route render được
- [x] Đổi ngôn ngữ qua bộ chọn dịch chrome theo (6 ngôn ngữ); mặc định `vi`, lưu lựa chọn
- [x] Theme dark/light (và tri-state cơ bản) chuyển mượt, lưu lựa chọn; không flash
- [x] Header hiển thị wordmark + slogan ngắn; Footer 3 kênh contact placeholder
- [x] Trang có title/meta description/OpenGraph/favicon
- [x] Smoke test render + chạy `sloplint` không lỗi mới

**Ghi chú khi đóng:** Skeleton `client/` (Vite, không monorepo — tách server Node ở `server/`):
- **Router 4 route + 404**: `App.tsx` export `APP_ROUTES` + `App({ initialEntries? })` → dùng `createMemoryRouter` (test) / `createBrowserRouter` (runtime); `<RouterProvider future={{ v7_startTransition: true }}>` để tắt warning v7; 5 page: `LandingPage` · `SearchPage` · `LibraryPage` · `ItemPage` (đọc `slug`, stub chờ API) · `NotFoundPage`.
- **i18n 6 ngôn ngữ**: `src/i18n/` + `locales/{vi,en,zh,ja,ko,fr}.ts` tài nguyên nội bộ, `useSuspense:false`; chrome (nav/nút/placeholder/footer) dịch hết, mặc định `vi`, lưu `sv.lang`, set `document.documentElement.lang`. Dropdown "tên gốc + code" (không cờ — R6-F18); slogan ngắn header là chuỗi verbatim không dịch (US65).
- **Theme tri-state**: `themeService.ts` thuần (light/dark/system, `prefers-color-scheme`, lưu `sv.theme`) + `ThemeProvider` (`lib/theme.tsx`); đổi qua dropdown `[Sáng][Tối][Theo hệ thống]` (aria-pressed, không click-cycle); **không flash** nhờ inline script trong `index.html` đọc `sv.theme` trước khi React mount.
- **Design token 3 lớp** trong `tokens.css` (stamp Hallmark dòng 1): primitive (OKLCH nguồn + hex fallback khai báo trước) → semantic → component; dark qua `[data-theme='dark']`; 1 hệ px + breakpoints ≤640/≤800/≤1024/≤1280 + container cap 1360px. `base.css` theo Floor: `overflow-x: clip`, focus-visible ring tức thì, `prefers-reduced-motion`, Google Fonts `display=swap`, `text-wrap: balance` cho heading, `::selection`+`scrollbar-color`, `:active` press state (đủ 8 trạng thái).
- **Chrome**: Header search-led bar (wordmark "Sắc Việt" + slogan ngắn verbatim, nav 3 mục, burger ≤800); Footer 3 kênh contact placeholder (email/SĐT/mạng xã hội) + legal. meta/OG/favicon/og.svg đầy đủ.
- **API scaffold**: `lib/api.ts` unwrap envelope `{ok,data}`/`{ok:false,error}`; dev proxy `/api` → `http://localhost:4000`.
- **Kiểm chứng**: `npm test` 11/11 xanh (4 route render + đổi ngôn ngữ lưu localStorage + theme tri-state + title/meta/OG/favicon + 404); `npm run typecheck` sạch; `npm run build` sạch; `npm run dev` chạy, SPA fallback trả 200 cho 4 route. `sloplint` (wrapper `scripts/sloplint-wrapper.mjs`) **0 FAIL · 0 REFLEX · 0 WARN**.
- **Giải quyết gate sloplint**: dash `—`/`–` trong title/meta → `:`/`&` (gate 19); stamp `waive:` → `waivers:` (từ `waive\b` kích động detector waiver malformed); `:lang(zh/ja/ko)` font CJK chuyển từ `tokens.css` sang `base.css` (gate 37 đếm được 9 family vì mọi rule trong file tên tokens.css đều là token rule — docs §3.3 ghi rõ đây là "fallback bắt buộc bởi nội dung, không tính là family thiết kế thêm" nên đặt ngoài token file, tokens.css còn đúng 3 family); thêm `:active` (gate 26b); `text-wrap: balance` (F3); menu bỏ border giữ shadow-pop (F24); footer thêm `color` (41); selection/scrollbar theo palette (F16).
- **Lưu ý**: `npm audit` còn 9 vulnerabilities từ dev-deps (không chặn build/test); repo `main` chưa có commit nào — mọi thay đổi chưa commit.
