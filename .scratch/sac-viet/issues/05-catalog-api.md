# 05: Catalog API

**What to build:** API read-only trả catalog cấu trúc nội dung để landing hiển thị Nội dung chính: 3 danh mục (Ẩm thực · Văn hóa · Kiến trúc), mỗi danh mục đầy đủ nhóm con theo dải phân loại của spec với nhãn đa ngôn ngữ theo locale yêu cầu, mỗi nhóm con kèm item preview (slug, tên, tag chủ đề, ảnh placeholder `image_url`) cho những mục có dữ liệu. Cho phép client biết nhóm con nào trống (để hiện thẻ "Sắp cập nhật"). Trả lỗi chuẩn theo envelope; tham số locale sai → xử lý mềm (fallback) không crash.

**Blocked by:** 03

**Status:** ready-for-agent

- [x] API catalog trả đủ 3 danh mục + nhóm con, nhãn theo locale (mặc định `vi`)
- [x] Preview đủ thông tin (slug/tên/tag/ảnh placeholder) cho mục có dữ liệu; nhóm trống đánh dấu rõ
- [x] Test API: theo danh mục, theo locale, tham số sai → đúng envelope lỗi

**Ghi chú khi đóng:** Catalog API đi qua `server/src/content/`:
- **Route:** `GET /api/content/catalog?locale=vi` — đăng ký qua `bootCatalog(app)` trong `src/content/catalog.js` (pure `getCatalog(db, { locale })` tách rời để test/đỡ payload); mount ở `src/index.js` (`createApp({ …, boot: bootCatalog })`). Response envelope chuẩn `{ ok: true, data: { locale, categories } }`; route con chưa khai báo vẫn rơi vào handler 404/error chuẩn.
- **Taxonomy** (`src/content/taxonomy.js`): 3 danh mục theo §7.4 design — **Ẩm thực** (Món đường phố `street_food` · Món truyền thống `traditional_dish`) · **Văn hóa** (Phong tục `customs` · Lễ hội `traditional_festival` · Trang phục `traditional_costume`) · **Kiến trúc** (Công trình truyền thống `traditional_building` · Di tích `historical_site`). Key subgroup trùng `items.subgroup_key` để merge preview. Nhãn tab dùng **đầy đủ** "Công trình truyền thống" (wireframe viết tắt "CT truyền thống" do chỗ hẹp). Bất biến: mọi subgroup phải đủ label 6 locale — nếu LOCALES mở thêm mà quên bổ sung sẽ fail ngay khi import.
- **Nhãn đa ngôn ngữ:** label 5 ngôn ngữ (en/zh/ko/ja/fr) là dictionary chrome/taxonomy do agent soạn theo tiền lệ pho.js (chuẩn tối thiểu) — **chờ review cùng content-drafts** (giống phiên âm en/fr/ko); vi + en danh mục khớp client i18n chrome (§6.4).
- **Preview item:** `{ slug, name (theo locale), tags (items.tags, tag chủ đề theo `·`), image_url (nullable placeholder — chưa có ảnh thật), subgroup_label (nhãn con đầy đủ từ DB — card preview §7.4 hiện "Lễ hội truyền thống"/"Di tích lịch sử" còn tab subgroup ngắn "Lễ hội"/"Di tích") }`. Nhóm trống → `empty: true` + `items: []` (client vẽ 1 card "Sắp cập nhật" gộp theo R3-F4, US10).
- **Locale mềm:** `resolveLocale` trim + lower, chỉ nhận 6 mã; sai/thiếu → fallback `vi`, **không crash**; `data.locale` báo locale thực tế để client biết.
- **Kiểm chứng:** `test/catalog.test.js` 9 case — đủ 3 danh mục + dải subgroup §7.4; preview chỉ ở nhóm có dữ liệu + nhóm trống `empty` (US10); nhãn/tên theo locale (en: Cuisine · Festivals · Temple of Literature – Imperial Academy; zh: 河粉); locale sai (xx/vi-VN/zh-Hant/ENGLISH) → 200 ok fallback vi; thiếu locale → default vi; khoảng trắng quanh locale được trim (vẫn `en`); route con chưa có → envelope 404; DB rỗng → mọi nhóm empty không crash. **`npm test` 31/31 xanh** (22 cũ + 9 mới).
- **Verification live:** seed idempotent (items=3 · item_locales=18 …) rồi boot dev server — `/api/content/catalog` trả đúng 3 danh mục (Ẩm thực · Văn hóa · Kiến trúc), subgroup đúng dải, pho/tet/van-mieu đúng nhóm, `?locale=en` + `?locale=zz` đúng; đã dừng server.
