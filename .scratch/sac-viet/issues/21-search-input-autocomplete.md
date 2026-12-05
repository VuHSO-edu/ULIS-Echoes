# 21: Search input + autocomplete

**What to build:** Thanh tìm kiếm ở Header và Hero với autocomplete: tối đa 6 gợi ý theo tiêu chí của Search API (dấu-insensitive, ưu tiên ngôn ngữ đang chọn); nhấn Enter khi chưa chọn gợi ý → `/search?q=<từ khóa>`; chọn 1 gợi ý → dẫn thẳng tới `/item/:slug` tương ứng (US38–39); nếu từ khóa không khớp chính xác → đưa cả gợi ý "Có thể bạn muốn tìm «…»?" vào dropdown. Không có khớp → dropdown trống/trạng thái rỗng rõ.

**Blocked by:** 19, 04

**Status:** done

- [x] Header + Hero có thanh tìm kiếm cùng hành vi autocomplete (US3)
- [x] ≤6 gợi ý, ưu tiên ngôn ngữ đang chọn, dấu-insensitive (US67)
- [x] Enter không chọn → `/search?q=`; chọn gợi ý → `/item/:slug` (US38–39)
- [x] Không khớp chính xác → có gợi ý "Có thể bạn muốn tìm «…»?" trong dropdown
- [x] Empty state rõ khi không có gợi ý

**Ghi chú khi đóng:** (ticket 21 · US3/38–39/67 · design §6.3 — SearchBar dùng chung; Hero sẽ mount ở ticket 25)
- **`client/src/components/search/SearchBar.tsx`** — pill 44px (sizing cũ của search-pill, tokens `--search-pill-*` giữ cho input auth) + popup dropdown. `useSearchSuggestions(query, locale, delay=300)` debounce → `fetchSearch(q, locale, { limit: 6 })` — server lo exact-first/dấu-insensitive/ưu tiên locale; abort khi đổi q/locale (không chồng kết quả).
- **Điều hướng:** Enter chưa chọn → `/search?q=…`; chọn gợi ý → `target` đã tính sẵn: item/từ vựng → `/item/:slug` (từ vựng mở mục chứa `item_slug`), script → `/#script-library`. Chỉ bàn phím ↑↓ chọn (aria-activedescendant) · Enter đi · Esc đóng; blur đóng (`.contains(relatedTarget)`); option giữ focus nhờ `onMouseDown preventDefault` để click không bị chặn.
- **`client/src/lib/search.ts`** thêm `buildSearchHints(data, limit=6)` — rải payload thành ≤6 hint phẳng MỤC → TỪ VỰNG → KỊCH BẢN (mỗi hint kèm `target/matchedLocale/exact/label`); `SEARCH_HINT_LIMIT=6`; `fetchSearch(q, locale, {limit, signal})` (SearchPage 20 đổi sang `{signal}`). `data.suggestion` khi `!has_exact` → thêm option "suggestion" cuối dropdown → `/search?q=<term đúng dấu>` (US67).
- **Trạng thái dropdown:** loading (role=status "Đang tìm gợi ý…") · error (role=alert "Không tải được kết quả…") · rỗng rõ ("Chưa có gợi ý phù hợp." — US69) — chỉ khi đã có query và mở. Giữ payload cũ khi đang reload (không flash).
- **Camera slot (ticket 22):** SearchBar nhận `onCameraClick`; chỉ render nút camera (icon `camera` đã có sẵn trong bộ icon) khi truyền — Header/Hero sẽ gắn popup ở 22. Header thay search-pill cũ bằng SearchBar (desktop + overlay menu mobile qua `onNavigate` đóng menu); Hero mount SearchBar khi đến 25.
- **A11y:** input `role=combobox` + `aria-expanded/controls/activedescendant/autocomplete=list`, listbox `role=option`/`aria-selected`; `enterKeyHint=search`; `autoComplete=off`.
- **CSS:** `search.css` — `.searchbar*` (pill 44px, popup dropdown **bóng thuần `--menu-shadow`, không viền** — theo mẫu lang-switch/login giữ sloplint F24 sạch; highlight mark `var(--accent-wash)` giữ màu chữ; đấu cách `space-between` giữa label-tag); responsive ≤1024 thu hẹp, ≤800 ẩn SearchBar header (`> .searchbar`) — overlay giữ. Bỏ `.search-pill` chết trong layout.css.
- **i18n:** `search.camera · hintList · hintLoading · noHints · tag.{vocabulary,script}` đủ 6 locale (vi/en/zh/ko/ja/fr); tái dùng `nav.search` (placeholder) + `search.suggestion/error`.
- **Kiểm chứng:** `client/src/lib/search.test.ts` (4 test: thứ tự 3 nhóm · target/matchedLocale/exact · giới hạn ≤6 · cắt + rỗng) + `client/src/components/search/SearchBar.test.tsx` (11 test: debounce+limit+3 nhóm+tag · highlight mark · chọn item/từ vựng → /item/:slug · Enter chưa chọn → /search · ↑↓+Enter · gợi ý «Phở» → /search?q=Phở · rỗng rõ · loading status · Esc đóng giữ từ khóa · camera slot có/không). Dùng `debounceDelay=0` + fireEvent (real timers). Client **126/126 xanh**, tsc sạch, vite build ok, sloplint **0 FAIL** (WARN F7 auth.css baseline). Server **77/77** (không đổi server ở ticket 21).
