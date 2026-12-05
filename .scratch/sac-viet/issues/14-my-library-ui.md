# 14: My Library UI `/my-library`

**What to build:** Trang `/my-library` (gated) với 3 tab: Danh sách yêu thích (từ vựng) · Ghi chú (notes) · Kịch bản đã lưu (bookmarks). Mỗi tab liệt kê dữ liệu của user từ Library API, cho phép quản lý 1-by-1: bỏ yêu thích, sửa/xóa ghi chú, bỏ bookmark. Hiển thị đối tượng tham chiếu (từ vựng/script với ngôn ngữ đang chọn). Trạng thái rỗng mỗi tab có thông báo rõ ràng. Ghim "truy cập khi có mạng" (không hứa offline thật — US53).

**Blocked by:** 13, 08

**Status:** done

- [x] 3 tab hoạt động, chỉ hiện khi đã đăng nhập (đúng gating) (US24)
- [x] Bỏ yêu thích / sửa-xóa note / bỏ bookmark từ giao diện, cập nhật ngay
- [x] Empty state từng tab rõ ràng
- [x] Ghi chú hiển thị/văn bản ≤1000 ký tự
- [x] Không có batch-select/sort/search-within ở MVP (đang chờ design)

**Ghi chú khi đóng:** Trang `/my-library` (ticket 14 · design §10), gated đúng US70/§7.7:
- **Gating:** guest (status ready) → popup login ngữ cảnh `library`, nội dung chặn, KHÔNG fetch Library API; member phục hồi session → vào trang, fetch 3 list. `useLibrary(locale, user)` có `user` là dep — session hết hạn giữa chừng (list trả 401) → trang mở lại popup, sau khi login xong user đổi reference → tự refetch.
- **3 tab** (Favorites · Notes · Bookmarks) — tablist underline 2px (pattern 1, giống ItemTabs): ARIA tablist/tab/tabpanel đúng, điều hướng ArrowLeft/Right vòng quanh + focus chuyển. Panel chỉ render tab đang mở. Liệt kê dữ liệu của user theo `locale` đang chọn (`fetchFavorites/fetchNotes/fetchBookmarks` song song, giữ payload cũ khi reload — không nhấp nháy; AbortController huỷ request cũ).
- **Quản lý 1-by-1, cập nhật ngay:** mutation KHÔNG refetch cả list — gọi API rồi patch state cục bộ (thành công gỡ row/lưu note ngay; lỗi ném `ApiError` → toast, dữ liệu giữ nguyên, editor note giữ inline error). Bỏ yêu thích (tim đậm, aria-label) · Sửa/Xóa ghi chú (editor INLINE tại row: textarea + bộ đếm `{{count}}/{{max}}` — đỏ khi quá 1000 + disable trống, validate client giống server "Ghi chú không được để trống" / "Ghi chú tối đa 1000 ký tự" — giữ nguyên trạng thái lỗi khi lỗi thật) · Bỏ bookmark. Xóa/sửa note làm `updated_at` đổi → row được sắp lại mới nhất trước (khớp server ORDER BY).
- **Hàng:** hairline (không card), from word `termVi` + từ/phiên âm theo locale (`term`/`phonetic`, font-ipa) + tên item nguồn (link `/item/:slug`) + icon hành động tròn 36px + aria-label (tooltip tĩnh thay bằng aria-label — nhất quán trang item hiện tại, không gắn tooltip hover có vấn đề touch).
- **Empty state TỪNG tab** đúng cú pháp §6.13 "cái gì trống · vì sao · 1 hành động" (Favorites/Notes/Bookmarks khác nhau) + CTA về `/`. Loading skeleton theo shape list; lỗi list → block lỗi + Thử lại cục bộ.
- **Bookmark:** row = title theo locale + chip tình huống (`scenarioLabelVi`) + bỏ bookmark; nút "mở kịch bản" hoãn sang ticket 18 (chưa có trang `/script/:slug`).
- **i18n:** namespace `library` thêm đủ 6 locale (vi/en/zh/ko/ja/fr); CSS `styles/library.css` đăng ký trong `main.tsx`.
- **Kiểm chứng:** `MyLibraryPage.test.tsx` viết lại — **16 test xanh** (gating guest/member · fetch theo locale + đổi ngôn ngữ refetch · 3 tab + keyboard · favorites: row/link item/bỏ tim cập nhật ngay/empty · notes: sửa inline lưu + validate trống & 1000 + xóa + empty · bookmarks: row/chip/bỏ bookmark + empty · skeleton · lỗi+retry). Sửa 1 bug thật khi làm test: `useLibrary` mutation `removeBookmark` tự shadow import cùng tên → tự đệ quy (RangeError); đã alias `api*` khi import. Toàn bộ client **75/75 xanh**, server **63/63 xanh**, `tsc` + `vite build` sạch.
