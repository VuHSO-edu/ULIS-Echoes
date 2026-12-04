# UI Blueprint & Copy Draft — Sắc Việt (v1, nháp)

> ⚠️ **Đã được thay thế bởi `docs/ui-design-v2.md`** (bản thiết kế UI/UX chi tiết). Giữ nguyên làm lịch sử — đừng dùng bản này làm nguồn triển khai.

> Bản nháp phục vụ tầng thiết kế + code. Tất cả chữ (FAQ/testimonial) là **placeholder soạn dựa trên spec**, chờ người dùng/giảng viên duyệt trước khi coi là chuẩn.
> Quyết định nền: accent **#E6335C** · logo **lá sen cách điệu** · 6 ngôn ngữ (nội dung đủ cả 6 cho 3 mục MVP) · dark/light (mặc định theo hệ thống) · popup login OTP 6 số.
> Nội dung mỗi mục: bài 250–400 từ, 4 đoạn cố định · từ vựng 8–12 từ chia 4 bậc có tiêu đề phụ · Script Library = 3 script "tổng" (150–250 từ/tình huống, bao trùm, viện dẫn Phở/Tết/Văn Miếu).
> **Tone of voice:** "hướng dẫn viên nhiệt tình" — chuẩn mực, đáng tin, ấm áp; áp dụng mọi chữ (bài viết, FAQ, button, toast, lỗi, testimonial).
> **Quy ước triển khai (round 12):** url sạch (`/` · `/search?q=` · `/my-library` · `/item/:slug`, lang ở localStorage) · ảnh = placeholder SVG cục bộ + slot `image_url` cho stock sau · comment mới nhất trước + load-more 10 · giới hạn độ dài (cmt 500, note 1000, thuật ngữ 80, bản dịch 200, ngữ cảnh 500) · avatar chữ cái đầu tự sinh · tên auto từ email (+ đổi được) · search exact-first + ưu tiên ngôn ngữ chọn.

---

## A. Layout chi tiết từng section

### A1. Header (cố định khi cuộn)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 🍀 [sen + "Sắc Việt"] · slogan ngắn   🔍 [Tìm...]▾ | Ẩm thực | Văn hóa | Kiến trúc   🌐VI▾ 🌙  [Đăng nhập] │
└──────────────────────────────────────────────────────────────────────────┘
```

- **3 vùng:** trái logo (40px, giữ nguyên khi cuộn) · giữa search + nav · phải tiện ích.
- **Search header:** gọn (~320px), Enter → `/search`, autocomplete nếu có gợi ý; icon kính.
- **Nav:** 3 mục, active state gạch chân accent; click → cuộn mượt tới section tương ứng.
- **Dropdown ngôn ngữ:** cờ + tên gốc; tick ✔ mục đang chọn; đóng khi click ngoài.
- **Theme toggle:** icon ☀️/🌙; mặc định theo hệ thống, lưu `localStorage`.
- **Nút Đăng nhập:** outline trước login; khi đã login → avatar + menu (Tài khoản / Ôn tập → `/my-library` / Đăng xuất).
- **Mobile (≤768px):** nav thu gọn burger + search bật qua overlay; logo vẫn hiện.

### A2. Hero

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Trust strip  [✓ Được kiểm duyệt bởi giảng viên ULIS]  [⏱ 60–80%] [82%] [78%]│
│                                                                            │
│   🍀 Sắc Việt — Tinh hoa ẩm thực & văn hóa Việt                            │
│   <intro Bản A: "Khám phá kho từ vựng... tất cả ở một nơi.">               │
│   ┌─────────────────────────────────────────────────────────┐              │
│   │  🔍  Tìm món ăn, phong tục, lễ hội, di tích...     [📷] │              │
│   └─────────────────────────────────────────────────────────┘              │
│   (là autocomplete khi gõ: 6 gợi ý tối đa, phím ↑↓ + Enter, Esc đóng)       │
│   [Khám phá ngay ⬇]   [Đồng hành cùng dự án]                               │
│   ▸ carousel 3 ảnh (Phở/Tết/Văn Miếu) ◀ ▶ ⏸  — ảnh rộng 100%, dot điều hướng│
└────────────────────────────────────────────────────────────────────────────┘
```

- **Trust strip** (chip nhỏ) nằm trên title; các con số có thể chạy hiệu ứng đếm khi scroll vào view.
- **Search lớn:** tròn bo lớn, placeholder tiếng Việt; icon 📷 bên phải.
- **CTA:** nút chính đặc accent, nút phụ outline (đều cuộn mượt).
- **Carousel:** auto-advance 5s, **bấm ⏸ dừng** (a11y), có nút ◀▶ + dấu chấm; hỗ trợ giảm chuyển động (reduced-motion) → thành ảnh tĩnh.

### A3. Section "Cách dùng" (3 bước)

```
[1 Tra cứu đúng nghĩa] ──→ [2 Học qua flipcard] ──→ [3 Tự tin thuyết minh]
  Số tròn, icon, tiêu đề, mô tả 1 dòng; 3 card ngang (2 hàng trên mobile).
```

### A4. Main Content — 3 danh mục

```
┌─ ẨM THỰC ───────────────────────────────────────────────┐
│ [Món đường phố] [Món truyền thống]   ← tabs nhóm con     │
│   ┌──────────┐                       (nhóm trống = "Sắp cập nhật")
│   │ 🍜 ảnh    │  Phở — Phở                                        │
│   │ [Món truyền thống]     → bấm mở /item/pho                    │
│   └──────────┘                                                   │
├─ VĂN HÓA ──── ... [Phong tục][Lễ hội][Trang phục] → Tết 🧧        │
├─ KIẾN TRÚC ── ... [Công trình truyền thống][Di tích] → Văn Miếu 🏛 │
└────────────────────────────────────────────────────────┘
```

- Mỗi danh mục là khối riêng: tiêu đề + tabs nhóm con → nội dung là grid card preview của các mục có dữ liệu.
- **Card preview:** ảnh (16:10), tag nhóm, tên tiếng Việt, icon nút loa nhỏ; nhóm không có dữ liệu hiện 1 card mờ "Sắp cập nhật".

### A5. Trang chi tiết — `/item/:slug`

```
┌───────────────────────────────────────────────────────────────┐
│ 🍜 PHỞ · Phở   (tabs ngôn ngữ: VIEN中文한국어日本語FR | 🔊)   │
│ ┌───────────────┬────────────────────────────────────────────┐ │
│ │ ảnh lớn 16:9  │ Bài viết 250–400 từ, 4 đoạn:              │ │
│ │ (placeholder) │  Giới thiệu · Nguồn gốc/lịch sử ·         │ │
│ │               │  Đặc trưng & ý nghĩa văn hóa · Mẹo dùng    │ │
│ └───────────────┴────────────────────────────────────────────┘ │
│ BỘ TỪ VỰNG (8–12 từ) — nhóm theo 4 bậc, mỗi bậc có tiêu đề phụ │
│   (1) Tên gọi & biến thể · (2) Nguyên liệu/thành phần          │
│   (3) Động từ/đặc tính chế biến · (4) Thuật ngữ văn hóa–kiến trúc│
│   → mỗi bậc là 1 hàng/grid flipcard (2–3 từ)                  │
└───────────────────────────────────────────────────────────────┘
```

- **Tabs ngôn ngữ** ở đầu (6 tab) — đổi tên + phiên âm + bài viết + từ vựng đồng bộ.
- **Audio** kế bên tên (phát tên mục).
- Thành phần: breadcrumb `Trang chủ / Ẩm thực / Phở`.

### A6. Flipcard (tại detail + flipcard demo trên landing)

```
Mặt trước                          Mặt sau
┌──────────┐  (lật 3D)            ┌──────────┐
│ 🍜 ảnh    │                      │ Phở *Phở*│
│ [Truyền ] │                      │ /fɤː/    │
│ thống   │  🔄 gợi ý lật        │ Giải thích ngắn 2-3 dòng │
│ PHỞ    │                      │ [💗] [📝] │
│ 🔊      │                      └──────────┘
└──────────┘
```
- Grid 3–4 cột (mobile 2), card 260px; click/tap lật; swipe chuyển card kế; Tab+Space/Enter trên desktop.
- Trên landing: **1 flipcard demo** lật được ngay (từ "Phở"), có nhãn "Dùng thử".

### A7. Script Library

```
[ Dẫn tour thực tế | Giới thiệu bàn ăn | Giao lưu văn hóa quốc tế ] ← tabs
┌──────────────────────────┬──────────────────────────┐
│ TIẾNG VIỆT (cột trái)    │ ENGLISH/… (cột phải)     │ ← song ngữ cạnh nhau
│ {đoạn văn bản}           │ {bản dịch tương ứng}     │
└──────────────────────────┴──────────────────────────┘
▶ Audio player  [⏯ 0:00/1:24]   [⬇ Tải PDF] [⬇ Tải Word] [💾 Bookmark]
```
- **Song ngữ:** 2 cột cạnh nhau; dropdown "biến thể ngôn ngữ" đổi cột phải (linh hoạt).
- **Audio:** thanh trình phát chuẩn; khi chưa có file → hiện thông báo "TTS đang được bật thử" thay vì lỗi.
- **Download:** sinh PDF/Word đúng nội dung 2 cột đang xem; Bookmark ghi vào `/my-library`.

### A8. Value Props · Community · Ratings · Testimonial · FAQ

- **Value Props:** 4 card (mỗi card icon + tiêu đề + mô tả theo SPEC story 49–52) — grid 4 cột/2 trên mobile.
- **Community:** list bài đề xuất (ảnh đại diện + tên SV + thuật ngữ + bản dịch + badges); dưới mỗi bài: khu comment (avatar + box + list) + nút ⬆ Upvote + huy hiệu "✓ ULIS"; nút chính "+ Đề xuất bản dịch mới".
- **Ratings:** thẻ lớn nền accent đỏ, "Mức hài lòng tổng thể / 4.9 / 5 sao"; 3 thẻ chỉ số kế bên.
- **Testimonial:** 3 card quote ngang.
- **FAQ:** accordion 6 câu (bấm mở/đóng, 1 mở tại thời điểm).

### A9. CTA form & Footer

```
ĐỒNG HÀNH CÙNG DỰ ÁN
[Họ và tên *] [Email liên hệ *]
[Vai trò ▾: Người dùng thử|Đóng góp nội dung|Kiểm tra bản dịch|HDV du lịch|Khác]
[Lời nhắn / Đề xuất]
        [Gửi]
Footer: © Sắc Việt | email • phone • [FB][Zalo][IG] | [Google Forms]
```

---

## B. FAQ — 6 câu (nháp, chờ duyệt)

1. **Bản dịch trên Sắc Việt có chuẩn không?**
   Nội dung do sinh viên chuyên ngành ngôn ngữ biên soạn, được cộng đồng bình chọn và **kiểm duyệt bởi giảng viên các khoa tại ULIS**. Đề xuất mới luôn hiển thị trạng thái "đang chờ rà soát" để bạn biết độ tin cậy.

2. **Sử dụng Sắc Việt có mất phí không?**
   Không. Truy cập, tìm kiếm, đọc nội dung và học flipcard đều miễn phí. Đăng nhập bằng email cũng miễn phí để mở các tính năng lưu trữ cá nhân.

3. **Hỗ trợ những ngôn ngữ nào?**
   Sáu ngôn ngữ: **tiếng Việt, tiếng Anh, tiếng Trung, tiếng Hàn, tiếng Nhật, tiếng Pháp** — kèm phiên âm IPA / Pinyin / Romaji theo từng ngôn ngữ.

4. **Sắc Việt phù hợp với ai?**
   Sinh viên ngôn ngữ, hướng dẫn viên du lịch, người học giao tiếp và khách quốc tế muốn hiểu đúng văn hóa – ẩm thực Việt trước khi đi tour, dẫn tour hoặc giới thiệu món ăn.

5. **Hiện có bao nhiêu nội dung?**
   Ở giai đoạn đầu, mỗi danh mục có 1 chủ đề tiêu biểu (Phở · Tết · Văn Miếu). Các nhóm còn lại hiển thị "Sắp cập nhật" và sẽ được mở rộng theo lộ trình.

6. **Làm sao đóng góp hoặc báo lỗi bản dịch?**
   Dùng nút "+ Đề xuất bản dịch mới", bình chọn/bình luận trực tiếp dưới bài, hoặc gửi qua **Google Forms** ở chân trang.

---

## C. Testimonial — 3 trích dẫn (nháp, chờ duyệt)

1. **"Trước đây tôi dịch tên món ăn toàn tra Google Dịch nên sai lung tung. Có Sắc Việt, tôi tra cả phiên âm chuẩn và cả câu giới thiệu món để dùng luôn khi nói."** — *Minh Anh, sinh viên Ngôn ngữ Anh, ULIS* — avatar placeholder.

2. **"Nhóm khách Trung Quốc thích nhất đoạn tôi giới thiệu Phở bằng tiếng Trung từ kịch bản mẫu. Tôi chỉnh giọng theo file nghe là dẫn tour tự tin hẳn."** — *Tuấn Kiệt, hướng dẫn viên du lịch* — avatar placeholder.

3. **"Tôi học tiếng Việt qua thẻ flipcard chủ đề Tết — vừa có chữ, có nghĩa, có phiên âm, lại hiểu được ý nghĩa văn hóa. Cách học này dễ nhớ hơn hẳn."** — *Yuna, du học sinh Hàn Quốc* — avatar placeholder.

*(Nội dung giả định minh họa — cần thay bằng lời thật trước khi công khai.)*

---

## D. Trạng thái từng component

| Component | Các trạng thái | Hành vi khi gặp |
|---|---|---|
| **SearchBar + Autocomplete** | idle · typing · loading · có kết quả · không kết quả · focus/Enter | typing → debounce 300ms + loading spinner; ↓↑+Enter chọn gợi ý; Esc đóng; rỗng → "Không tìm thấy…" |
| **Login Popup (OTP)** | bước 1 email · bước 2 mã · gửi lại (60s) · lỗi mã sai · hết hạn · thành công | sai mã → lỗi inline + cho nhập lại; `resend` đếm ngược; thành công → đóng popup + toast "Đã đăng nhập" |
| **Gating button** | khách bấm 💗/📝/⬇/💾/⬆/comment | chưa đăng nhập → mở **popup login**, giữ nguyên hành động để làm tiếp sau khi login |
| **Flipcard** | mặt trước · mặt sau · đang lật · (đã yêu thích) | lật 300ms 3D; sau lật hiện nút 💗/📝; đã lưu → tim đỏ + tooltip "Đã lưu" |
| **AudioButton** | ready · loading · playing · lỗi (chưa có file/TTS fail) | lỗi → toast "Âm thanh chưa sẵn sàng" (placeholder TTS), nút không treo |
| **Tabs ngôn ngữ** | active · hover | đổi tab → reload toàn bộ khối (tên/bài/từ vựng), giữ vị trí scroll |
| **ThemeToggle** | light · dark · theo hệ thống | chuyển ngay không flash; lưu lựa chọn; trả về hệ thống nếu chưa tự chọn |
| **Carousel** | playing · paused · reduced-motion | auto 5s; ⏸ dừng; reduced-motion → static ảnh đầu |
| **Upvote** | chưa vote · đã vote (đếm +1) · toggle | đã vote → icon đặc + số tăng; bấm lại bỏ vote (1 lượt/user) |
| **CommentBox** | rỗng · đang gõ · gửi · lỗi · list | gửi → append lên đầu kèm avatar; chủ sở hữu thấy nút xóa (confirm) |
| **SuggestionForm** | nhập · validate lỗi · gửi · thành công | bắt buộc: thuật ngữ + bản dịch + ngôn ngữ; thành công → toast + reset + hiện "Đang chờ rà soát" |
| **CTA Form** | nhập · validate · gửi · thành công | lỗi inline từng trường (bắt buộc/email); thành công → toast + reset form |
| **Download (PDF/Word)** | ready · generating · success | tạo file nội dung đang xem; thành công → tải file + toast |
| **Bookmark** | chưa lưu · đã lưu | đã lưu → icon đặc + nhắc "Đã thêm vào Ôn tập" |
| **Menu user** | guest → "Đăng nhập" / member → avatar + menu | menu gồm: Tài khoản · Ôn tập (/my-library) · Đăng xuất |

---

## E. Trạng thái "empty / loading / error" toàn trang

- **Loading:** skeleton cho hero/cards/list (không spinner toàn trang).
- **Empty:** danh mục trống → thẻ "Sắp cập nhật"; search 0 kết quả → khối "Không tìm thấy" + gợi ý; `/my-library` chưa có gì → empty state + nút dẫn về khám phá.
- **Error API:** toast lỗi + giữ nội dung cũ; nút retry cục bộ.
- **404:** trang chuyên dụng với logo + "Không tìm thấy trang" + nút về Trang chủ.

---

*Tài liệu nháp v1 — dùng làm nguồn cho tầng code và vẽ mockup. Mọi chữ FAQ/testimonial cần được chủ dự án + giảng viên duyệt trước khi công khai.*
