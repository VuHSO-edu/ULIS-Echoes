# 31: Closure + bàn giao cụm 25–31

**What to build:** Ticket đóng cụm — tổng kết 25–31, chạy toàn bộ gate verification
2 phía, ghi nhận trạng thái bàn giao. Không thêm tính năng mới.

**Status:** done

## Verification toàn cục (chạy lần cuối tại closure)

- Client test: **27 file / 215 test xanh** (gồm 25 hero/steps, 26 value/ratings/
  testimonial/faq, 27 partner form, 28 footer, 29 theme tri-state + a11y, 30 copy
  lock + UI sweep contract).
- Server test: **90/90 xanh** (`node --test`, gồm partners route ticket 27).
- `tsc -b --noEmit` sạch · `vite build` ok · `sloplint`: **0 FAIL / 1 WARN**
  (F7 auth.css baseline — không hồi quy).
- i18n: 6 locale (vi/en/zh/ko/ja/fr) nhất quán; copy khóa verbatim lock
  (`copyLock.test.ts`).

## Trả về trong cụm 25–31

| Ticket | Commit | Nội dung |
| --- | --- | --- |
| 25 | `fa30cad` | Hero (H1 doc-authored + trust chip US46 role=status + intro Bản A + 2 CTA) + Cách dùng 3 bước; i18n ×6; scroll lib |
| 26 | `88742f5` | Value props bento 60–80%/82%/78% (nơi duy nhất có số) + Ratings band 4.9/5.0 + Testimonial 3 quote + FAQ accordion |
| 27 | `60ef3f3` | CTA "Đồng hành cùng dự án": server `POST /api/partners` public + validation + PartnerFormSection + test 2 phía |
| 28 | `0a9a2e5` | Footer mast + 3 khối (Khám phá/Dự án/Liên hệ) + anchor `/#partner` `/#faq` + placeholder data-slot |
| 29 | `95616af` | Theme tri-state (Sáng/Tối/Theo hệ thống) glyph + aria-pressed, default prefers-color-scheme, persist, no click-cycle, no-flash; fix visited cascade + contrast ≥4.5:1 |
| 30 | `a283de6` | 404 riêng giữ header/footer + nút Về trang chủ (US69) + copy khóa lock + UI sweep gate (breakpoint/hit-target 44px+48px coarse/focus-visible/reduced-motion/orphan) + fix chrome `:visited` |
| 31 | (này) | Closure + bàn giao |

## Điểm open bàn giao (chi tiết: `30-open.md`)

1. Header lang/theme `min-height:48px` coarse cần eye-ball trên thiết bị thật.
2. Assets thật (favicon/OG) + ảnh thư viện + credit — trước khi public.
3. `data-slot` placeholder (email/phone/Forms/social) chờ thông tin thật.
4. OG/meta dùng URL tương đối — cần base URL tuyệt đối khi deploy.
5. Bundle ~497 kB (jsPDF/html2canvas cho tải kịch bản) — tuy chọn lazy-load phân đoạn.

## Hướng dẫn chạy

- Client: `cd client && npm test && npm run typecheck && npm run build && npm run lint:styles`
- Server: `cd server && npm test`
- Seed: `cd server && npm run seed`
