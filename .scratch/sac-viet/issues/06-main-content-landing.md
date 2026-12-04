# 06: Main Content landing

**What to build:** Phần "Nội dung chính" trên landing hiển thị từ catalog API: 3 danh mục (Ẩm thực/Culture/Architecture theo ngôn ngữ đang chọn) — với subgroup tabs; mỗi nhóm con có dữ liệu hiện card preview (ảnh placeholder, tag chủ đề, tên, nút loa placeholder), nhóm con trống hiện thẻ **"Sắp cập nhật"** (không link, không sinh card trống theo số tab; các nhóm trống của cùng danh mục gộp 1 thẻ). Click card preview dẫn tới `/item/:slug`. Bố cục 2 cột/khối, đổi ngôn ngữ theo locale đang chọn.

**Blocked by:** 05, 04

**Status:** done

- [x] Landing hiển thị đủ 3 danh mục + subgroup tabs, nhãn đa ngôn ngữ (US8–9)
- [x] Nhóm trống hiện đúng 1 thẻ "Sắp cập nhật" gộp, không card trống (US10)
- [x] 3 item preview (Phở/Tết/Văn Miếu) hiển thị đầy đủ (US11)
- [x] Click card → route `/item/:slug`
- [x] Đổi ngôn ngữ → nhãn + tên item đổi theo, không reload mất state

**Ghi chú khi đóng:** Khu vực "Nội dung chính" ở `client/src/` (frontend-only, tải dữ liệu từ catalog API ticket 05):
- **Data layer:** `lib/catalog.ts` — types (`CatalogData`·`CatalogCategory`·`CatalogSubgroup`·`CatalogItem`) khớp payload server, `fetchCatalog(locale, signal)` dùng `http.get` (envelope unwrap) tới `/api/content/catalog?locale=`. `hooks/useCatalog.ts` — hook có `data/loading/error/refresh`; đổi locale → tự refetch, request cũ huỷ bằng `AbortController` (chống race), **giữ payload cũ khi reload** nên UI không flash và state (tab đang chọn) không mất.
- **Components** `components/content/`: `MainContentSection` (section head + 3 `CategoryBlock`; loading lần đầu / error + retry cục bộ / dữ liệu theo §12) · `CategoryBlock` (§7.4: H3 danh mục + **EN nhỏ** `Cuisine·Culture·Architecture` chỉ khi `locale !== 'en'`, subgroup tabs segmented role=tablist roving tabindex + phím mũi tên/Home/End, click tab đang chọn lại → về "tất cả") · `PreviewCard` (§6.7: ảnh slot 16:10 — **type-at-scale placeholder cục bộ** Fraunces trên paper, `data-slot`, không ảnh stock §5.3; tag = `subgroup_label`; loa nhỏ riêng `AudioButton` đè góc ảnh; click card → `/item/:slug`) · `ComingSoonCard` ("Sắp cập nhật", không link/không loa/không hover).
- **Switcher/R3-F4:** mặc định hiện "tất cả" = mỗi nhóm có dữ liệu lấy **1 item thật** (`slice(0,1)`) + **1 thẻ status gộp** khi danh mục có nhóm trống (`hasEmptyGroup`); tab nhóm trống → cũng chỉ 1 thẻ status, **không bao giờ sinh card trống theo số tab**. Ảnh placeholder = ẩn khỏi accessibility (`aria-hidden`) nên tên item là H3 thật (test dùng level-3 heading).
- **i18n chrome:** thêm key `content.*` (mainTitle/comingSoon/loading/error/retry/audioPlay/audioStop/openItem) đủ **6 locale**; nhãn nhóm con + tên item lấy thẳng từ catalog nên đổi ngôn ngữ chỉ refetch, không reload trang.
- **Layout**: block `id={category.key}` (`cuisine`/`culture`/`architecture`) để nav header `#cuisine…` scroll tới đúng khối; `scroll-margin-top` bù header dính. CSS `styles/content.css` (import trong `main.tsx`) theo §16: ≤800 tabs scroll ngang không wrap, ≤640 khoảng cách co lại; grid `auto-fit minmax(340px,1fr)` tự 2→1 cột (tránh orphan F20).
- **Kiểm chứng:** `MainContentSection.test.tsx` + `App.test.tsx` — **16/16 xanh** (5 mới: 3 danh mục+tabs+3 item+3 thẻ gộp · card→`/item/pho|tet|van-mieu` + loa placeholder · Switcher lọc + exactly 1 thẻ status · đổi ngôn ngữ giữ tab + tên en Lunar New Year/Temple… · error+retry cục bộ). `npm run typecheck` sạch; `npm run build` sạch; `npm run lint:styles` **0 FAIL · 0 REFLEX · 0 WARN** (27 file). Lưu ý: smoke chrome ở ticket 04 giờ cần mock catalog (landing mount section) — mock dùng promise treo không resolve để tránh state update ngoài `act()`; hành vi loading/data/error chỉ test ở `MainContentSection.test.tsx`.
- **Gate sloplint đã xử lý:** (28a) bỏ `loading="lazy"` khỏi `img` — giai đoạn này `image_url` luôn null (placeholder), ảnh không thật mà lại bị lầm là LCP; (41) các bề mặt tối (`surface-raised`/`surface-well`) thêm `color` cùng rule cho văn bản.
