# 20: Search page `/search`

**What to build:** Trang kết quả tìm kiếm `/search?q=...`: nhóm kết quả Mục · Từ vựng · Kịch bản, từ khớp highlight (nền `accent-tint`, không đổi màu chữ), **chip ngôn ngữ** khớp (ví dụ [VI]) với tooltip "ngôn ngữ khớp"; dòng gợi ý "Có thể bạn muốn tìm «phở»?" khi không khớp chính xác. Mỗi nhóm hiển thị danh sách kết quả; click Mục → `/item/:slug`, từ vựng/script → điều hướng phù hợp (mở mục chứa nó). Tham số tìm kiếm sai/không q → xử lý mềm (hiển thị trạng thái rỗng rõ, không lỗi chết).

**Blocked by:** 19, 04

**Status:** done

- [x] Trang `/search?q=...` hiển thị nhóm Mục/Từ vựng/Kịch bản (US38)
- [x] Highlight từ khớp (`accent-tint` nền, không đổi màu chữ) + chip ngôn ngữ khớp (US62)
- [x] Dòng gợi ý "Có thể bạn muốn tìm «…»?" khi không khớp chính xác (US67)
- [x] Điều hướng đúng từ từng loại kết quả (Mục → item; từ vựng/script → mục chứa)
- [x] Empty state rõ; tham số lỗi không crash (US69)

**Ghi chú khi đóng:** (ticket 20 · US38/62/67 · design §9 — UI của search API 19; nền cho SearchBar/autocomplete 21)
- **`client/src/pages/SearchPage.tsx`** đọc `?q=` từ URL bằng `useSearchParams` + locale đang chọn (`i18n.resolvedLanguage`, đổi ngôn ngữ → refetch KHÔNG reload — US26); `useSearch(q, locale)` (giữ payload cũ khi reload — không flash; q rỗng → trạng thái rỗng sạch, không fetch — US69). 3 nhóm Mục · Từ vựng · Kịch bản; điều hướng: mục + từ vựng → `/item/:slug` (từ vựng mở mục CHỨA — `item_slug`), script → `/#script-library` (landing, hash-scroll nút đã có từ ticket 18).
- **Highlight dấu-insensitive (`client/src/lib/highlight.ts` + `components/search/Highlight.tsx`):** `foldWithOrigins` (NFD + gỡ combining marks + Đ/đ→d + GHÉP nguyên âm-dấu làm 1 đơn vị để map vị trí 1:1) → tìm khoảng khớp trên text đã fold rồi map VỀ vị trí gốc; `findHighlightRanges` thuần (test trực tiếp). Gõ "pho" bôi sáng được "Phở" (F32/US62).
- **Chip ngôn ngữ (`LangChip.tsx`):** [`VI`] badge non-interactive (span, F9-lang) + `title`/`aria-label` "ngôn ngữ khớp — VI" (không "vì: vi"); hiện mọi dòng kết quả theo `matched_locale` từng hit.
- **Gợi ý «…» (US67):** `data.suggestion.term` (thuật ngữ đúng dấu, server 19) → một Link "Có thể bạn muốn tìm «Phở»?" → `/search?q=Phở`. Chỉ hiện khi `has_exact=false` (có kết quả nhưng không khớp chính xác).
- **Dòng kết quả:** mục "Phở — Món truyền thống (Ẩm thực)" (`subgroup_label_vi` + `category_label` — server 19 bổ sung `subgroup_label_vi` vào hit sau commit); từ vựng song ngữ "Bánh phở · Rice noodle trong «Phở» /ʔɓajŋ̟˧˥ fɤː˧˩/"; script "Dẫn tour thực tế · đoạn nhắc …". `excerpt` (…) khi khớp bài viết/nội dung script (F9 snippet) + highlight.
- **Trạng thái (US69, §9):** chưa có q → nhắc nhập từ khóa; error lần đầu (chưa có kết quả) → block lỗi + retry cục bộ; error khi đã có KẾT QUẢ CŨ → toast lỗi + GIỮ kết quả (effect trong SearchPage); empty → "Chưa tìm thấy" + 3 gợi ý từ khóa thật (Phở · Tết · Văn Miếu) không bịa; loading lần đầu → skeleton 3 nhóm (không spinner trang).
- **i18n:** `search.*` đủ 6 locale (vi/en/zh/ko/ja/fr) — `resultsFor · groupItems/groupVocabulary/groupScripts · matchLang · inItem (chứa «{{name}}») · suggestion · emptyTitle/emptyHint/emptyPrompt · error/retry`. Ghi chú sloplint: GUILLEMET «» chỉ được đặt TRONG chuỗi i18n, không phải literal JSX trong `<Link>` (sloplint R63 cắt `{...}` expression → link còn literal `· « »` tận cùng bằng `»` → FAIL 63). `search.css` token-only, highlight `padding: 0 var(--space-3xs)`.
- **Kiểm chứng:** `client/src/lib/highlight.test.ts` (7 test thuần: fold/map vị trí/pho→Phở/mieu→Miếu/đ→d/nhiều khoảng/không khớp) + `client/src/pages/SearchPage.test.tsx` (11 test: 3 nhóm + điều hướng · highlight mark · chip [VI]/[EN] tooltip · từ vựng song ngữ · gợi ý «Phở» có/không · empty + gợi ý từ khóa · thiếu q không fetch · skeleton · error retry · đổi locale + toast giữ kết quả). Client **111/111 xanh**, tsc sạch, vite build ok, sloplint **0 FAIL** (WARN F7 auth.css là baseline cũ). Server **77/77** (thêm `subgroup_label_vi` trong search.js vẫn pass).
