# 📝 Nội dung nháp — Sắc Việt (Bản draft chờ review)

> **Trạng thái:** TẤT CẢ là **NHÁP (draft)** do AI soạn theo spec + tone đã chốt — cần **bạn + giảng viên ULIS rà soát** trước khi seed vào DB.
> Tone mục tiêu: **"hướng dẫn viên nhiệt tình"** — chuẩn mực · đáng tin · ấm áp văn hóa, không khô khan.

---

## 📂 Cấu trúc & bản đồ file

```
docs/content-drafts/
├── README.md                      ← file này (bản đồ + checklist review)
├── items/
│   ├── pho.md                     # Ẩm thực — Món truyền thống (bài + từ vựng 4 bậc)
│   ├── tet.md                     # Văn hóa — Lễ hội truyền thống (bài + từ vựng 4 bậc)
│   └── van-mieu.md                # Kiến trúc — Di tích lịch sử (bài + từ vựng 4 bậc)
├── scripts/
│   ├── tour-guide.md              # Tình huống 1: Dẫn tour thực tế (150–250 từ)
│   ├── dining-table.md            # Tình huống 2: Giới thiệu bàn ăn (150–250 từ)
│   └── cultural-exchange.md       # Tình huống 3: Giao lưu văn hóa quốc tế (150–250 từ)
├── community-seed.md              # 3–5 bài đề xuất seed (bám 3 mục MVP) + comment mẫu
├── faq.md                         # 6 câu FAQ
└── testimonials.md                # 3 trích dẫn testimonial
```

## 🗺️ Quy ước từng mục (đã chốt ở spec)

| Tiêu chí | Quyết định |
|---|---|
| Bài viết mỗi mục | **250–400 từ · 4 đoạn cố định**: ① Giới thiệu · ② Nguồn gốc/lịch sử · ③ Đặc trưng & ý nghĩa văn hóa · ④ Mẹo khi giới thiệu/trải nghiệm |
| Ngôn ngữ | Đủ **6 ngôn ngữ**: vi · en · zh · ko · ja · fr (bài viết + từ vựng + script) |
| Phiên âm | IPA (vi/en/fr) · Pinyin (zh) · Romaji (ja) · romanization (ko) |
| Từ vựng | **8–12 từ/mục · 4 bậc cố định**: ① Tên gọi & biến thể · ② Nguyên liệu/thành phần · ③ Động từ/đặc tính chế biến · ④ Thuật ngữ văn hóa / kiến trúc — kèm giải thích ngắn |
| Script | **3 script "tổng"** (1/tình huống), **150–250 từ**, bao trùm văn hóa–ẩm thực Việt, viện dẫn Phở/Tết/Văn Miếu làm ví dụ |
| Community seed | Bám **3 mục MVP** (thuật ngữ Phở/Tết/Văn Miếu) |
| Giới hạn độ dài | thuật ngữ ≤ 80 ký tự · bản dịch ≤ 200 · ngữ cảnh ≤ 500 |

## ✅ Checklist khi bạn review

Với từng mục, đánh dấu trạng thái bằng cách sửa dòng trạng thái ở đầu file:

1. **Độ chính xác học thuật** — tên gọi, lịch sử, ngày tháng, địa danh có đúng không? (quan trọng nhất)
2. **Chất lượng bản dịch** — 5 bản dịch có tự nhiên, tôn trọng văn hóa đích không? Thuật ngữ có chuẩn không?
3. **Phiên âm** — IPA/Pinyin/Romaji/romanization có đúng không?
4. **Tone** — có "chuẩn mực + ấm áp" như quyết định không? Có chỗ nào khô khan học thuật hoặc bắt chước quá "cơ khí"?
5. **Giới hạn từ** — bài 250–400 từ, script 150–250 từ?
6. **Độ dài trường** — theo bảng quy ước trên.

**Cách ghi trạng thái review:**
```
> Trạng thái: ✏️ NHÁP — chờ review        (mặc định)
> Trạng thái: ✅ ĐÃ DUYỆT (ngày · người duyệt)
> Trạng thái: 🔧 CẦN SỬA — [ghi cụ thể chỗ nào]
```

Sau khi bạn duyệt xong file nào, tôi sẽ seed đúng dữ liệu đó vào DB (không sửa lại nội dung trái với bản duyệt).

---
> ⚠️ Bản thân văn bản bài viết cũng là nội dung hiển thị trên trang — mọi chỉnh sửa của bạn ở đây **sẽ là nội dung chính thức**, không bị AI ghi đè khi seed.
