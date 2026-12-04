# 08: Item page `/item/:slug`

**What to build:** Trang chi tiết mục hoàn chỉnh: tabs 6 ngôn ngữ đổi đồng bộ toàn khối (tên/phiên âm/bài viết/từ vựng), giữ vị trí cuộn khi đổi tab; bài viết hiển thị đúng 4 đoạn cấu trúc; ảnh minh họa placeholder (type-at-scale cục bộ); bộ từ vựng nhóm theo 4 bậc có tiêu đề phụ; mỗi từ hiển thị theo ngôn ngữ đang chọn. Slug sai → chuyển tới trang 404 riêng giữ header/footer + nút "Về trang chủ" (US69).

**Blocked by:** 07, 04

**Status:** done

- [x] Tabs 6 ngôn ngữ đổi đồng bộ nội dung, giữ cuộn (US15)
- [x] Bài viết 4 đoạn đúng cấu trúc, đúng ngôn ngữ (US56)
- [x] Từ vựng 4 bậc kèm tiêu đề phụ (US57)
- [x] Ảnh placeholder type-at-scale hiển thị đúng chỗ
- [x] Slug không tồn tại → trang 404 riêng (giữ header/footer) (US69)

**Ghi chú khi đóng:** Trang `/item/:slug` ở `client/src/` (frontend-only, tải từ item API ticket 07):
- **Data layer:** `lib/item.ts` — types `ItemData` (slug · locale · name · phonetic · category/category_label theo locale · subgroup · tags · image_url · `sections[]` · `vocabulary[4]` kèm `tier_label`) + `fetchItem(slug, locale, signal)`. 404 server (`ok:false`) → axios reject → chuẩn hoá bằng `toApiError` ở hook.
- **Hook:** `hooks/useItem.ts` — mirror `useCatalog`: đổi locale → refetch GIỮ `data` cũ (không flash, không mất state/cuộn); đổi slug → xoá `data` về skeleton (item khác); `AbortController` huỷ request cũ; `notFound = error.code === 'NOT_FOUND'`.
- **Page** (`pages/ItemPage.tsx`): breadcrumb §8 → tabs 6 ngôn ngữ §6.10 pattern 1 (VI · EN · 中文 · 한국어 · 日本語 · FR, active = gạch chân 2px + accent-strong, không pill; keyboard Arrow◀▶ rô ving) → tiêu đề (H1 tên + phiên âm `--font-ipa` + loa) → ảnh slot 16:9 + bài 4 đoạn (prose 64ch · 1.65, số `01…04` aria-hidden) → bộ từ vựng 4 bậc dọc (H3 tiêu đề phụ + số bậc badge; mỗi từ = term · phiên âm · giải thích theo lang — MVP hiện mặt ngữ nghĩa, flipcard 3D + gating 💗/📝 là ticket sau).
- **Tabs = bộ chứa ngôn ngữ của TRANG** (đồng bộ i18n chung — trùng với dropdown header nên không lệch): click tab → `i18n.changeLanguage` → chrome + breadcrumb + nội dung đổi đồng bộ, KHÔNG navigate nên cuộn giữ nguyên (US15). Breadcrumb `Trang chủ / Ẩm thực / Phở` (Trang chủ từ chrome, nhãn danh mục + tên từ API theo locale).
- **Ảnh placeholder §5.3:** `data-slot="placeholder"` — tên mục serif to trên giấy (16:9), figcaption ngắn i18n; `data-slot="image"` khi có `image_url` thật.
- **Slug sai (US69):** `notFound` → `ItemPage` render `NotFoundPage` ngay trong `Layout` nên **giữ header/footer + nút "Về trang chủ"**. Loading: skeleton theo shape (breadcrumb/title/ảnh/bài/từ vựng) + role="status" (§12.1). Error khác 404: block lỗi + retry cục bộ, giữ layout (§12.3).
- **i18n:** namespace `item.*` thêm đủ 6 locale (breadcrumb · vocabularyTitle · vocabularyNote · imageCaption · loading · error · retry · tabAria).
- **CSS:** `styles/item.css` (đăng ký ở `main.tsx`) — token component, responsive ≤800 ảnh→bài + tabs scroll ngang, từ vựng auto-fit 2→1 cột. **sloplint 0/0/0**.
- **Kiểm chứng:** `pages/ItemPage.test.tsx` — **8 test xanh** (breadcrumb + 6 tabs + title/phiên âm + ảnh slot §5.3 · tabs EN đổi đồng bộ fetchItem('en') không navigate · bài đúng 4 đoạn · từ vựng 4 bậc tiêu đề phụ + từ theo lang · skeleton · 404 giữ header/footer + Về trang chủ · lỗi 500 → retry · đổi slug → refetch mới). `App.test.tsx` bổ sung mock `fetchItem` (never-resolve). Client tổng **24/24 xanh** (16 cũ + 8 mới) · typecheck sạch · build sạch · sloplint 0/0/0 · server vẫn 41/41.
