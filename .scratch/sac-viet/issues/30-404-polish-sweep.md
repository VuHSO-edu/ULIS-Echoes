# 30: 404 + polish + sweep

**What to build:** Trang **404 riêng** cho slug/route/tham số tìm kiếm sai — giữ header/footer + nút "Về trang chủ" (US69). Rà soát hoàn thiện toàn hệ thống: responsive sweep theo breakpoints ≤640/≤800/≤1024 (grid chồng column, nav burger, hit-target ≥48px coarse, không orphan); `sloplint` cho mọi file CSS/HTML (design §17: mọi gate Floor = điều kiện nhận code); **copy khóa verbatim** check (slogan, Bản A intro, CTA, trust chip US46, chuỗi lỗi/status 1-nguồn) không bị đổi chữ trong code (test copy lock); a11y cơ bản (focus-visible, reduced-motion, aria). Ghi chú thiếu sót còn lại cho phần sau (không thêm scope mới).

**Blocked by:** 04, 08

**Status:** ready-for-agent

- [ ] Trang 404 riêng giữ header/footer + "Về trang chủ" cho mọi link sai (US69)
- [ ] Responsive đúng bảng breakpoint; mobile hit-target ≥48px; không orphan (title)
- [ ] Chạy `sloplint` cho mọi CSS/HTML không còn lỗi (gate Floor trắng)
- [ ] Copy khóa lock đúng nguyên văn khắp code (test assert — Bản A, slogan, CTA, US46)
- [ ] Focus-visible tức thì, reduced-motion tôn trọng (carousel tĩnh, flipcard không ép)
- [ ] Liệt kê các điểm open còn lại rõ ràng (không tự mở scope mới)
