# UI · UX Design Spec v2 — Sắc Việt

**Trạng thái:** `ready-for-implement`
**Nguồn:** `SPEC.md` (ready-for-agent) · `landing_page.md` (bố cục 2.1→2.9) · `docs/ui-blueprint-v1.md` (được thay thế bởi bản này, giữ làm lịch sử).
**Quy trình:** lượt Vuhso Hallmark → deliverable là tài liệu thiết kế chi tiết (không phải bản code). Toàn bộ quyết định hình thức tuân Floor của Vuhso Hallmark; nơi copy khóa trong spec đi ngược một gate, ghi rõ và giữ chữ của người dùng.
**Phạm vi:** Landing (10 khối) + `/item/:slug` + `/search` + `/my-library` + auth OTP + trạng thái toàn trang.

> Thiết kế này là nguồn cho tầng code. Khi client được dựng, file `tokens.css` phải mở với **stamp** (dòng đầu: `/* Hallmark · theme: Sen Sắc (locked brand system, project spec) · pre-emit critique: P5 H4 E5 S4 R5 V5 · waive: — */`), sau đó là dòng critique, rồi `waive`/`answered` nếu phát sinh.

---

## Mục lục

1. [Design direction](#1-design-direction)
2. [Picks (các quyết định chốt)](#2-picks)
3. [Design tokens](#3-design-tokens)
4. [Layout system](#4-layout-system)
5. [Iconography & imagery](#5-iconography--imagery)
6. [Component library](#6-component-library)
7. [Landing — từng khối](#7-landing--từng-khối)
8. [Trang chi tiết `/item/:slug`](#8-trang-chi-tiết-itemslug)
9. [Trang tìm kiếm `/search`](#9-trang-tìm-kiếm-search)
10. [Trang `/my-library`](#10-trang-my-library)
11. [Auth: login OTP & gating](#11-auth-login-otp--gating)
12. [Trạng thái toàn trang: loading · empty · error · 404](#12-trạng-thái-toàn-trang)
13. [Motion & interaction](#13-motion--interaction)
14. [A11y](#14-a11y)
15. [Copy & voice](#15-copy--voice)
16. [Responsive](#16-responsive)
17. [Tuân thủ Vuhso Hallmark Floor](#17-tuân-thủ-vuhso-hallmark-floor)
18. [Handoff & material ask](#18-handoff--material-ask)

---

## 1. Design direction

### 1.1 Concept — "Sen Sắc": sen đỏ trên giấy ấm

Một website văn hóa – ẩm thực phải *đọc như một cuốn tạp chí văn hóa được in kỹ* chứ không như một dashboard. Quyết định hình thức:

- **Giấy ấm (warm paper):** nền là giấy ấm nhẹ (không đen tinh, không trắng tinh) — ám theo hue ấm. Toàn bộ nền tối ("dark") cũng là *mực trên giấy tối* chứ không phải đảo màu (opt-in, derived, không invert).
- **Một tín hiệu đỏ:** đỏ cán sen `#E6335C` là **accent-chỉ-là-tín-hiệu** (posture Restrained, dưới 5% viewport): `--color-accent-strong` cho fill nút + chữ nhỏ; `--color-accent` cho chữ LỚN, icon, con số nổi bật, focus ring, huy hiệu. Không fill nền khối lớn; band Ratings dùng giấy ấm + số accent (§7.8a). State active nav/tab/link = chữ nhỏ → `--color-accent-strong` + gạch chân (§6.4/§6.10 — F1).
- **Chữ là vật liệu:** platform bán chữ (từ vựng, phiên âm, bài viết, script). Vì thế typography là đòn bẩy chính: display serif ấm + thân humanist có đầy đủ dấu tiếng Việt.
- **Đường kẻ (hairline) là ngữ pháp:** section chia bằng giấy đổi mức (rub ladder), không bằng card-chồng-card; hairline thay cho bóng/viền nặng.
- **Giọng:** "hướng dẫn viên nhiệt tình" — chuẩn mực, ấm, không khô khan; áp dụng mọi chữ (copy §15).

### 1.2 Genre

**Editorial** (nền văn hóa tiêu dùng). Ảnh không dominate — không 2 section ảnh liên tiếp; phần giữa trang dựa vào Range: chữ lớn, con số, flipcard thật, table, form.

### 1.3 Signature (điều người dùng nhớ)

> **Flipcard Phở LIVE ngay trên landing** — mặt trước ảnh ấm + tên "Phở" + IPA `/fɤː/` + nút loa; lật ra 6 nghĩa của một từ theo ngôn ngữ đang chọn. Một control chạy thật chứng minh sản phẩm.
>
> + **Thanh tìm kiếm ở Hero là hành động chính** (Counter: công cụ là trung tâm).

Số liệu vẽ bằng chữ, không phải bằng vạch đếm (gate 82). Không có testimonial/logo dựng nếu người dùng chưa đưa.

### 1.4 Một ý tưởng mỗi màn hình (mapping)

| Màn hình | Một ý tưởng |
|---|---|
| Hero | "Tra chính xác, theo 6 thứ tiếng" — thanh tìm + tin cậy ULIS |
| Cách dùng | 3 bước đi từ tra → học → nói |
| Main Content | "1 mục tiêu biểu mỗi danh mục, còn lại Sắp cập nhật" |
| Flipcard demo | "thẻ từ tự lật, có phiên âm" |
| Script Library | "có sẵn kịch bản song ngữ để dùng, tải về được" |
| Value Props | 4 lý do dùng (thời gian, hồn văn hóa, tự tin, chuẩn học thuật) |
| Community | "cộng đồng đề xuất bản dịch, có kiểm duyệt ULIS" |
| Ratings · Testimonial · FAQ | "được tin cậy, được người thật nói, đỡ băn khoăn" |
| CTA form | "đồng hành cùng dự án" (một hành động duy nhất) |
| Footer | dấu ấn + kênh liên hệ |

---

## 2. Picks

**Vuhso Hallmark · v2.0.0 (deliverable: design spec)**

- **Shape** · Legend-Spread dọc trung tâm culture: Hero → Steps → Map (3 danh mục) → Live work (flipcard + script) → Reasons (4 card) → Community → Trust tail → Close (form đồng hành) · genre **editorial** · job: explore + learn + join (search là hành động, đăng ký đồng hành là close)
- **Theme** · **Sen Sắc** — hệ brand khóa trong `SPEC.md` (accent `#E6335C`, lá sen, tone ấm), nâng lên chuẩn Hallmark · posture **Restrained** · không deal theme trái hệ brand (deal: skipped — user's locked system wins)
- **Chrome** · nav: search-led bar (wordmark | search pill | 3 link | lang · theme · login), sticky 68px, giữ nguyên khi cuộn · footer: **mast** (wordmark lớn trên links) + credit ảnh
- **Hero** · posture **Stage** — text 6 cột (trust chip → H1 → 1 câu intro → search → 2 CTA), visual 6 cột = carousel 3 ảnh (có ⏸, hover/focus dừng, reduced-motion → tĩnh)
- **Signature** · flipcard Phở live ở khối Library, mặt sau 6 nghĩa; thanh tìm ở hero là counter action
- **Sections (landing)** · Header · Hero · Cách dùng (Steps) · Main Content (Switcher+Grid) · Flipcard demo (Split/Sw) · Script Library (Rows + 2 cột song ngữ) · Value Props (Bento) · Community (Index + controls) · Ratings (Figures/Band) + Testimonial (Grid) + FAQ (Rows) · CTA (Form) · Footer
- **Material** · real: tên/số liệu/từ vựng/script/FAQ/testimonial-draft từ spec; khóa: intro Bản A, slogan, CTA 2 nút · pictures: ảnh 3 mục = type-at-scale cục bộ → thay ảnh thật; carousel 3 ảnh library · absent: logo khách, quote thật, số liệu thật ngoài spec, link GForms, contact thật
- **Sweep** · bản này là doc: thay `sloplint` bằng §17 (bảng tuân thủ Floor) + pre-emit critique ở stamp

---

## 3. Design tokens

Tầng 1 **primitive** là nguồn; tầng 2 **semantic** là thứ component dùng; tầng 3 **component** định nghĩa tại section nơi component được đặc tả. Đây là khối CSS sẵn sàng cho `tokens.css` (đi kèm stamp khi code). Lưu ý: mọi màu dùng **OKLCH** làm nguồn; hex để tooling/fallback.

### 3.1 Màu — primitive (light)

```css
:root {
  /* giấy ấm */
  --color-paper-0: oklch(0.965 0.012 72);            /* #FBF6EE — nền trang */
  --color-paper-1: oklch(0.955 0.014 72);            /* #F8F1E7 — thẻ nổi */
  --color-paper-2: oklch(0.925 0.016 70);            /* #EFE5D8 — well inset (không viền) */
  --color-paper-3: oklch(0.905 0.018 68);            /* #E6D9CA — well đậm hơn */

  /* mực */
  --color-ink-900: oklch(0.235 0.014 62);            /* #2B211C — mực chính */
  --color-ink-700: oklch(0.42 0.018 60);             /* #5E5048 */
  --color-ink-500: oklch(0.49 0.02 58);              /* #6C5E55 — muted (5.8:1 giấy · 4.9:1 paper-2 — F2) */
  --color-ink-300: oklch(0.68 0.02 60);              /* #A39487 — soft; CHỈ trang trí/decor, KHÔNG cho chữ mang thông tin (2.73:1 fail — F1); mọi chữ cần ≥4.5 dùng ink-500 */
  --color-ink-200: oklch(0.75 0.018 62);             /* #BDB0A3 */

  /* đường kẻ */
  --color-rule:    oklch(0.87 0.016 66 / 0.9);       /* #E3D6C8 */
  --color-rule-strong: oklch(0.78 0.02 62);          /* #CDBFB0 */

  /* accent — đỏ cán sen (khóa #E6335C, hue ≈ 7)
     #E6335C là brand nhưng chỉ 3.91:1 trên giấy / 4.14:1 trên kem →
     CHỈ dùng cho chữ LỚN (≥3:1), icon, số nổi bật (F1 fix).
     State ACTIVE của nav/tab/link là CHỮ NHỎ mang thông tin vị trí →
     cũng dùng accent-strong (không accent — F1).
     accent-strong = biến thể tối hơn cùng hue → chữ NHỎ trên giấy + fill nút + active nhỏ (≥4.5:1). */
  --color-accent:         oklch(0.60 0.235 7);   /* #E6335C — brand; chữ LỚN/icon/decor */
  --color-accent-strong:  oklch(0.49 0.20 7);    /* #BE1F45 — 5.62:1 giấy · 5.96:1 kem · 4.86:1 paper-2 */
  --color-accent-press:   oklch(0.44 0.19 7);    /* #A6173A — hover/pressed của fill accent-strong */
  --color-accent-700:     oklch(0.53 0.23 9);    /* #BF1F47 hover/pressed (accent thường) */
  --color-accent-tint:    oklch(0.945 0.03 8);   /* #FBE3E9 wash */
  --color-accent-ink:     oklch(0.985 0.008 75); /* #FFFDFA text trên accent-strong */

  /* lá sen (thành công / đã kiểm duyệt) */
  --color-leaf:      oklch(0.52 0.13 152);           /* #256B45 — 5.46:1 trên leaf-tint (F4) */
  --color-leaf-ink:  oklch(0.985 0.008 120);         /* #F4FBF6 */
  --color-leaf-tint: oklch(0.955 0.035 152);         /* #E2F0E5 */

  /* sao / gold */
  --color-gold:      oklch(0.72 0.14 72);            /* #D9912C */
  --color-gold-tint: oklch(0.955 0.04 85);           /* #F8EBD1 */

  /* danger (lỗi form) */
  --color-danger:      oklch(0.55 0.19 25);          /* #B03A32 */
  --color-danger-tint: oklch(0.95 0.03 25);          /* #F9E3DF */

  /* focus ring — cùng hue accent, L chênh ≤5%, chroma 0.20 */
  --color-focus:         oklch(0.66 0.21 8);         /* #E3567B — trên giấy sáng (≥3:1) */
  --color-focus-strong:  oklch(0.55 0.16 8);         /* #C64774 — trên well paper-2 (3.70:1) / paper-3 (3.32:1) — F6 */
}
```

### 3.2 Màu — primitive (dark, derived — không invert)

```css
[data-theme="dark"] {
  --color-paper-0: oklch(0.145 0.012 55);            /* #1B1512 */
  --color-paper-1: oklch(0.185 0.014 55);            /* #241C18 */
  --color-paper-2: oklch(0.23 0.016 55);             /* #2D231E */
  --color-paper-3: oklch(0.27 0.018 55);             /* #362B25 */

  --color-ink-900: oklch(0.93 0.012 70);             /* #F3EAE1 */
  --color-ink-700: oklch(0.80 0.018 65);             /* #C3B6AA */
  --color-ink-500: oklch(0.68 0.02 62);              /* #9E9186 */
  --color-ink-300: oklch(0.56 0.02 62);              /* #7B6F66 — decor-only; 3.71:1 paper-0 / 3.43 paper-1 — không chữ thông tin (F1) */
  --color-ink-200: oklch(0.48 0.02 60);              /* #635950 */

  --color-rule:        oklch(0.30 0.016 55);         /* #3B2F29 */
  --color-rule-strong: oklch(0.40 0.018 58);         /* #4E4138 */

  --color-accent:         oklch(0.66 0.22 8);    /* #FF5275 — lớn/icon/active (5.78:1 vs paper-0) */
  --color-accent-strong:  oklch(0.72 0.21 8);    /* #FF6B8A — chữ nhỏ accent trên giấy tối */
  --color-accent-press:   oklch(0.58 0.20 8);    /* #D9294D — press; HOVER giữ fill #FF5275 (ink tối + #D9294D = 3.88 fail — F3) */
  --color-accent-700:     oklch(0.585 0.21 9);   /* #E03357 */
  --color-accent-tint:    oklch(0.26 0.05 8);    /* #38161E */
  --color-accent-ink:     oklch(0.18 0.02 55);   /* #26090F text trên accent sáng */

  --color-leaf:      oklch(0.64 0.13 152);           /* #5BA983 — 5.43:1 trên leaf-tint tối (F4) */
  --color-leaf-ink:  oklch(0.16 0.02 150);           /* #0C1F15 */
  --color-leaf-tint: oklch(0.26 0.05 152);           /* #16291E */

  --color-gold:      oklch(0.74 0.13 75);            /* #E0A53F */
  --color-gold-tint: oklch(0.27 0.05 75);            /* #33260F */

  --color-danger:      oklch(0.62 0.17 25);          /* #CE5F52 */
  --color-danger-tint: oklch(0.26 0.05 25);          /* #341B17 */

  --color-focus: oklch(0.72 0.20 8);                 /* #FF8BA1 */
}
```

Quy tắc:
- Không dùng đen/trắng tinh làm surface (7a) — mọi giấy/mực có hue ấm (chroma ≥ 0.012 / 0.014).
- Accent không bao giờ mang chữ xám; luôn có cặp `--color-accent-ink` (41).
- Chữ NHỎ (dưới ~24px/bold-18.66px) trên giấy và trên nút KHÔNG dùng `--color-accent` — dùng `--color-accent-strong` (≥4.5:1; F1). `--color-accent` chỉ ở chữ lớn/icon/decor (≥3:1).
- **State active của nav/tab/link là CHỮ NHỎ** — dùng `--color-accent-strong` + tín hiệu thứ 2 (gạch chân/weight), không dùng `--color-accent` (F1; not color-alone §14).
- Màu tông (tint) chỉ dùng làm wash — không bao giờ là định nghĩa của màu (alpha chỉ dành cho overlay/shadow).

### 3.3 Typography

- **2 family + 1 outlier:** display **Fraunces** (serif ấm editorial; fallback Georgia) · body **Be Vietnam Pro** (humanist, đủ dấu tiếng Việt) · outlier **Charis SIL / Doulos SIL** cho **phiên âm IPA/Pinyin/Romaji** (vai trò: transcription, không dùng chỗ khác).
- Kiểm tra glyph tiếng Việt của Fraunces khi cài; nếu thiếu → thay display bằng **Be Vietnam Pro 700** (hệ fallback trong stack).
- **CJK/KR/JP:** push-down qua system stack, chọn serif cho display theo ngôn ngữ (`:lang()`), body là sans system. Đây là fallback *bắt buộc bởi nội dung* chứ không tính là family thiết kế thêm.

```css
:root {
  --font-display: "Fraunces", "Be Vietnam Pro", Georgia, ui-serif, serif;
  --font-body:    "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif;
  --font-ipa:     "Charis SIL", "Doulos SIL", "Noto Sans", serif; /* chỉ phiên âm */

  --weight-body: 400;
  --weight-strong: 500;
  --weight-head: 700;
  /* ————— strict: 400/500/700; display dùng 700 ————— */
  font-synthesis: none;
}

:lang(zh)          { --font-display: "Songti SC","Noto Serif SC","Source Han Serif SC",serif; --font-body:"PingFang SC","Microsoft YaHei",sans-serif; }
:lang(ja)          { --font-display: "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif; --font-body:"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif; }
:lang(ko)          { --font-display: "Noto Serif KR","Source Han Serif K",serif; --font-body:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif; }
:lang(fr),:lang(en){ /* dùng stack chính */ }
```

**Thang chữ (1.25 · body 16px):**

| Role | Token | @1440 (clamp) | L/e · tracking |
|---|---|---|---|
| Hero H1 | `--text-display` | 76px · `clamp(38px, 6.5vw, 84px)` | 1.04 · -0.02em · `text-wrap: balance` |
| Statement | `--text-display-s` | 56px · `clamp(30px, 4.5vw, 60px)` | 1.08 · -0.02em |
| Section H2 | `--text-section` | 48px · `clamp(30px, 4vw, 52px)` | 1.1 · -0.015em |
| Item title H3 | `--text-title` | 26px | 1.2 |
| Lead (dòng dưới H) | `--text-lead` | 20px | 1.45 |
| Body | `--text-md` | 16px | 1.6 · measure 64ch |
| Label/meta/caption/th | `--text-sm` | 14px | 1.45 · sentence case · untracked |
| Micro (chips) | `--text-xs` | 13px | 1.4 |

Quy tắc: heads **một weight, một màu** (không từ nhấn italic/màu trong heading — 38i/38iii); stress bằng xuống dòng hoặc câu kế ở cỡ nhỏ hơn. Không all-caps, không justify. `text-wrap: pretty` cho body. Số so sánh dùng `tabular-nums` (F6‑tab — không nhầm F6 focus-strong, xem legend cuối §17). Label/caption/nav/tag = body face, nhỏ hơn một bậc, sentence case, không tracking (67). Phiên âm = serif transcription face, không bao giờ mono-caps trên label.

### 3.4 Spacing & radius

```css
:root {
  --space-3xs:2px; --space-2xs:4px; --space-xs:8px; --space-sm:12px;
  --space-md:16px; --space-lg:24px; --space-xl:40px; --space-2xl:64px;
  --space-3xl:96px; --space-4xl:144px;
  /* gaps section — trộn (59) */
  --section-gap-s:120px; --section-gap:144px; --section-gap-l:176px;

  --radius-s:6px;  /* chips, badge nhỏ */
  --radius-m:12px; /* input, dropdown, tab */
  --radius-l:18px; /* card, popup, panel */
  --radius-full:999px; /* pill / button primary */
  /* 1 bán kính mỗi cấp nesting, đồng tâm: inner = outer - padding */
}
```

**Shadow (1 shadow/surface, warm, có offset — không glow):**

```css
:root {
  --shadow-1: 0 1px 2px oklch(0.24 0.011 70 / 0.06);
  --shadow-2: 0 1px 2px oklch(0.24 0.011 70 / 0.06), 0 16px 40px oklch(0.24 0.011 70 / 0.12);
  --shadow-pop: 0 4px 12px oklch(0.20 0.012 70 / 0.18), 0 24px 64px oklch(0.20 0.012 70 / 0.22);
}
```

**Z-index (8 mức):** base 1 · raised 10 · dropdown 100 · sticky 200 · sticky-nav 300 · modal 400 · toast 500 · tooltip 600.

### 3.5 Motion tokens

```css
:root {
  --dur-micro:120ms; --dur-short:220ms; --dur-long:420ms;
  --ease-out: cubic-bezier(0.2, 0, 0, 1);      /* arrival */
  --ease-in: cubic-bezier(0.4, 0, 1, 1);       /* exit */
  --ease-in-out: cubic-bezier(0.33, 0, 0.25, 1); /* toggle */
  /* chỉ transform + opacity; không bounce; exit = 60–75% enter */
}
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition-duration: 0.01ms !important; }
}
```

### 3.6 Breakpoints & container

```css
:root {
  --bp-sm:640px; --bp-md:800px; --bp-lg:1024px; --bp-xl:1280px;
  --container: 1360px;               /* cap, centred — gutter lớn dần khi >1440 (44d) */
  --gutter: clamp(20px, 4vw, 60px);
  --grid-cols: 12;
  --gap-columns: 32px;
  --header-h: 68px;
}
```

---

## 4. Layout system

- **1 container, cap + centre:** `.container { width:min(100% - 2*var(--gutter), var(--container)); margin-inline:auto; }`. Mọi section: element ngoài giữ background + block padding, `.container` trong giữ width + chỉ `padding-inline`.
- **12 cột, gap 32px.** Mọi section đặt phần tử lên cột → cạnh trái thẳng hàng từ nav tới footer.
- **Surface ladder** (climb rung 1 lần mỗi seam, không lặp): whitespace → hairline → well tinted (paper-2, không viền) → card (viền **hoặc** shadow, không cả hai — F24). Không card-trong-card (4); sibling stats chia bằng hairline dọc/ngang, first/last không padding thừa.
- **Rhythm:** section phần bằng `--section-gap-{s/l}` trộn lẫn (59); band đổi giấy lấy `--section-gap-s`. Không 2 lần liên tiếp được chia theo cùng 1 cách.
- **Depth:** thang lightness; 1 shadow/surface tối đa.
- **`overflow-x: clip`** trên `html` và `body` (34); không bao giờ `hidden`.
- **Every section = head block + composition** (layout.md §4): head block H2 ≤6 từ → body full 10/12 cột có mass. Không bao giờ 2 section liền cùng skeleton head-then-block.

---

## 5. Iconography & imagery

### 5.1 Iconography

- **1 bộ icon SVG nội bộ** (stroke 1.5px, `currentColor`, 24px; glyph 16px theo ngữ cảnh): search, camera, heart, note, bookmark, download, play, pause, chevron-down/left/right/up, globe (ngôn ngữ), sun, moon, speaker, check, star, upvote (mũi lá sen), comment, quote, close (x), menu (burger), external, trash, edit, back.
- **Không emoji làm icon** (30a). Carousel ⏸ dùng icon pause SVG. Các placeholder trong blueprint cũ (🍀🔍📷🍜🌙) đều được thay bằng SVG.
- Icon trong nút: luôn kèm label hoặc `aria-label`; không đặt icon vào "coin" màu (F5) — huy hiệu là badge chữ, không phải coin icon.

### 5.2 Logo & favicon

- **Concept lá sen cách điệu** (khóa từ spec): 1 mark SVG stroke đơn giản (2–3 nét, hue accent) đặt **cạnh wordmark "Sắc Việt"** (body family weight 700), không đặt trong khung hình tròn màu (tránh icon-trong-coin). Favicon = mark trên nền `paper` ấm, 32/64px. OG image = 1200×630: nền giấy ấm + mark + wordmark + H1 hero (chữ thật, không phải ảnh chụp trình duyệt).

### 5.3 Imagery & slots (Material plan)

| Slot | Kích thước | Nội dung hiện tại | Sẽ thay bằng |
|---|---|---|---|
| Hero carousel (3) | 16:10 · 6 cột | type-at-scale cục bộ (Phở / Tết / Văn Miếu) | Ảnh food/culture library (Unsplash/Pexels, credit footer) |
| Card Phở | 16:10 | type-at-scale | Ảnh Phở thật |
| Card Tết | 16:10 | type-at-scale | Ảnh Tết/đào+bánh chưng/bao lì xì |
| Card Văn Miếu | 16:10 | type-at-scale | Ảnh Văn Miếu thật |
| Ảnh item detail | 16:9 | type-at-scale (3 mục) | như trên |
| Ảnh flipcard (mặt trước) | vuông–4:3 | type-at-scale | như trên |
| OG image | 1200×630 | sinh bởi CSS/brand | Ảnh thật khi có |
| 3 testimonial avatar | 96px | **trống (đúng luật: không dùng stock face — F9)** | Ảnh thật người nói, hoặc chỉ initial |

**Nguyên tắc:** placeholder là **type-at-scale** — chữ display serif lớn (tên mục: "Phở" · "Tết" · "Văn Miếu", Fraunces 700) trên giấy `paper-2`, đánh dấu `data-slot`. **Không vẽ chủ thể** (vẽ đối tượng là chạm gate 80 — F3), không khối gradient trống (81), không ảnh stock. Mọi ảnh library phải credit ở footer (76). Ảnh không vượt ~1/3 diện tích trang dưới hero (83); không 2 section ảnh liên tiếp. Không stock-face cho testimonial — avatar để trống, thay bằng initial (legal).

---

## 6. Component library

> Mọi component: **8 trạng thái** (default · hover · focus-visible · active · disabled · visited (nếu link) · loading · error/success theo từng loại). Chỉ `transform`/`opacity`. Hover = **1 tín hiệu** (11) — đổi màu hoặc nâng 1px, tác động lên **container**, không lên ảnh.
>
> **Visited (nếu link — R6-F10):** link đã thăm = `--color-ink-700` + giữ gạch chân (không accent-strong — tránh nhầm active/call-to-action; không làm mất phân biệt nav-tab active = accent-strong). Áp dụng cho link điều hướng ngoài: breadcrumb cuối cùng KHÔNG visited; tag/taxonomy Ẩm thực·Văn hóa·Kiến trúc = điều hướng, đánh visited khi đã mở trang tương ứng.
>
> Chú thích: trong các ASCII-wireframe bên dưới, ký tự 🔍📷💗📝🔊★ v.v. chỉ **vị trí icon SVG** (như §5.1); khi code phải dùng SVG, không dùng emoji.

### 6.1 Button

| Attribute | Quyết định |
|---|---|
| Cỡ | marketing 48px cao (hành động hero/CTA); app 36px với hit-target ≥44px (48px coarse) (39b). **2 cỡ, cách nhau ≥6px.** |
| Primary | nền `--color-accent-strong` (sáng) / `--color-accent` (dark), chữ `--color-accent-ink`, radius-full; **hover light → `--color-accent-press`; hover dark GIỮ fill `--color-accent` + ring/scale** (ink tối + #D9294D = 3.88 fail — F3); **1 nút filled-primary mỗi trang — duy nhất là hero "Khám phá ngay"** (§7.2); nút "Gửi" form và "+ Đề xuất" là outlined để không 2 primary (F5‑primary) |
| Secondary | outline (border `--color-rule-strong`) hoặc typographic (link), không bao giờ to hơn primary; hover → nền `paper-1` |
| Gating | riêng slot (không kiểu mới): mọi nút gating (tim, ghi chú, download, bookmark, upvote, comment, đề xuất) khi guest → mở popup login, **giữ nguyên hành động** để làm tiếp sau login |
| Focus-visible | outline `--color-focus`, instant (15), ≥3:1, `outline-offset: 2px`, không bao giờ fade-in |
| Disabled | `opacity .55` + `cursor: not-allowed` + `disabled` (3 kênh — 39a); submit enabled tới khi request bắt đầu |
| Label | động từ của hành động — **1 bảng chuẩn duy nhất ở §15** (không nhân đôi danh sách ở đây — R4-F3 · R6-F5) |

**Anatomy (đủ 8 state):**
```
[Primary]      nền accent · chữ on-accent · radius-full · 48px · hover nhấc 1px (nền đậm hơn, không scale)
[Secondary]    viền 1px rule-strong · chữ ink · hover nền paper-1
[Link button]  chữ ink, gạch chân qua ::after (offset ≤.25em) · hover màu accent-strong (chữ nhỏ — F1)
[Icon button]  48px vuông tròn · chỉ icon SVG + aria-label · focus ring
```

### 6.2 Input (text · email · select · textarea)

- Viền không đổi chiều rộng giữa các state; **focus ring là `outline`** (inset trên input), không đổi border (39a). Chiều cao input khớp button cạnh nó.
- Helper text: `min-height: 1lh`, luôn dành sẵn (F14). Error: `--color-danger` + viền 1px + message case, không giật layout — message thay helper.
- `name` + `autocomplete` + `type`/`inputmode` đúng; `<label>` hoặc `aria-label` mọi field; không block paste; failed submit focus field đầu lỗi.
- 16px chữ trên mobile (chống iOS zoom).

### 6.3 SearchBar + Autocomplete

```
┌───────────────────────────────────────────────┐
│ [🔍 svg] Nhập món ăn, phong tục, lễ hội…  [📷 svg camera] │
└───────────────────────────────────────────────┘
     ▾ autocomplete (max 6 gợi ý)
     [icon mục] Phở — Món truyền thống          (Ẩm thực)
     [icon mục] Tết Nguyên Đán — Lễ hội         (Văn hóa)
     …  kèm chip ngôn ngữ khớp nếu ≠ lang đang xem
     ► "Enter để tìm: «Phở»"     [seed nhắc — xem §9]
```
- **Trạng thái:** idle · typing (debounce 300ms + spinner) · có kết quả (≤6) · không kết quả ("Không tìm thấy…" + gợi ý) · focus/Enter. Matching **dấu-insensitive** (gõ "pho" → gợi ý "Phở" — F32).
- **Keyboard:** ↑↓ + Enter chọn gợi ý (đi thẳng `/item/:slug`), Enter không chọn → `/search?q=`, Esc đóng autocomplete.
- **Camera (image search):** bấm icon → popup chọn ảnh mẫu (3 ảnh Phở/Tết/Văn Miếu); chọn đúng → mở item; chọn ảnh không trong data → "Chưa có kết quả" + gợi ý tìm chữ; đóng ngoài/Esc (§6.15 popup). Đây là demo mẫu đúng spec US4–6.

### 6.4 Header / Nav (search-led bar)

- Sticky, cao 68px, `--z-sticky-nav`. Không hairline cố định dưới; khi scroll: paper blur + opacity (không đổi chiều cao).
- **Cấu trúc:** `[mark + Sắc Việt · slogan ngắn bắt buộc = "Tinh hoa ẩm thực & văn hóa Việt" (R6-F1)]  [search pill gọn ~320px]  [Ẩm thực · Văn hóa · Kiến trúc]  [VI▾] [🌓] [Đăng nhập]`.
- Nav 3 link: text body, 1 weight mọi state — **state = màu `--color-accent-strong` + gạch chân 2px** (chữ nhỏ cần ≥4.5:1 — F1; không nền fill, không pill mỗi link, không uppercase). Click → cuộn mượt tới section (active cuộn theo IntersectionObserver).
- Logo → home, `aria-label="Sắc Việt — trang chủ"`.
- **Mobile ≤800px:** nav 3 link thu gọn thành burger + panel; search thu về icon → overlay toàn màn.
- Ngôn ngữ: trigger "VI ▾" (icon globe + code hiện tại); menu dropdown ~220px, mỗi dòng native name + code: `Tiếng Việt (VI) · English (EN) · 中文 (中文) · 한국어 (KO) · 日本語 (JA) · Français (FR)` + tick mục đang chọn. Không flag emoji; đóng khi click ngoài/Esc.

### 6.5 Theme toggle

- Icon sun/moon (SVG), chuyển ngay không flash; mặc định theo `prefers-color-scheme`; tự chọn → lưu `localStorage`, set `data-theme`. **Tri-state tường minh (R3-F3, khác US14 on/off — xem §17):** segmented nhỏ `[Sáng] [Tối] [Theo hệ thống]` trong dropdown menu của header (hoặc chuỗi 3 nút) — mỗi state có glyph + aria-label riêng (`aria-pressed`) để không đoán state bằng 1 icon; không dùng toggle click-cycle light→dark→system (path-dependent, không nói được state).

### 6.6 Footer (mast)

- `--z-` base; ~240–400px. **Mast**: wordmark "Sắc Việt" lớn (display) trên, dưới là các khối link.
- Khối: **Khám phá** (Ẩm thực · Văn hóa · Kiến trúc) · **Dự án** (Đồng hành · Google Forms góp ý · FAQ) · **Liên hệ** (email · phone · Facebook · Zalo · Instagram) · dòng legal: `© Năm Sắc Việt` + credit ảnh library + "Nội dung là bản nháp chờ kiểm duyệt ULIS".
- Địa chỉ/số/Forms = **data-slot placeholder** (không bịa — §18). Footer links body weight.

### 6.7 Item preview card (main content)

```
┌─ 16:10 ảnh (slot) ────────────────────┐
│ tag: Món truyền thống        [🔊 nhỏ] │  ← tag = label (14px body, không global-label)
│                                      │
└──────────────────────────────────────┘
  Phở                     ← H3 26px
  /fɤː/ · Tên 6 ngôn ngữ nhỏ
```
- Ảnh chiếm ~2/3 card; hover: nâng 1px shadow, ảnh KHÔNG scale (11). Card = 1 viền hoặc 1 shadow (chọn shadow-1, không viền — F24). Tag không phải eyebrow (nó là taxonomy label legal). Card click → `/item/:slug`; loa nhỏ là nút riêng.
- **Card "Sắp cập nhật"** (nhóm trống): cùng cấu trúc nhưng ảnh = giấy `paper-2` + dòng *"Sắp cập nhật"* (chữ ink-500, không card mờ theo kiểu khác, không percentage opacity làm giảm read).

### 6.8 Flipcard

**Anatomy 2 mặt (grid vuông–4:3, liền nhau):**

```
MẶT TRƯỚC                        MẶT SAU (sau lật 3D)
┌──────────────────┐             ┌──────────────────┐
│ ảnh 4:3 (slot)    │             │ Phở             │
│ [tag chủ đề]      │             │ /fɤː/           │ ← font-ipa
│                  │  🔄 gợi ý    │ Giải thích ngắn  │
│ PHỞ   [🔊]       │             │ 2–3 dòng        │
└──────────────────┘             │ [💗] [📝 ghi chú] │
                                 └──────────────────┘
```
- **Lật:** click/tap = flip 3D thật: `rotateY(180deg)` + `transform-style: preserve-3d` + `backface-visibility: hidden`, 300ms `--ease-in-out` — không dùng kiểu animate chiều cao. Hint lật = **label chữ nhỏ "Lật thẻ" kèm icon xoay** ở góc (verb label — không icon-only, không "click here"); SR: card `role="button"` + `aria-pressed`, mặt sau `aria-hidden="true"` tới khi lật rồi ẩn mặt trước — không đọc 2 mặt cùng lúc (F11‑flipcard).
- **Keyboard:** Tab + Space/Enter lật (spec khóa); grid tab-index theo thứ tự đọc.
- **Swipe:** lướt ngang sang card kế tiếp (touch) + nút ◀▶ nếu >1 (Rail) — song song block Script Library.
- Mặt sau nút 💗/📝 là **gating** (§6.1 Gating). Trạng thái đã lưu: tim đặc accent + tooltip "Đã lưu vào Ôn tập".
- **Demo trên landing:** 1 flipcard Phở, chạy thật, nhãn "Dùng thử" (không cần login) — đây là Signature (§1.3).

### 6.9 Audio button & player

- **AudioButton** (tên mục, từ vựng): trạng thái ready · loading (spinner 150–300ms rồi hiện) · playing (icon pause, nền accent-tint) · lỗi → toast "Âm thanh chưa sẵn sàng" (placeholder TTS — Web Speech API `vi`), nút không treo.
- **AudioPlayer** (script): dạng thanh chuẩn `[▶ 0:00 / 1:24] [timeline] [− / + vol]`; khi chưa có file: hiện **"Bản phát âm mẫu (thử nghiệm)"** thay vì lỗi (bỏ jargon "TTS" — R4-F13). Thanh không tự động gây motion.

### 6.10 Tabs (4 bộ khác nhau, cùng pattern)

1. **Language tabs** (`/item/:slug`, script): `VI · EN · 中文 · 한국어 · 日本語 · FR`. Chữ native (label dòng-tab, legal). Active = gạch chân 2px + màu `--color-accent-strong` (chữ nhỏ — F1; không pill nền). Tab row scroll ngang khi tràn (không wrap).
2. **Subgroup tabs** (main content): `Món đường phố · Món truyền thống` v.v. dạng segmented (chips, active = accent-tint + viền rule-strong).
3. **Script type tabs**: `Dẫn tour thực tế · Giới thiệu bàn ăn · Giao lưu văn hóa quốc tế`.
4. **My-library tabs**: `Danh sách yêu thích · Ghi chú · Kịch bản đã lưu`.

Tabs = `role="tablist"` + kim phải, một keyboard enter/arrow; đổi tab reload khối, giữ vị trí scroll.

### 6.11 Carousel (hero)

- 3 ảnh, **auto 5s crossfade (opacity)** + **nút ⏸/▶ (SVG)** — pause bắt buộc (18), hover/focus → dừng tự động, reduced-motion → tĩnh ảnh đầu (bỏ auto). Dots ≥3 điều hướng + mũi tên ◀▶ (a11y: `aria-live` tắt khi dừng, caption per ảnh). Ảnh 6 cột 16:10, không có wash che chữ.

### 6.12 Badge / Chip / Huy hiệu

| Loại | Hình thức | Trạng thái |
|---|---|---|
| **Huy hiệu ULIS (chip verified)** | chip: icon check + chữ "Đã được Giảng viên ULIS kiểm duyệt" — nền `leaf-tint`, chữ `leaf`, radius-full | luôn hiện trên suggestion đã duyệt |
| **Đang chờ rà soát** | chip: chữ ink-500 + viền rule, không dot màu giả state | trên suggestion mới của user |
| **Tag taxonomy** (món truyền thống…) | label 13px, body face, sentence case, chữ ink-500 | trên card/flipcard |
| **Sắp cập nhật** | text chip on paper-2 | trên card nhóm trống |

Không dùng dot màu trang trí trước label (63); huy hiệu verified không dùng "coin" icon (F5) — icon + chữ trong 1 chip là được (không phải icon-only coin). **Chuỗi tin cậy thống nhất (R4-F2):** UI tự-author dùng đúng chuỗi badge trên (`Đã được Giảng viên ULIS kiểm duyệt` — mọi bề mặt cộng đồng); hero chip `Được kiểm duyệt bởi giảng viên ULIS` là **verbatim US46** (spec khóa) — giữ như khai báo §17, không thêm biến thể EN "ULIS verified".

### 6.13 Upvote · Comment · Suggestion (Community)

- **Upvote:** nút nhỏ (icon lá sen hướng lên + số), guest → gating popup; đã vote → icon đặc accent + số tăng, bấm lại toggle bỏ (1 lượt/user — spec). Hover container đổi màu, không scale.
- **Comment:** dưới suggestion — box gõ (textarea 2 dòng, avatar chữ đầu người dùng màu hash) + list mới nhất trên, load-more 10/lần "Xem thêm"; xóa comment của mình (icon trash, confirm). Giới hạn 500 ký tự + counter.
- **Suggestion card:** avatar initial + tên SV + thuật ngữ gốc (bold) + bản dịch + chip trạng thái + nút upvote + comment section. Layout `Index` (§7.7).

### 6.14 Toasts

- Stack góc dưới (base), `--z-toast`, `role="status"`/`alert` + `aria-live`. Chỉ dùng cho **kết quả vô hình** hoặc **lỗi** — hiệu ứng đã thấy không cần toast (16): thành công: "Đã lưu vào Ôn tập" (gating ẩn), "Đã gửi"; lỗi: lý do + cách xử lý, không "Oops", không "!". Vào 220ms, ở 4s, ra 160ms; loop không có.

### 6.15 Popup / Modal system

- **Modal login OTP** (§11) · **Popup image search** (grid 3 ảnh) · **Gating notice** (mở popup login với ngữ cảnh "Cần đăng nhập để lưu vào Ôn tập").
- Shared: overlay `paper-0` alpha .5 + blur nhẹ (không glow), panel `--shadow-pop`, radius-l, `--z-modal`, đóng Esc + click ngoài + nút ✕ (SVG); focus trap, `aria-modal="true"`, focus vào field đầu; vào 420ms `--ease-out`, ra 160ms. **Dialog tính là trang riêng** cho luật 1 primary (F4‑dialog) — popup chỉ có 1 primary.

### 6.16 Skeleton · Empty · Error (component mức nhỏ)

- **Loading:** skeleton theo shape (hero/card/list) — không spinner toàn trang; spinner nhỏ chỉ ở control.
- **Empty:** đúng cú pháp: *cái gì trống, vì sao nó được trống, 1 hành động* — không "Chưa có gì ở đây". Ví dụ `/my-library` rỗng → "Chưa lưu từ nào. Lưu tim trên thẻ từ vựng để ôn lại." + nút "Khám phá từ vựng".
- **Error API:** toast lỗi, giữ nội dung cũ, retry cục bộ trên block lỗi.
- **404** (§12.4).

### 6.17 Form "Đồng hành" (CTA)

```
[ Đồng hành cùng dự án ]        [ bên trái: head block + 2–4 fact ]
[Họ và tên  *…………]              · Miễn phí truy cập
[Email liên hệ *…………]            · Nội dung kiểm duyệt ULIS
[Vai trò ▾ 5 giá trị]            · 6 ngôn ngữ — chọn tình huống thật
[Lời nhắn / Đề xuất …]           [ tối đa 500 ký tự ]
            [ Gửi ]
```
- Form = `Form` composition (§7.9): fields 7 cột bên cạnh head+facts 5 cột; inputs 48px; **validation**: bắt buộc + email đúng → lỗi inline đầu field đầu; thành công → toast (endpoint `partners` có thật — spec) + reset. 5 giá trị Vai trò đúng spec. Nút **"Gửi" = outlined secondary** (filled-primary của trang đã thuộc hero — F5‑primary).
- Textarea max 500 + counter; `type="email"` auto-fill.

---

## 7. Landing — từng khối

> Mỗi khối ghi: **nội dung / composition / layout map / states / motion / responsive / a11y**. Composition dùng từ `layout.md`; nhịp section trộn `--section-gap-{s,l}` và 1 vài band đổi giấy — không lặp skeleton liền nhau.

### 7.1 Header (sticky)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [sen] Sắc Việt · "Tinh hoa ẩm thực & văn hóa Việt"   🔍 Tìm món, phong tục, lễ hội…  Ẩm thực  Văn hóa  Kiến trúc VI▾  🌓  [Đăng nhập] │
└──────────────────────────────────────────────────────────────────────────┘
```
- Đã đặc tả ở §6.4. **Slogan ngắn BẮT BUỘC cạnh wordmark = "Tinh hoa ẩm thực & văn hóa Việt"** (dòng nhỏ, **ink-500** — ink-300 2.73:1 không đạt chữ nhỏ, F1; chuỗi pin 1 nguồn ở §15 — R6-F1) — khớp US2 "thấy logo và slogan ở góc trái Header" (bỏ "không bắt buộc" — R4-F7); slogan đầy đủ không lặp ở hero (mỗi fact 1 lần — §17 F11), không làm hero 2 dòng chữ.
- Mouse: search pill ấm (`paper-1` + rule, focus outline). Đăng nhập = secondary nhỏ. Login xong → avatar initial + menu (Tài khoản · Ôn tập `/my-library` · Đăng xuất) — §11.4.
- **Responsive ≤800:** burger + overlay (nav 3 link + search pull + lang/theme đẩy xuống); ≤640: search icon-fold.

### 7.2 Hero (Stage; action = search)

```
┌────────────────────────────────────────────────────────────────────────┐
│ ✓ Được kiểm duyệt bởi giảng viên ULIS                          (chip live role=status) │
│                                                                        │
│   Tinh hoa Việt bằng sáu thứ tiếng                     ┌──────────────┐│
│   (intro Bản A, verbatim — 1 câu lead)                  │ ảnh 1 (16:10) ││
│   ┌──────────────────────────────────────────┐        │ ◀ • • ▶ ⏸    ││
│   │ 🔍 Tìm món ăn, phong tục, lễ hội…   [📷]│        └──────────────┘│
│   └──────────────────────────────────────────┘                        │
│   [Khám phá ngay]  [Đồng hành cùng dự án]                             │
└────────────────────────────────────────────────────────────────────────┘
```
**Quyết định:**
- Posture **Stage**: text 6 cột trái, visual (carousel) 6 cột phải — vì spec khóa carousel *trong hero* (US47) và search là counter action. Nền hero = paper, carousel là ảnh thật (library) — không wash.
- **Trust chip** đầu hero = `role="status"` live chip (legal theo gate 54/63 — nó mang thông tin kiểm duyệt thật từ spec). 3 con số **60–80% · 82% · 78%** đi **trong 4 Value Prop cards** (§7.6), KHÔNG lặp ở hero (69 — mỗi fact nói 1 lần).
- **H1:** "Tinh hoa Việt bằng sáu thứ tiếng" (7 token: tinh‑hoa‑Việt‑bằng‑sáu‑thứ‑tiếng — R4-F5) — display 76px, `text-wrap: balance`, ≤50 chars. H1 là visual headline; Bản A là body-role lead — không 2 cấp chữ chồng nhau.
  - *Nguồn H1 (F2‑H1):* copy **doc tự soạn** — không có trong SPEC/landing_page (đã grep) → §17 khai báo **doc-authored** + §18.2 chờ xác nhận client; phương án thay: câu con của Bản A khóa ("Tra đúng nghĩa, nghe chuẩn phát âm…") nếu client không duyệt H1 mới.
- **Intro = Bản A verbatim** (spec khóa — nguyên văn, kể cả dấu "–·—") làm lead ở `--text-lead` 20px:
  > "Khám phá kho từ vựng và thuyết minh văn hóa – ẩm thực Việt Nam trong 6 ngôn ngữ. Tra đúng nghĩa, nghe chuẩn phát âm, tự tin dẫn tour và giao lưu quốc tế — từ Phở, Tết cho tới Văn Miếu, tất cả ở một nơi."
  **để cuộn dòng tự nhiên (~5 dòng ở 6 cột), KHÔNG ép "2 dòng"** (F6‑intro: con số thật không chứa nổi); `lang=en` → hiện bản dịch EN **nguyên văn từ nguồn khóa** (§18.2 — repo chưa có chuỗi EN, cần người dùng cung cấp, không tự dịch — F10). Khi code đánh `copy: verbatim` (58).
- **Fold (44b):** budget 1280×800 (text 6 cột ≈ 570px): pad 24 + chip 32 + 20 + H1 (2 dòng @80) 160 + 20 + lead (5 dòng @29) 145 + 24 + search 56 + 20 + CTA 48 + 24 = **~573px < 720** — luôn thấy trong fold dưới header 68px. CTA 48px, khoảng thở tối thiểu. Không nhồi thêm text khi hero cao.
- **CTA:** khám phá (primary, scroll #cuisine), đồng hành (secondary, scroll #partner). Cả 2 scroll smooth, không arrow trong label (63).
- **Search hero** = SearchBar bản lớn (56px), autocomplete (§6.3).
- **Carousel** (§6.11): ảnh mặc định tĩnh ảnh 1 nếu reduced-motion; caption ngắn từng ảnh (Phở · Tết · Văn Miếu).
- **Motion:** entrance 1 settle 0.5s (fade + 8px rise, stagger chip→H1→search→CTAs), from visible default (62): `.js .hero-reveal { opacity: 0; translate: 0 8px }`, reduced-motion → end state instantly. **Không** parallax/starfield/autoplay carousel theo thói quen (đã có control).
- **Responsive:** ≤800 → text trên, carousel dưới (bỏ điều kiện cột), hero = chiều cao nội dung.

### 7.3 Cách dùng (Steps) — `--section-gap-l`

```
[1] Tra cứu đúng nghĩa      [2] Học qua flipcard      [3] Tự tin thuyết minh
    Số tròn 48px · tiêu đề · 1 dòng mô tả                (3 card ngang / 2 hàng mobile)
```
- `<ol>` thật, `counter()`, số tròn display font; **không** `01` overline (54). Tiêu đề 6 từ: "Tra cứu đúng nghĩa" / "Học với thẻ lật" / "Nói bằng sáu thứ tiếng" — bám spec nhưng tự nhiên. Dòng mô tả ≤10 từ.
- Steps hợp lệ vì đây là process người dùng thật đi qua (tra → học → nói) (layout §7).
- **Responsive:** 3→2 hàng (2+1); số vẫn to.

### 7.4 Main Content — 3 danh mục (Switcher + Grid)

```
ẨM THỰC                                  VĂN HÓA                 KIẾN TRÚC
[Món đường phố] [Món truyền thống]  ·  [Phong tục][Lễ hội][Trang phục]  ·  [CT truyền thống][Di tích]
┌───────────┐ ┌───────────┐              ┌───────────┐ ┌───────────┐    ┌───────────┐ ┌───────────┐
│ ảnh Phở   │ │ Sắp cập   │              │ ảnh Tết   │ │ Sắp cập   │    │ ảnh Văn   │ │ Sắp cập   │
│ Món truyền│ │ nhật      │              │ Lễ hội    │ │ nhật      │    │ Miếu      │ │ nhật      │
│ thống     │ │           │              │ truyền th│ │           │    │ Di tích   │ │           │
└───────────┘ └───────────┘              └───────────┘ └───────────┘    └───────────┘ └───────────┘
```
- **3 khối dọc theo cột danh mục** (not 3 section liền — cùng 1 section "3 danh mục"), mỗi khối: **H3 danh mục → subgroup tabs (segmented) → grid card preview** (§6.7). Nhóm trống = 1 card "Sắp cập nhật" (đúng spec US10).
- **Luật preview (R3-F4):** mỗi subgroup có nội dung hiện đúng 1 item thật; **mọi subgroup trống của cùng danh mục gộp thành 1 card "Sắp cập nhật" duy nhất (không link, không card "nav nhóm còn…", không sinh thêm card trống theo số tab)** → mỗi khối đồng nhất 2 cột như vẽ. Văn hóa 3 tabs nhưng chỉ 2 cột vì 2 subgroup trống gộp 1 status card.
- Là **Switcher**: bấm subgroup tab đổi item thật hiển thị (Phở ↔ món đường phố · Tết ↔ phong tục…). Mỗi khối hiện tối đa **2 cột: 1 item thật + 1 status "Sắp cập nhật" gộp** (R3-F4); nếu mọi subgroup cùng danh mục đều có nội dung → chỉ các item thật, không bao giờ vẽ 1 status card per tab ("nav nhóm còn…" đã bỏ).
- H3 danh mục kèm tên gốc EN nhỏ (Cuisine · Culture · Architecture) — là label taxonomial, không phải eyebrow.
- **Responsive:** ba khối xếp dọc (không cột 3), grid card 2 cột rồi 1 (F20 — tránh orphan cuối hàng).

### 7.5 Library — Flipcard demo + Script Library

**7.5a Flipcard demo (Split/Sw):**
```
[ Học từ với thẻ lật ]                 ┌──────────────────┐
  Một card từ vựng, lật được ngay         │ MẶT TRƯỚC Phở     │
  [Dùng thử thẻ] — nhãn nhỏ phụt ở card   │   [tag] · 🔊      │
                                         └──────────────────┘
                                         ┌──────────────────┐
                                         │ MẶT SAU Phở/fɤː/ │
                                         │ 6 nghĩa theo lang │
                                         └──────────────────┘
```
- Head block trái, card phải 4–5 cột (không cần ảnh thật — card ảnh slot). **Signature** ở đây (§1.3). Card thật, lật khi click; "Dùng thử" = chip nhỏ trên card (không phải scroll-cue).
- **Responsive:** card dưới text.

**7.5b Script Library (Rows + song ngữ 2 cột):**
```
[Dẫn tour thực tế | Giới thiệu bàn ăn | Giao lưu văn hóa quốc tế]   ← tabs 3 tình huống
┌─────────────────────────┬─────────────────────────┐
│ TIẾNG VIỆT              │ ENGLISH / theo lang     │
│ {script 150–250 từ}     │ {bản dịch tương ứng}    │
└─────────────────────────┴─────────────────────────┘
▶ 0:00 / 1:24   [⬇ Tải PDF] [⬇ Tải Word] [💾 Bookmark]
```
- **Song ngữ:** 2 cột cạnh nhau (Việt + ngôn ngữ đang chọn); dropdown "biến thể ngôn ngữ" đổi cột phải (linh hoạt). 3 script "tổng"/tình huống (spec khóa, không nhân 3/món) — nội dung từ `docs/content-drafts/scripts/*`.
- **Controls:** AudioPlayer (§6.9) · Download sinh **PDF/Word thật client-side** (jsPDF/docx) từ nội dung 2 cột đang xem · Bookmark → `/my-library` (spec: lưu danh sách online, **không** cam kết offline PWA — kỳ vọng đặt đúng). Download/Bookmark = gating.
- **Responsive:** 2 cột chồng 1 (đọc Việt rồi dịch), giữ tabs scroll ngang.
- **Motion:** audio playing = nút active + timeline; không loop.

### 7.6 Value Props (Bento, 4 card) — band đổi giấy `--section-gap-s`

```
┌─────────────────────────────┬─────────────────────────────┐
│ Tiết kiệm 60–80% thời gian   │ Truyền đúng hồn văn hóa     │ ← lead tile hơi to hơn
│ tra cứu                     │ 82% khó dịch tên món ·       │
│ (gom thuật ngữ 1 nơi…)      │ 78% khó giới thiệu di tích   │
├─────────────────────────────┼─────────────────────────────┤
│ Tự tin dẫn tour & giao lưu  │ An tâm về độ chuẩn ULIS      │
│ (script + file nghe)        │ (đã kiểm duyệt)              │
└─────────────────────────────┴─────────────────────────────┘
```
- **Bento 2×2** (8/4 + 4/8 sweet spot), lead tile hơi to hơn. Mỗi card: icon nhỏ + H3 + 1–2 dòng đúng nghĩa spec 49–52. **Số liệu = chữ tabular, to** ở 2 card đầu (82/78 dạng cặp dòng, không vạch đếm — 82; không lặp ở hero — 69).
- Card dùng giấy `paper-1` + hairline**hoặc** shadow-lite (không 2); icon không nằm coin màu (F5).
- **Responsive:** 2×2 → 1 cột (lead trước).

### 7.7 Community (Index + controls)

```
Cộng đồng đề xuất bản dịch                 [+ Đề xuất bản dịch mới]  ← secondary (filled-primary duy nhất của trang đã ở hero §7.2)
[av] Minh Anh · SV Ngôn ngữ Anh            [✓ Đã được Giảng viên ULIS kiểm duyệt]
     "nước béo" → "the rich golden fat cap of the broth"   [▲ 12]  [comment 2]
     └ 2 comment (mới nhất trước) · [Xem thêm 10] · [viết bình luận…]
──────────────────────── hairline ─────────────────────────────────
[av] Tuấn Kiệt · HDV                        [đang chờ rà soát]
     "mâm ngũ quả" → "오색 과일 상"  [▲ 2]  [comment 1]
     └ …
```
- **Index**: danh sách suggestion, mỗi dòng 72–120px, hairline giữa; avatar initial + tên + ngành hàng; chip trạng thái (§6.12); **upvote** + mở **comments** (collapse §6.13). Mới nhất trước, load-more 10.
- **Ví dụ wireframe = đúng seed** từ `docs/content-drafts/community-seed.md` (Nước béo · Xông đất · Bia tiến sĩ · Mâm ngũ quả) — không tự bịa thuật ngữ khác seed (R3-F5); khi code seed từ file đó.
- **"+ Đề xuất bản dịch mới"** = mở form modal 4 trường (thuật ngữ ≤80 · bản dịch ≤200 · ngôn ngữ đích · ngữ cảnh ≤500) — §11 gating; submit xong toast + card mới "đang chờ rà soát".
- Seed bám 3 mục MVP (từ `docs/content-drafts/community-seed.md`).
- **Responsive:** dòng chồng cột (avatar|tên trên, từ vựng giữa, actions dưới).

### 7.8 Ratings + Testimonial + FAQ

**7.8a Ratings (Figures trên band giấy ấm — chữ "thẻ đỏ" của spec reinterpreted):**
```
┌──────────── 4.9/5.0 ────────────┐   Giao diện dễ dùng 4.8
│ ★★★★★  Mức hài lòng tổng thể      │   Nội dung hữu ích 4.9
└─────────────────────────────────┘   Hỗ trợ đa ngôn ngữ 4.9
```
- Band = giấy ấm `paper-2` (well, không viền); số là điểm nhấn: figure chính "4.9/5.0" = `--text-display-s` tabular **màu `--color-accent`** (chữ lớn ≥3:1 trên paper-2 là 3.38 — hợp lệ) + label `ink-500` nhỏ (đã tối `#6C5E55` = 4.9:1 trên paper-2 — F2). 3 thẻ số: số display-s `ink-900`, hàng label `ink-500`, chia hairline dọc. **Không fill accent đỏ full-bleed**: fill đỏ fail contrast (kem 4.14:1 — F1), càng tệ với sao (F2), và kéo theo "posture Committed cho 1 band" không có trong chuẩn Hallmark (F4‑posture) → bỏ.
- **Reviews:** cong đồng tâm radius trên paper-2; sao = SVG `--color-gold` **trang trí trên giấy ấm** — thông tin nằm ở con số, không phụ thuộc vào màu sao; không bao giờ gold trên nền accent.

**7.8b Testimonial (Grid 3, `--section-gap`):**
- 3 quote, avatar = **initial chữ** (không stock-face — F9; không bịa ảnh thật — 46a). Nội dung test nháp từ `docs/content-drafts/testimonials.md` — **hiển thị đúng là bản nháp** (không phô "lời người thật" khi chưa duyệt; thêm dòng chú thích nhỏ khi MVP).
- Hanging punctuation pull-quote; chữ trong quote body face.

**7.8c FAQ (Rows):**
- Head block trái (1–4 cột) + rows phải (accordion 6 câu, `--ease-in-out` 240ms, 1 mở một lúc, icon chevron xoay). Nội dung từ `docs/content-drafts/faq.md`.
- **Responsive:** head trên, rows dưới.

### 7.9 CTA — Đồng hành cùng dự án (Form, band `--color-paper-2`)

```
Đồng hành cùng dự án
Một hành động: đăng ký tham gia phát triển nội dung.
[Họ và tên *][Email liên hệ *]  [Vai trò ▾]               Miễn phí · Kiểm duyệt ULIS ·
[Lời nhắn / Đề xuất]                     [Gửi]          6 ngôn ngữ
```
- §6.17. Close = hành động của job (join) chứ không phải email signup mặc định (85) — đây là form "đồng hành" spec khóa, có endpoint thật. Nút **"Gửi" outline (thứ cấp)** — filled-primary duy nhất của trang là hero (F5‑primary). Submit → toast + reset + focus tiêu đề nhờ vào a11y.

### 7.10 Footer (§6.6)

- Mast wordmark + 3 khối link + legal + credit ảnh. Không lặp CTA; không email field.

---

## 8. Trang chi tiết `/item/:slug`

> URL sạch: `/item/pho`, `/item/tet`, `/item/van-mieu` (slug). 404 nếu slug sai (§12.4). Header (search-led) giữ nguyên; không hero.

```
[Trang chủ / Ẩm thực / Phở]      ← breadcrumb (không wrap, body face)
VI EN 中文 한국어 日本語 FR   🔊   ← language tabs + audio tên mục (gating-free)
─────────────────────────────────────────────────────────────────
┌────────────── ảnh 16:9 (slot) ──────────────┬─ 1. Giới thiệu chung ─┐
│  Phở · Phở                                  │ 2. Nguồn gốc / lịch sử │
│  16:10 → 16:9 crop; caption ngắn            │ 3. Đặc trưng & ý nghĩa │
└─────────────────────────────────────────────┤    văn hóa            │
                                              │ 4. Mẹo giới thiệu     │
                                              └───────────────────────┘
BỘ TỪ VỰNG — 4 bậc
(1) Tên gọi & biến thể ··· ···          (2) Nguyên liệu/thành phần ··· ···
(3) Động từ/đặc tính chế biến ···       (4) Thuật ngữ văn hóa–kiến trúc ···
      mỗi bậc = hàng flipcard (2–3 card) — §6.8, có nút ◀▶ nếu lướt
```

**Quyết định:**
- **Breadcrumb:** `Trang chủ / Ẩm thực / Phở` (tên theo lang đang chọn; breadcrumb không bọc — 49b).
- **Language tabs** ở ngay dưới breadcrumb: đổi tab → đổi toàn bộ khối (tên + IPA + bài + từ vựng + script-related), giữ vị trí scroll, `aria-label` tab. Tên 6 ngôn ngữ hiển thị: hàng "tên gốc + tên theo lang" (Phở · Phở · 河粉 · pho (펀) · フォー · Phở).
- **Bài viết 250–400 từ, 4 đoạn cố định** (spec khóa, từ `docs/content-drafts/items/*.md`). Cấu trúc: ảnh trái, bài phải (hoặc ảnh to trước, bài 2 cột). Prose measure 64ch, line-height 1.65.
- **Audio button** cạnh tên (đọc tên mục) — §6.9.
- **Vocabulary:** nhóm 4 bậc, mỗi bậc tiêu đề phụ H3 + hàng flipcard (Rail 3–4 / 2 trên mobile). Flipcard đầy đủ §6.8 với nút 💗/📝 (gating). 8–12 từ/mục.
- **Trạng thái:** skeleton item (hình + bài + hàng flipcard) khi load; 404 slug sai; error API giữ layout + retry cục bộ.
- **Responsive:** ảnh→bài (đảo text sau ảnh), 4 bậc xếp dọc, flipcard 2 rồi 1 cột.

---

## 9. Trang tìm kiếm `/search`

> `GET /search?q=…` từ header search bar (Enter) hoặc đề xuất autocomplete mở thẳng item.

```
 Kết quả cho "Phở"                        [lọc ngôn ngữ: VI]
── MỤC ────────────────────────────────
  Phở — Món truyền thống (Ẩm thực)   [VI]  → /item/pho
── TỪ VỰNG ───────────────────────────
  phở · pho (EN) /fɤː/  trong "Phở"     [VI]
  bánh phở · rice noodle sheet (EN)    [VI]
── KỊCH BẢN ──────────────────────────
  Dẫn tour thực tế — đoạn nhắc Phở…    [VI]
  (3 nhóm, exact-first + dấu-insensitive, ưu tiên lang đang chọn, vẫn hiện lang khác + chip ngôn ngữ)
```

**Quyết định:**
- **3 nhóm**: Mục · Từ vựng · Kịch bản, mỗi nhóm tiêu đề + rows (Index). **Exact-first** rồi khớp gần (spec khóa); **matching dấu-insensitive** (gõ "pho" vẫn ra "phở"); nếu không có exact → thêm dòng "Có thể bạn muốn tìm «phở»?" (F32). Ưu tiên ngôn ngữ đang chọn, vẫn trả lang khác kèm **chip ngôn ngữ** `[VI]` với tooltip "ngôn ngữ khớp" (F9‑lang — không dùng "vì: vi").
- **Highlight:** từ khớp được highlight (nền `accent-tint`, không đổi màu chữ — read giữ).
- **Empty:** "Chưa tìm thấy «xyz»" + 2–3 gợi ý từ khóa (Phở · Tết · Văn Miếu) + camera popup nhắc. **Error:** toast + giữ nguyên kết quả cũ.
- **Loading:** skeleton 3 nhóm (không spinner trang).
- Enter từ header luôn đi `/search`; autocomplete chọn → `/item/:slug` trực tiếp (US38/39).

---

## 10. Trang `/my-library` (gated)

> Truy cập khi chưa login → **redirect modal login** (không hiển thị nội dung). Nội dung từ API `library` (favorites · notes · bookmarks).

```
 Tài khoản của bạn                 [minhanh ▾] (đổi tên hiển thị trong menu)
 [Danh sách yêu thích | Ghi chú | Kịch bản đã lưu]
────────────────────────────────────────────
 tương ứng tab: list rows (item từ vựng + nút xóa ❤️; note + xóa/sửa; script + mở/tháo bookmark)
```

**Quyết định:**
- **3 tab** (§6.10 tab 4): Favorites (từ vựng, mỗi row: từ + IPA + tên item + tháo tim) · Notes (note + item nguồn + sửa/xóa, ≤1000 ký tự) · Bookmarks (script + tình huống + ngôn ngữ + mở).
- Mỗi row = hairline; action icon + tooltip ("Đã lưu" khi thêm ở nơi khác — toast §6.14).
- **Empty state** mỗi tab (≠ nhau — không cùng câu lặp 3 tab): Favorites: "Chưa lưu từ nào. Tim trên thẻ từ vựng sẽ đưa từ về đây." + "Khám phá từ vựng"; Notes: tương tự; Bookmarks: "Chưa lưu kịch bản nào…".
- **Header gated**: cần login — nếu guest, mở modal login (§11.3), sau login quay lại tab.

---

## 11. Auth: login OTP & gating

### 11.1 Login popup (modal §6.15, 2 bước)

**Bước 1 — email:**
```
Đăng nhập bằng email
Mã 6 số sẽ được gửi tới hộp thư của bạn (hết hạn 10 phút).
[Email của bạn ________________]
        [Gửi mã]
[← Dùng thử nhanh (dev)]          ← link nhỏ, chỉ hiện khi NODE_ENV=development
```
- Validate email (inline, focus field đầu); button "Gửi mã" disabled tới khi email hợp lệ.

**Bước 2 — OTP:**
```
Đăng nhập bằng email
Nhập mã 6 số gửi tới a***@example.com            (mã hết hạn 10 phút)
[ _ ] [ _ ] [ _ ] [ _ ] [ _ ] [ _ ]    ← 6 ô, mỗi ô 1 số, inputmode="numeric",
                                          cho phép PASTE, tự nhảy ô kế,
                                          submit khi đủ 6 (spec) NHƯNG vẫn có [Xác nhận]
[Mã không đúng, hãy thử lại]  (nếu lỗi — 1 chuỗi §15)   ✕
          [Xác nhận]
   Chưa nhận được mã? Kiểm tra hộp thư rác · [Gửi lại sau 60s]   ← 1 dòng gộp, luôn hiển thị (R4-F8); "Gửi lại sau 60s" = inline link (R6-F6)
```
- Ô tự nhận khi đủ 6 (spec khóa §Implementation), keyboard 1 ô = 1 digit, lỗi → inline "Mã không đúng, hãy thử lại" + giữ input; hết hạn → toast "Mã hết hạn, gửi lại"; resend = **inline link "Gửi lại sau 60s"** (đếm ngược 60s, disabled; label chính là "Gửi lại mã" — §15, R6-F6).
- **Lối thoát + paste + phục hồi (F13‑otp/F16):** dòng "Chưa nhận được mã? Kiểm tra hộp thư rác · gửi lại sau 60s" luôn hiển thị ở bước 2. Mỗi ô `inputmode="numeric"`, hỗ trợ **paste cả 6 số**, auto-nhảy giữ refocus; auto-submit khi đủ 6 nhưng **giữ nút [Xác nhận]** để phòng lỗi số cuối. Nếu reload/đóng giữa chừng: không bắt nhập lại từ đầu — server giữ OTP + email tới khi hết hạn, UI mở lại ở bước 2 với email đã điền và bộ đếm resend đúng.
- Thành công → đóng popup + toast "Đã đăng nhập" + (nếu gating) tiếp tục hành động đang dở.

### 11.2 Gating (mọi nút gated)

- Mọi `[💗] [📝] [⬇ PDF/Word] [💾] [▲ upvote] [comment] [+ đề xuất] [my-library]`: guest → mở **modal login với ngữ cảnh** ("Cần đăng nhập để lưu vào Ôn tập" / "…để tải kịch bản" / "…để bình chọn"). Sau đăng nhập: **thực thi hành động đang dở** (retain intent). Không làm gì thêm khi guest.

### 11.3 User menu

- Guest: header "Đăng nhập" (secondary). Member: **avatar initial** (màu theo hash, 32px, border) + dropdown: `Tên hiển thị` (tự sinh từ phần trước @, đổi được trong menu) · **Tài khoản** · **Ôn tập** → `/my-library` · **Đăng xuất**. Escape/click ngoài đóng.

### 11.4 Demo user

- Endpoint `login-demo` chỉ ở dev (spec); nút nhỏ ở giao diện modal bước 1 (ẩn production). Login demo → toast "Đã đăng nhập tài khoản dùng thử".

---

## 12. Trạng thái toàn trang

### 12.1 Loading

- Skeleton theo shape (hero/card/list/flipcard) — không spinner toàn trang (spec). Spinner nhỏ trong control sau 150–300ms, hiện tối thiểu 300ms, "Đang tải…" khi >2s.

### 12.2 Empty

- Cú pháp: *cái gì + vì sao + 1 hành động* (§6.16). Mỗi empty state ở nơi khác nhau dùng câu khác nhau (không copy-paste).

### 12.3 Error API

- Toast lỗi với lý do + giữ nội dung cũ; nút retry cục bộ ở block lỗi; không số 0 toàn trang.

### 12.4 404 (trang riêng)

```
                    [sen mark]
                     Không tìm thấy trang
              Trang bạn tìm không tồn tại hoặc đã đổi chỗ.
                    [Về trang chủ]  (primary)
```
- Dùng cho slug/item sai, route sai, tham số search sai — trả 404 mềm; nút về trang chủ; giữ header/footer.

---

## 13. Motion & interaction

**Chỉ `transform` + `opacity`** (10a); không `width/height/top/left/margin/padding`.

| Động tác | Kỹ thuật | Duration · ease |
|---|---|---|
| Hover nút/card | màu; nâng 1px | 120ms · `--ease-out` |
| Focus ring | xuất hiện tức thì | 0ms (15) |
| Dropdown/menu/tooltip | slide 6px + fade | 220ms (tooltip hover 800–1000ms, focus 0 — 17) |
| Dropdown mở | fade + scale .98→1 | 220ms |
| Modal | fade + 8px rise | vào 420ms · ra 160ms |
| Accordion FAQ | nội dung hiện bằng `opacity` + 2px slide; chiều cao đổi tức thì (không animate height — 10a) | 240ms `--ease-in-out` |
| Flipcard | rotateY 180 (preserve-3d) | 300ms |
| Carousel | crossfade opacity 2 ảnh chồng | 500ms · auto 5s + pause |
| Reveal hero (1 lần/trang) | fade + 8px rise, stagger 60ms | tổng 0.5s · `--ease-out` |
| Toast | slide-up + fade | 220ms vào · ở 4s · 160ms ra |
| Skeleton | shimmer chạy | 1.6s · `linear` (loader) |

- **Exit = 60–75% enter.** Không bounce/scale. Không parallax, không custom cursor, không marquee không pause, không `will-change` cả class, không pulse dot. **Loop >5s luôn có pause control** (carousel có ⏸; skeleton là loader được phép).
- **Reduced motion:** mọi cái trên thành tĩnh/end-state ngay; reveal hiện luôn; carousel tĩnh ảnh 1; vẫn giữ `.keep-motion` cho micro 150ms nếu cần.
- **One reveal per page** (hero entrance); nội dung **visible by default** nếu script chết (62 — `.js` scope).

---

## 14. A11y

- `html lang` theo ngôn ngữ giao diện + thẻ `lang`/`:lang` cho khối nội dung khác ngôn ngữ.
- Mọi interactive có `:focus-visible` (ring `--color-focus`, ≥3:1, instant). Tab order hợp lý; flipcard: Tab + Space/Enter (spec); carousel: nút control focusable + `aria-live="polite"` khi tự chạy và `aria-live="off"` khi pause; dots có `aria-label`.
- Toast/status = `role="status"`/`alert` + `aria-live`; chip ULIS = `role="status"` (mọi thông báo live phải được screen reader đọc).
- Tabs có `role="tablist"` + `tabindex` quản lý (roving); accordion = button + `aria-expanded`.
- Overlay: focus trap, `aria-modal`, focus field đầu, trả focus nguồn khi đóng.
- Contrast: body 4.5:1 (mục tiêu 7:1), large text/icon/ring/field-edge 3:1 (40). Accent trên nền tối kiểm riêng.
- `prefers-reduced-motion` global (§3.5). TTS placeholder không tự mở không cần báo.
- Ngôn ngữ chuyển đổi giữ nguyên focus (không rời khỏi nút ngôn ngữ), label `aria-label="Ngôn ngữ: VI — đang chọn"`.
- Ảnh có `alt=""` khi tên đã nằm cạnh ảnh (bài viết item) hoặc `alt` mô tả khi ảnh độc lập (carousel caption riêng). `width`/`height` mọi ảnh (76).

---

## 15. Copy & voice

**Tone:** "hướng dẫn viên nhiệt tình" — chuẩn mực, đáng tin, ấm; không "chuyên nghiệp lạnh", không cường điệu marketing.

**Nguyên tắc từ craft (áp dụng mọi chữ mình soạn):** động từ làm label nút (`Gửi mã`, `Lưu`, `Khám phá ngay`); heading = thứ người dùng thấy/được (`Kết quả cho "Phở"`, `Đồng hành cùng dự án`), không là category (`Features`, `Why us`); không eyebrow; no em/en dash trong UI copy (dùng phẩy, hai chấm, ngoặc — trừ **copy khóa của spec**: giữ nguyên verbatim và ghi nhận trong §17); không `Click here`; không `Oops`; không `!` trong lỗi; error = chuyện gì + vì sao + làm gì; empty = gì trống + vì sao + 1 hành động.

**Danh sách nút/label chuẩn hoá (§15 = nguồn duy nhất — R4-F3):** Gửi mã · Xác nhận · Gửi lại mã · Đăng nhập · Đăng xuất · Lưu · Hủy · Xóa · Sửa · Tải PDF · Tải Word · Bookmark · Tháo bookmark · Bình chọn · Xem thêm · Đề xuất bản dịch mới · Gửi · Khám phá ngay · Đồng hành cùng dự án · Về trang chủ · Dùng thử nhanh.

**Error/status copy chuẩn (mọi bề mặt dùng 1 chuỗi — R4-F1):** `Mã không đúng, hãy thử lại` (OTP lỗi) · `Mã hết hạn, gửi lại` (OTP hết hạn) · `Chưa nhận được mã? Kiểm tra hộp thư rác · gửi lại sau 60s` (1 dòng gộp — R4-F8) · `Không tìm thấy…` · `Chưa có kết quả` (camera) · `Âm thanh chưa sẵn sàng`.

**Giới hạn độ dài (spec khóa):** comment ≤500 · note ≤1000 · suggestion (thuật ngữ ≤80 · bản dịch ≤200 · ngữ cảnh ≤500) · CTA lời nhắn ≤500. Counter hiển thị trên textarea.

**Copy khóa (verbatim từ spec, không đổi):**
- Slogan đủ (khớp US2): "Sắc Việt — Tinh hoa ẩm thực & văn hóa Việt"
- **Slogan ngắn header (R6-F1): "Tinh hoa ẩm thực & văn hóa Việt"** — bỏ tiền tố "Sắc Việt" vì wordmark đã đọc tên; dùng mọi bề mặt header, không đổi.
- Intro hero **Bản A** (vi + EN).
- CTA: "Khám phá ngay" · "Đồng hành cùng dự án".
- 5 giá trị Vai trò + 4 Value Prop tiêu đề/nội dung + Ratings 4.9/4.8/4.9 + con số 60–80% · 82% · 78%.

**Placeholder (chờ người dùng, hiển thị như placeholder — không cho là thật):** testimonial 3 câu (nháp) · FAQ 6 câu (nháp) · footer contact/social · link Google Forms · `image_url` 3 mục.

---

## 16. Responsive

| Breakpoint | Thay đổi |
|---|---|
| ≤1024 | grid 12→6 (main content 2 khối/hàng), hero text/viz chồng |
| ≤800 | nav → burger + overlay; search icon-fold; steps 2 hàng; 3 card grid 2; tabs scroll ngang (không wrap) |
| ≤640 | mọi grid 1 cột; flipcard 1; form 1 cột; body ≥16px; hit-target ≥48px coarse |

- Body-adjacent UI (nav link, meta) **lớn hơn trên mobile**, giảm dần về cỡ desktop khi qua breakpoint ≤800 (tức ≥801px) — **1 hệ đơn vị px duy nhất với bảng breakpoint trên (R4-F9)**.
- Không ẩn hơn ~40 từ ở desktop mà mất ở mobile (F25); table/rows restack thành khối có nhãn.

---

## 17. Tuân thủ Vuhso Hallmark Floor

Bảng này là "sweep" của lượt tài liệu (không có CSS để chạy `sloplint`). Khi dựng client, mọi dòng dưới đây trở thành điều kiện nhận code.

| # | Gate (Floor) | Cách design tuân thủ |
|---|---|---|
| 48 · 2a · 7a · 7b | token hóa mọi màu/font · không gradient 3-stop/purple-blue | §3 toàn bộ qua token; 1 hue accent; không gradient text |
| 10a | không `transition: all`, không animate w/h/top/left | §13 |
| 15 · 26a | focus-visible tức thì, ≥3:1 | §14; `--color-focus` giấy sáng + `--color-focus-strong` (#C64774) trên well paper-2/3 (3.70 / 3.32:1 — F6) |
| 27 · 62 | reduced-motion fallback · content hiện khi tắt script | §3.5, §13 |
| 30a · 33 | không emoji icon · SVG có aria | §5.1 |
| 34 | `overflow-x: clip` html/body | §4 |
| 38i/38iii | heading 1 weight/1 màu, không italic accent word | §3.3 |
| 40 · 41 | contrast + paired-ink | §3 token: `--color-accent-strong` (#BE1F45, ≥4.5 trên giấy/kem/paper-2) cho chữ nhỏ + fill nút; `--color-accent` chỉ chữ lớn/icon (≥3:1); **state active nav/tab/link = chữ nhỏ → accent-strong** (F1); ink-500 tối #6C5E55 (F2) · §14 |
| 44b/44d | fold 1280· cap container 1360 | §4, §7.2 (fold budget: ~573px < 720) |
| 23 | accent footprint ≤8% · không fill khối lớn | §7.8a: band giấy ấm + số accent — không fill đỏ |
| 80 · 81 | không vẽ minh hoạ · placeholder không gradient-trống | §5.3: type-at-scale (chữ serif to trên giấy) — không vẽ chủ thể, không khối gradient trống |
| 46a | không bịa metric/quote/logo | image: placeholder; số liệu đều của spec; không bịa quote; testimonial = draft rõ |
| 50 | minmax(0,1fr); break-word head | ghi vào yêu cầu code |
| 53 | tab không nhảy | JS handler (không radio-only) |
| 54 · 67 | không eyebrow, không tracked-caps label | §6.12 tag là taxonomy label, không global label; label body face, sentence case |
| 58 | ~80 từ/900px · hero: head+1 câu+actions | §7.2; intro Bản A là **copy khóa của spec** → giữ (đánh dấu `copy: verbatim` khi code) |
| 63 | hạn chế middle-dot/arrow/dot | nav 3 link tách (không `·`); nút không `→`; label không dot giả state |
| 70 | không fake send | form partner có endpoint; auth demo có endpoint; download sinh file thật |
| 76 | ảnh có nguồn/credit | placeholder type-at-scale cục bộ (§5.3) + credit library footer |

**Ghi nhận nơi copy khóa spec chạm gate (giữ chữ người dùng, khai báo):**
- `60–80%`, `4.9/5.0`, em/en dash trong slogan & Bản A, "★" 5 sao, các icon placeholder trong blueprint cũ → **nâng UI nhưng không đổi nghĩa chữ**; khi code: đánh `copy: verbatim` cho slogan + Bản A + CTA; dấu‑ để phần hiển thị quyết định sau khi có font (ƒont chữ có đủ dash glyph).
- Carousel auto‑advance trong hero: spec khóa (US47) — tuân thủ gate 18 bằng **pause control + hover/focus dừng + reduced-motion tĩnh**. *Ghi nhận deviation so với craft.md ("never an auto-rotating carousel"): spec khóa nên khai báo, không ẩn (F28).*
- Hero dời các số khóa **60–80%/82%/78%** về 4 Value Prop cards (§7.6) và slogan "Sắc Việt — Tinh hoa ẩm thực & văn hóa Việt" khỏi *hero* (không còn 2 dòng chữ hero, §7.2): **deviation khai báo** so với US54 — nhưng slogan **BẮT BUỘC ở header** (§7.1, khớp US2 "thấy logo và slogan ở góc trái Header"); lý do gate 69 (mỗi fact nói 1 lần) + số vẫn hiện đủ trên trang (Value Props); **cần xác nhận client** (F11).
- Dropdown ngôn ngữ **bỏ cờ** (SPEC: "dropdown cờ + tên gốc"): **deviation khai báo** — gate 30a (không emoji/flag icon); thay bằng native name + code (§6.4); **cần xác nhận client** (F18).
- **H1 hero "Tinh hoa Việt bằng sáu thứ tiếng" = copy doc tự soạn** (không có trong SPEC/landing_page — grep): **doc-authored, cần xác nhận client** (F2‑H1); phương án thay: câu con của Bản A khóa ("Tra đúng nghĩa, nghe chuẩn phát âm…").
- **Theme toggle 3-state (Sáng · Tối · Theo hệ thống) khác US14 on/off**: **deviation khai báo** — lý do trả lời 3 trạng thái ánh xạ `prefers-color-scheme` + lựa chọn người dùng + về system (R3-F3); tri-state tường minh §6.5, không click-cycle.
- **Tiêu đề Steps 2–3 nén lại** so US42 ("Học từ vựng flipcard"→"Học với thẻ lật", "Tự tin thuyết minh đa ngôn ngữ"→"Nói bằng sáu thứ tiếng"): **declaration** — ép về ≤6 từ (luật heading); **cần xác nhận client** (R3-F13).
- Band Ratings: spec khóa chữ "thẻ đỏ" → reinterpreted là **band giấy ấm `paper-2` + figure số accent lớn** (§7.8a) — không fill đỏ (F1/F2), không phát minh "posture Committed cho 1 band" (F4‑posture).
- Gate 65 (named look cream+serif+clay): **guard thỏa** — accent của spec là đỏ cán sen hue≈7 (không phải terracotta 15–55); giấy ấm giữ chroma thấp; ghi ở stamp `dismissed 65` nếu cần.
- Gate 84 (fake product): product chưa có client → flipcard/search dựng ở full fidelity trong slot mẫu (hợp lệ: product "chưa chạy được"); không vẽ dashboard giả.

**Pre-emit critique (stamp khi code):** `P5 H4 E5 S4 R5 V5 · weakest: S · đã lấy flipcard Phở + search làm signature thay vì hero generic`.

**Legend điều chỉnh — bản ánh xạ F-code (nguồn duy nhất; prefix theo run khi mơ hồ — R4-F4):** một F-id = một issue trong cùng bối cảnh; nơi nhiều run trùng số, dùng prefix run/suffix nơi bị trùng:

| F-id | Ý nghĩa duy nhất |
|---|---|
| F1 | accent-strong cho chữ nhỏ + active nav/tab/link (accent chỉ chữ lớn/icon); fill đỏ fail kem 4.14:1 |
| F2 | ink-500 tối #6C5E55 (≥4.5 trên giấy/paper-2) |
| F3 | dark hover giữ fill accent (ink tối + #D9294D fail) |
| F4 | leaf #256B45 / dark #5BA983 (≥4.5 trên leaf-tint) |
| F4‑dialog | dialog tính là trang riêng — 1 primary duy nhất trong popup |
| F4‑posture | không phát minh "posture Committed cho 1 band" (của F1/F2 gốc) |
| R3-F4 | luật preview: mỗi subgroup 1 item thật + subgroup trống gộp 1 card (2 cột) |
| F5 | huy hiệu không dùng "coin" icon (badge chữ, icon+chữ) |
| F5‑primary | 1 filled-primary duy nhất/trang — chỉ hero "Khám phá ngay" |
| R3-F5 | wireframe Community trùng seed thật (không tự bịa thuật ngữ) |
| F6 | focus-strong #C64774 (well 3.70 / 3.32) |
| F6‑tab | tabular-nums cho số so sánh (không phải F6 focus) |
| F6‑intro | intro Bản A để cuộn tự nhiên ~5 dòng, không ép "2 dòng" |
| F9 | testimonial avatar không stock-face → initial (legal) |
| F9‑lang | chip ngôn ngữ [VI] + tooltip "ngôn ngữ khớp" (không "vì: vi") |
| R4-F9 | breakpoint: 1 hệ đơn vị px duy nhất (bỏ rem 60rem) |
| F10 | bản dịch EN Bản A chờ user cung cấp chuỗi; không tự dịch |
| F11 | dời số/slogan khỏi hero (deviation vs US46/US54; gate 69) |
| F11‑flipcard | SR không đọc 2 mặt flipcard cùng lúc |
| F13‑otp | OTP lối thoát + paste + phục hồi sau reload |
| R3-F13 | Steps 2–3 nén ≤6 từ (declaration so US42) |
| R4-F13 | bỏ jargon "TTS" → "Bản phát âm mẫu (thử nghiệm)" |
| F14 | helper text dành `min-height: 1lh` sẵn |
| F16 | OTP paste cả 6 số + auto-jump, giữ nút Xác nhận |
| F18 | bỏ cờ dropdown ngôn ngữ (deviation vs SPEC) |
| F20 | responsive grid 2 cột → 1 cột (tránh orphan) |
| F24 | card 1 viền HOẶC 1 shadow (không cả hai) |
| F25 | không ẩn ~40 từ desktop mà mất ở mobile |
| F28 | carousel auto-advance — spec khóa US47, khai báo deviation |
| F32 | matching dấu-insensitive ("pho" → "Phở") |
| R4-F1 | error/status copy chuẩn: 1 lỗi = 1 chuỗi (OTP…) |
| R4-F2 | chuỗi tin cậy ULIS thống nhất (giữ verbatim US46/hero) |
| R4-F3 | label: §15 là nguồn duy nhất (super-set), §6.1 trỏ tới |
| R4-F5 | H1 "Tinh hoa Việt bằng sáu thứ tiếng" = 7 token |
| R4-F7 | slogan ngắn BẮT BUỘC cạnh wordmark header (khớp US2) |
| R4-F8 | OTP: 1 dòng gộp "Chưa nhận được mã?…" + label "Gửi lại mã" |
| R6-F1 | slogan ngắn header pin chuỗi "Tinh hoa ẩm thực & văn hóa Việt" (bỏ raw "slogàn ngắn…" + typo "slogàn") |
| R6-F3 | bỏ metric bịa "30 giây" §7.5a → "Học từ với thẻ lật" (gate 46a) |
| R6-F5 | §6.1 xoá list label inline, chỉ trỏ §15 (dọn R4-F3 gốc còn sót) |
| R6-F6 | resend OTP = inline link "Gửi lại sau 60s" (chốt link-vs-button; label "Gửi lại mã" §15) |
| R6-F10 | visited (link) = ink-700 + gạch chân (không accent-strong) |

Quy ước: đề cập mới trong doc phải ghi prefix run (`R3-Fx`, `R4-Fx`) nếu id đã tồn tại ở run khác; id chưa từng dùng có thể để trần. (Đóng mục R2-F26 legend chờ nhiều lượt.)

---

## 18. Handoff & material ask

### 18.1 Người build cần
- File `tokens.css` = §3 + stamp; `base.css` theo Floor (overflow-x, focus, reduced-motion, font-display swap) — khi tầng code bắt đầu, chạy `sloplint` cho mọi file CSS/HTML.
- Font: Fraunces (kiểm tra glyph vi) + Be Vietnam Pro + Charis SIL; CJK/KR/JP system stacks.
- Icon set SVG nội bộ (§5.1); logo mark lá sen; OG 1200×630.
- Ảnh: placeholder **type-at-scale** cục bộ + `data-slot` (§5.3) — credit footer khi thay library.
- Scaffold client React + Vite trong branch riêng; spec này là nguồn cho `tokens.css`/components.

### 18.2 Material ask — từng slot thiếu (danh sách chờ người dùng)

| Slot | Kích thước | Nội dung thay thế |
|---|---|---|
| Ảnh Phở | 16:10 + flipcard 4:3 | ảnh thật (bát phở, ẩm thực) |
| Ảnh Tết | 16:10 + flipcard | ảnh thật (mâm ngũ quả, bánh chưng, đào) |
| Ảnh Văn Miếu | 16:10 + flipcard | ảnh thật (cổng, khuê văn các) |
| Carousel 3 ảnh | 16:10 ×3 | ảnh thật văn hóa–ẩm thực |
| Testimonial (3) | chữ + avatar 96px | lời thật + ảnh/initial |
| FAQ (6) | chữ | review giảng viên |
| Footer contact | chữ | email · phone · FB · Zalo · IG thật |
| Link Google Forms | URL | URL thật khi có |
| Con số 82%/78%/60–80% | — | xác nhận/số liệu thật (nguồn khảo sát) |
| Huy hiệu ULIS | — | xác nhận "giảng viên ULIS" thật sự kiểm duyệt |
| Bản dịch EN của Bản A (intro hero) | chữ | nguồn khóa từ SPEC/US54 ("kèm EN") — **repo chưa có chuỗi EN**; cung cấp chuỗi chuẩn để set `copy: verbatim`, không tự dịch (F10) |
| H1 hero "Tinh hoa Việt bằng sáu thứ tiếng" | chữ | **doc tự soạn (không có trong SPEC)** — xác nhận giữ H1 này hoặc cho phép suy từ Bản A; đánh `copy` sau khi client duyệt (F2‑H1) |

### 18.3 Một mảnh quan trọng nhất

> **Ảnh thật của 3 mục (Phở · Tết · Văn Miếu)** — nó nâng cả Landing, Flipcard, item detail và OG lên mức "đáng tin" ngay lập tức; thiếu nó, trang tốt nhất vẫn là placeholder. Nếu có số liệu khảo sát thật cho 82%/78%/60–80%, đưa sớm để thay draft.

---

*Hết tài liệu. Bản này nâng cấp `docs/ui-blueprint-v1.md` (giữ làm lịch sử). Mọi quyết định chữ in đậm trong từng section là binding cho tầng code.*

**Picks, row cuối (outcome):** deliverable = design doc · Floor: 1 FAIL cũ (accent-ink 4.14:1) đã sửa bằng `--color-accent-strong`; lượt re-run 2 (F1–F6) đưa **mọi state chữ nhỏ/muted/focus về ≥4.5 / ≥3:1** — accent cho chữ lớn/icon/số nổi bật, accent-strong cho chữ nhỏ + fill nút + active nav/tab/link (F1), ink-500 tối #6C5E55 (F2), dark-hover giữ fill accent (F3), leaf #256B45 (F4), placeholder dùng ink-500 (F5), focus-strong cho well (F6) → **register 0 state sub-4.5 tại bản này** (ink-300 còn token nhưng CHỈ trang trí, không chữ thông tin — F1 lượt 3); **lượt re-run 3:** slogan chuyển ink-300→ink-500 (F1), H1 khai báo doc-authored + §18.2 (F2), theme tri-state tường minh + declare §17 (F3), preview mapping card↔subgroup cố định (F4), wireframe Community trùng seed (F5), focus range chỉnh 3.32–3.70 (F6) · 3 deviation khai báo (carousel hero F28 · dời số/slogan khỏi hero F11 · bỏ cờ dropdown F18) → **6 deviation/declaration tổng** (thêm H1 F2 · theme F3 · Steps F13) · 2 dismissed có guard (65, 84) · không chạy sloplint (không có CSS) · finish-check: áp dụng tại tầng code. **Lượt re-run 4:** cụm Consistency H4 đóng — OTP 1 chuỗi lỗi + wireframe 1 dòng gộp + label "Gửi lại mã" (R4-F1/R4-F8), chuỗi tin cậy ULIS 1 chuỗi, giữ verbatim US46 (R4-F2), label/lỗi §15 = nguồn duy nhất (R4-F3), F-code legend cuối §17 (R4-F4), H1 "6 từ"→7 token (R4-F5), slogan header BẮT BUỘC + §17 F11 cập nhật (R4-F7), breakpoint 1 hệ px (R4-F9), bỏ jargon "TTS" (R4-F13) · contrast-kem FP dismissed (đọc "kem"=paper-1 — thực ra = accent-ink #FFFDFA, doc đúng). ; **lượt re-run 5:** H4 đóng 2→3 (R4 7/9 FIXED xác nhận bởi reviewer mới); tổng 28/40 do reviewer A5 soi kỹ hơn — bắt 2 lỗi tự gây của batch R4 (F1 slogan ngắn chưa pin chuỗi + typo "slogàn" · F5 §6.1 còn list inline) + 1 P1 mới (F4 OTP bước 1 chưa có state gửi/SMTP-fail, ngoài scope R6) + "kem" FP lần 4 dismissed. ; **batch R6 (H4 đóng trọn):** F1 pin slogan ngắn "Tinh hoa ẩm thực & văn hóa Việt" §15/§7.1/§6.4 + bỏ raw wireframe + sửa typo · F5 xoá list §6.1 (chỉ trỏ §15) · F6 chốt resend = inline link "Gửi lại sau 60s" §11.1↔§15 · F3 bỏ metric "30 giây" → "Học từ với thẻ lật" (gate 46a) · F10 định nghĩa visited ink-700 + gạch chân. F4/F7/F8/F9/F11/F12/F15/F16 + R4-F10/11/12 để STILL OPEN (ngoài scope).




