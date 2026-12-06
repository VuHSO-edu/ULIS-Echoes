# 24: Community UI

**What to build:** Giao diện cộng đồng trên landing (section Community) + trang item: danh sách đề xuất với **huy hiệu** — bài seed mang "Đã được Giảng viên ULIS kiểm duyệt" (chuỗi chuẩn, nhất quán, không biến thể EN), bài mới "Đang chờ rà soát" (US34); nút upvote (gated — guest mở popup + giữ ý định); khu comment mới nhất trước + "Xem thêm" nạp 10; form "+ Đề xuất bản dịch mới" 4 trường (Thuật ngữ gốc · Bản dịch đề xuất · Ngôn ngữ đích · Ngữ cảnh/mô tả ngắn), nút outline (không phải nút primary của trang). Wireframe bám seed cộng đồng thật (`docs/content-drafts/community-seed.md` — Nước béo · Xông đất · Bia tiến sĩ · Mâm ngũ quả), không bịa thuật ngữ.

**Blocked by:** 23, 04, 12

**Status:** done
**Kiểm chứng:** client `npm test` 148/148 xanh (18 file; 11 test mới `CommunitySection.test.tsx`) · `npm run typecheck` ✓ · `npm run build` ✓ · `npm run lint:styles` 0 FAIL / 1 WARN (baseline F7 auth.css) · i18n `community` block đủ 6 locale (36 keys/locale, script parity ✓).

- [x] Đề xuất hiển thị huy hiệu ULIS reviewed (chuỗi chuẩn) / "Đang chờ rà soát" (US34)
- [x] Upvote + bỏ upvote; guest → popup login + giữ ý định (US22, 31, 70)
- [x] Comment mới nhất trước + "Xem thêm" nạp 10 (US64)
- [x] Form đề xuất 4 trường đúng giới hạn; guest → gating đúng (US33)
- [x] Nội dung đề xuất seed khớp wireframe/community-seed thật (US60)
- [x] Tự author dùng đúng chuỗi tin cậy thống nhất chung (không "ULIS verified")

**Ghi chú khi đóng:** (ticket 24 · US22/31/32/33/34/60/64/70 · design §7.7/§6.13/§6.15/§15 — giao diện cộng đồng landing + item page)
- **`client/src/lib/community.ts`** (mới) — API client song song server ticket 23: `fetchSuggestions/createSuggestion/fetchComments/createComment/deleteComment/upvoteSuggestion/unvoteSuggestion`; hằng độ dài `TERM_MAX 80 · TRANSLATION_MAX 200 · CONTEXT_MAX 500 · COMMENT_MAX 500`; `COMMENT_PAGE 10`; **huy hiệu chuỗi chuẩn cố định** `BADGE_REVIEWED "Đã được Giảng viên ULIS kiểm duyệt"` / `BADGE_PENDING "Đang chờ rà soát"` (R4-F2 — một nguồn, mọi locale, không biến thể EN).
- **`client/src/hooks/useCommunitySuggestions.ts`** (mới) — list công khai; refetch khi user đổi (login/logout làm mới `upvotedByMe`); `toggleUpvote` optimistic + rollback + ném ApiError để toast; `prependSuggestion` (card mới lên đầu) + `patchCommentCount` (mutation cục bộ).
- **`client/src/components/community/`** (mới):
  - `CommunitySection.tsx` — heading + nút "+ Đề xuất bản dịch mới" `btn--secondary` (outline; primary duy nhất thuộc hero) gated `suggest`; skeleton/error-retry/empty (§12); render SuggestionCard; `<SuggestBox/>` modal.
  - `SuggestionCard.tsx` — avatar initial (§11.3) · tên tác giả · huy hiệu `role="status"` · "thuật ngữ" → "bản dịch" + `targetLang` chip (map `LANGUAGE_OPTIONS.codeLabel`) · context (nếu có); upvote nút icon+count `is-voted` gated `vote`; nút comment mở/đóng collapse (§6.13).
  - `CommentsSection.tsx` — mới nhất trước · "Xem thêm" nạp 10/lần (offset) · form textarea ≤500 + counter `data-over` gated `comment` (Ctrl/Cmd+Enter gửi) · xóa comment CỦA MÌNH (chỉ hiện nút khi owner) gated qua guard (guest → popup).
  - `SuggestBox.tsx` — modal reuse `login-overlay/login-dialog` (escape/backdrop/focus) · 4 trường đúng giới hạn + counter · select ngôn ngữ 6 locale · submit gated bởi `suggest` ở nút mở; xong → toast + `onCreate` prepend card pending.
- **`client/src/styles/community.css`** (mới, đăng ký trong `main.tsx`) — row hairline · chip huy hiệu (`--accent-wash`/`--surface-well`) · comments collapse · modal. Counters chỉ `transform/opacity` (10a). sloplint 0 FAIL (giảm 2 WARN mới do mình thêm — skeleton phải set text color; delete-hover chỉ đổi màu chữ theo pattern `.library-action--danger`).
- **i18n** — block `community` 36 keys × 6 locale (vi/en/zh/ko/ja/fr), giữ giọng văn bản hiện hữu; huy hiệu KHÔNG dịch (hằng tiếng Việt).
- **Mount** — `LandingPage.tsx` sau `ScriptLibrarySection`; `ItemPage.tsx` đặt `<CommunitySection/>` dưới thân bài (chỉ khi `data`) — **cùng feed đầy đủ trên cả hai bề mặt** (quyết định sản phẩm, không filter theo item, không schema mới).
- **Test** — `CommunitySection.test.tsx` (**11 test**, vi.mock authApi/community + AuthProbe đọc `loginOpen/loginContext/user`, fireEvent + real timers): badge chuỗi chuẩn 4 bài seed + không "ULIS verified" · upvote guest giữ ý định (ctx vote) / member toggle optimistic gọi API · comment mới nhất + "Xem thêm" 10 + tạo ≤500 gated · guest comment ctx 'comment' · >500 counter data-over disabled · delete chỉ khi owner (US32) · form guest ctx 'suggest' · form member 4 trường giới hạn + submit → prepend pending · error → retry. `App.test.tsx` + `ItemPage.test.tsx` thêm mock `./lib/community` treo để smoke mount không phụ thuộc network.
