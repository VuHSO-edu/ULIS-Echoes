# 07: Item API

**What to build:** API read-only chi tiết mục theo slug + locale: tên + phiên âm (IPA/Pinyin/Romaji theo hệ chữ), bài viết 4 đoạn (Giới thiệu chung · Nguồn gốc/lịch sử · Đặc trưng & ý nghĩa văn hóa · Mẹo khi giới thiệu/trải nghiệm), bộ từ vựng 8–12 từ nhóm theo 4 bậc, subgroup/category, ảnh placeholder `image_url`. Slug không tồn tại → 404 theo envelope đúng chuẩn (US69 cho client xử lý). Locale sai → fallback về `vi`.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Chi tiết mục đủ 4 đoạn + từ vựng 4 bậc theo locale (US15–16, 57)
- [ ] Phiên âm theo đúng hệ chữ từng ngôn ngữ
- [ ] Slug sai → 404 envelope; locale sai → fallback `vi` (US69)
- [ ] Test API chi tiết: theo lang, theo slug, 404
