# 30: 404 + polish + sweep

**What to build:** Trang **404 riêng** cho slug/route/tham số tìm kiếm sai — giữ header/footer + nút "Về trang chủ" (US69). Rà soát hoàn thiện toàn hệ thống: responsive sweep theo breakpoints ≤640/≤800/≤1024 (grid chồng column, nav burger, hit-target ≥48px coarse, không orphan); `sloplint` cho mọi file CSS/HTML (design §17: mọi gate Floor = điều kiện nhận code); **copy khóa verbatim** check (slogan, Bản A intro, CTA, trust chip US46, chuỗi lỗi/status 1-nguồn) không bị đổi chữ trong code (test copy lock); a11y cơ bản (focus-visible, reduced-motion, aria). Ghi chú thiếu sót còn lại cho phần sau (không thêm scope mới).

**Blocked by:** 04, 08

**Status:** done

- [x] Trang 404 riêng giữ header/footer + "Về trang chủ" cho mọi link sai (US69) — `*` route + NotFoundPage; slug sai `/item/:slug` đổ 404 (ItemPage.test)
- [x] Responsive đúng bảng breakpoint; mobile hit-target ≥48px; không orphan (title) — 3 mốc 1024/800/640; header controls 44px + min-height 48px coarse; `text-wrap: balance`
- [x] Chạy `sloplint` cho mọi CSS/HTML không còn lỗi (gate Floor trắng) — 0 FAIL / 1 WARN F7 baseline; test `uiSweep.test.ts`
- [x] Copy khóa lock đúng nguyên văn khắp code (test assert — Bản A, slogan, CTA, US46) — `copyLock.test.ts`
- [x] Focus-visible tức thì, reduced-motion tôn trọng (carousel tĩnh, flipcard không ép)
- [x] Liệt kê các điểm open còn lại rõ ràng (không tự mở scope mới) — `30-open.md`

**Sửa thêm (sweep phát hiện):** R6-F10 chỉ áp cho content link — chrome (brand · site-nav · btn) reset `:visited` trong layout.css (ticket 29 để sót, cascade phủ cả nav/logo/button).
