# 29: Theme tri-state + visited state

**What to build:** Nâng theme từ bật/tắt đơn giản lên **tri-state tường minh**: Sáng · Tối · Theo hệ thống (design §6.5, thay US14 on/off — declaration R3-F3). Mặc định theo `prefers-color-scheme`; tự chọn → lưu `localStorage` + set `data-theme`. Dùng segmented nhỏ `[Sáng] [Tối] [Theo hệ thống]`, mỗi state có glyph riêng + `aria-label`/`aria-pressed` — không dùng toggle click-cycle (không nói được state). Chuyển ngay không flash. Bổ sung: link đã thăm = `ink-700` + giữ gạch chân (không trùng màu active accent-strong — R6-F10).

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] Tri-state Sáng/Tối/Theo hệ thống hoạt động, mỗi state có glyph + aria-pressed (US66)
- [ ] Mặc định theo hệ thống; lựa chọn lưu qua lần truy cập (US13, 66)
- [ ] Không click-cycle; không flash khi chuyển
- [ ] Link visited = ink-700 + gạch chân (không accent-strong)
- [ ] Contrast giữ ≥4.5:1 cho chữ thông tin ở cả 2 theme (tokens §3)
