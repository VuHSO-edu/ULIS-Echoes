/**
 * Ticket 30 — UI sweep contract (design §16/§17 gate Floor): đọc CSS thô, assert
 * các điều kiện nhận code:
 *  - Breakpoint theo bảng ≤640 / ≤800 / ≤1024 (grid chồng column, nav burger).
 *  - Focus-visible tức thì (15), reduced-motion toàn cục (27), text-wrap: balance
 *    chống orphan heading (— RT velte F20).
 *  - Hit-target ≥44px (39b), ≥48px khi con trỏ thô (coarse) — header controls.
 *  - Chrome (brand · site-nav · btn) reset :visited — R6-F10 chỉ áp cho content
 *    link, không phủ chrome.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (f: string) => readFileSync(resolve(process.cwd(), 'src/styles', f), 'utf8');

/** Lấy nội dung cả @media block (cân bằng ngoặc {} — không dừng ở `}` đầu). */
function mediaBody(css: string, query: string): string {
  const start = css.indexOf(query);
  expect(start, `có @media ${query}`).toBeGreaterThan(-1);
  const open = css.indexOf('{', start);
  let depth = 0;
  let i = open;
  for (; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  return css.slice(open + 1, i);
}

const base = read('base.css');
const layout = read('layout.css');
const landing = read('landing.css');
const search = read('search.css');
const all = [base, layout, landing, search, read('content.css'), read('library.css')].join('\n');

describe('Ticket 30 — UI sweep contract', () => {
  describe('Responsive theo bảng breakpoint (§16)', () => {
    it('cả 3 mốc ≤1024 / ≤800 / ≤640 có mặt (grid + burger)', () => {
      for (const bp of [1024, 800, 640]) {
        expect(all).toContain(`@media (max-width: ${bp}px)`);
      }
    });

    it('layout: ≤1024 ẩn nav desktop; ≤800 hiện burger (thu gọn thành menu)', () => {
      expect(mediaBody(layout, '@media (max-width: 1024px)')).toContain('.site-nav');
      const l800 = mediaBody(layout, '@media (max-width: 800px)');
      expect(l800).toContain('.site-header__burger');
      expect(l800).toContain('display: inline-flex');
    });

    it('landing: ≤1024 hero chồng cột; ≤640 mọi grid 1 cột', () => {
      expect(mediaBody(landing, '@media (max-width: 1024px)')).toContain(
        'grid-template-columns: 1fr',
      );
      expect(mediaBody(landing, '@media (max-width: 640px)')).toMatch(
        /grid-template-columns:\s*1fr/,
      );
    });
  });

  describe('Hit-target (§3.3-39b)', () => {
    it('header controls không dưới 44px (burger · lang · theme · search)', () => {
      // Lang/theme trigger — 44px.
      expect(layout).toContain('.lang-switch__trigger,\n.theme-switch__trigger');
      const trigger = layout.match(/\.lang-switch__trigger,\s*\.theme-switch__trigger \{([\s\S]*?)\}/)?.[1] ?? '';
      expect(trigger).toMatch(/height: 44px/);
      // Burger — 44 x 44.
      const burger = layout.match(/\.site-header__burger \{([\s\S]*?)\}/)?.[1] ?? '';
      expect(burger).toMatch(/width: 44px/);
      expect(burger).toMatch(/height: 44px/);
      // Search pill — 44px.
      const pill = search.match(/\.searchbar__pill \{([\s\S]*?)\}/)?.[1] ?? '';
      expect(pill).toMatch(/height: 44px/);
    });

    it('coarse pointer: min-height 48px cho header controls', () => {
      const coarse = mediaBody(layout, '@media (pointer: coarse)');
      expect(coarse).toContain('.site-header__burger');
      expect(coarse).toContain('.lang-switch__trigger');
      expect(coarse).toContain('.theme-switch__trigger');
      expect(coarse).toContain('min-height: 48px');
    });
  });

  describe('A11y cơ bản (ticket 30)', () => {
    it('focus-visible tức thì (15): :focus-visible có ring, không fade-in', () => {
      expect(base).toMatch(/:focus-visible \{/);
      expect(base).toContain('outline: 2px solid var(--focus-visible)');
    });

    it('reduced-motion toàn cục (27): tắt animation/transition/scroll', () => {
      expect(base).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
      expect(base).toContain('animation-duration: 0.01ms !important');
      expect(base).toContain('scroll-behavior: auto !important');
    });

    it('heading text-wrap: balance — chống orphan title (F20)', () => {
      expect(base).toContain('text-wrap: balance');
    });
  });

  describe('R6-F10 chrome (ticket 30 mở rộng 29)', () => {
    it('chrome reset :visited trong layout.css — brand/nav/btn giữ màu riêng', () => {
      expect(layout).toContain('.brand:visited');
      expect(layout).toContain('.site-nav__link:visited');
      expect(layout).toContain('.btn:visited');
      expect(layout).toContain('.btn--primary:visited');
      // Chrome reset dùng màu riêng (text-primary/nav-link/btn-ink), không phủ
      // link-visited — kiểm từng block nhỏ thay vì cả phần sau (footer/menu có
      // content :visited link-visited hợp lệ ở phía sau).
      const grab = (sel: string) =>
        layout.match(new RegExp(`${sel.replace(/\./g, '\\.')}\\s*\\{([\\s\\S]*?)\\}`))?.[1] ?? '';
      const brand = grab('.brand:visited');
      expect(brand).toContain('var(--text-primary)');
      expect(brand).not.toContain('--link-visited');
      const nav = grab('.site-nav__link:visited');
      expect(nav).toContain('var(--nav-link-color)');
      expect(nav).not.toContain('--link-visited');
      const primary = grab('.btn--primary:visited');
      expect(primary).toContain('var(--btn-primary-ink)');
      expect(primary).not.toContain('--link-visited');
    });

    it('content link vẫn được R6-F10: base.css a:visited = link-visited + underline', () => {
      const visited = base.match(/a:visited\s*\{([\s\S]*?)\}/)?.[1] ?? '';
      expect(visited).toContain('var(--link-visited)');
      expect(visited).toContain('underline');
    });
  });
});
