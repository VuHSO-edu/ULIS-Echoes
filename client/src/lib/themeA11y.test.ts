/**
 * Ticket 29 — Theme a11y: `:visited` contract (R6-F10) + contrast ≥4.5:1 cả 2 theme.
 *  - Đọc base.css/layout.css để xác nhận: link đã thăm = --link-visited (ink-700)
 *    + giữ gạch chân · KHÔNG accent-strong · hover (nền sau) vẫn thắng.
 *  - Đọc tokens.css (nguồn sự thật), parse hex primitive theo block light/dark,
 *    resolve semantic (text-primary/secondary/muted, accent-strong, link-visited)
 *    rồi tính WCAG contrast trên các surface giấy (paper-0/1/2) — chữ thông tin
 *    phải ≥4.5:1 ở CẢ 2 theme (F1/F2 · tokens §3 · US40).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (f: string) => readFileSync(resolve(process.cwd(), 'src/styles', f), 'utf8');

/* ---------- WCAG contrast ---------- */
function relLum(hex: string): number {
  const h = hex.replace('#', '').slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [relLum(a), relLum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* ---------- Parse primitive hex tokens per block (light `:root` / dark) ---------- */
function parsePrimitives(source: string, inBlock: (s: string) => boolean) {
  const vars = new Map<string, string>();
  const lines = source.split('\n');
  let depth = 0;
  let activeref = -1; // mở block khớp? (-1: chưa, 0: đang chờ vào, 1: đang trong block khớp, 2: đã đóng)
  for (const line of lines) {
    depth += (line.match(/\{/g) ?? []).length;
    if (depth === 1 && activeref === -1) {
      // Đầu block (depth 0→1): xét header dòng này.
      activeref = inBlock(line) ? 1 : 0;
    }
    if (activeref === 1) {
      const m = line.match(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})/);
      if (m) vars.set(`--color-${m[1]}`, m[2].toLowerCase());
    }
    depth -= (line.match(/\}/g) ?? []).length;
    if (depth === 0 && activeref === 1) activeref = 2; // đóng block khớp
    if (depth === 0 && activeref === 0) activeref = -1; // block không khớp — reset chờ block kế
  }
  return vars;
}

const lightSource = read('tokens.css');
const darkSource = read('tokens.css');
const light = parsePrimitives(lightSource, (line) => line.includes(':root'));
const dark = parsePrimitives(darkSource, (line) => line.includes("data-theme='dark'"));

/* ---------- Resolve semantic token → primitive hex ---------- */
function resolveToken(vars: Map<string, string>, raw: string): string {
  const direct = raw.match(/#[0-9a-fA-F]{3,8}/);
  if (direct) return direct[0].toLowerCase();
  const ref = raw.match(/var\((--color-[a-z0-9-]+)\)/);
  if (ref) {
    const target = vars.get(ref[1]);
    if (target) return target;
  }
  throw new Error(`Không resolve được token: ${raw}`);
}

// Semantic → primitive theo tokens.css (section Lớp 2).
const SEMANTIC: Record<string, string> = {
  '--text-primary': 'var(--color-ink-900)',
  '--text-secondary': 'var(--color-ink-700)',
  '--text-muted': 'var(--color-ink-500)',
  '--accent-strong': 'var(--color-accent-strong)',
  '--link-visited': 'var(--color-ink-700)',
};

function pairsFortheme(theme: 'light' | 'dark'): Array<{ fg: string; bg: string; label: string }> {
  const vars = theme === 'light' ? light : dark;
  const c = (name: string) => resolveToken(vars, SEMANTIC[name]);
  const paper = (n: string) => resolveToken(vars, `var(--color-paper-${n})`);
  const pairs: Array<{ fg: string; bg: string; label: string }> = [];
  for (const n of ['0', '1', '2']) {
    const bg = paper(n);
    pairs.push({ fg: c('--text-primary'), bg, label: `text-primary/paper-${n}` });
    pairs.push({ fg: c('--text-secondary'), bg, label: `text-secondary/paper-${n}` });
    pairs.push({ fg: c('--text-muted'), bg, label: `text-muted/paper-${n}` });
    pairs.push({ fg: c('--accent-strong'), bg, label: `accent-strong/paper-${n}` });
    pairs.push({ fg: c('--link-visited'), bg, label: `link-visited/paper-${n}` });
  }
  return pairs;
}

describe('Ticket 29 — theme a11y', () => {
  describe('R6-F10: link đã thăm = ink-700 + gạch chân, không accent-strong', () => {
    it('base.css: a:visited dùng --link-visited + underline; a:hover (sau visited) vẫn accent-strong', () => {
      const base = read('base.css');
      const visited = base.match(/a:visited\s*\{([^}]*)\}/)?.[1] ?? '';
      expect(visited).toContain('var(--link-visited)');
      expect(visited).toContain('underline');
      expect(visited).not.toContain('accent-strong');

      // a:hover đứng SAU a:visited trong file (nguồn sau → cùng specificity thắng).
      const idxVisited = base.indexOf('a:visited');
      const idxHover = base.indexOf('a:hover');
      expect(idxHover).toBeGreaterThan(idxVisited);
      const hover = base.slice(idxHover).match(/a:hover\s*\{([^}]*)\}/)?.[1] ?? '';
      expect(hover).toContain('var(--accent-strong)');
    });

    it('tokens.css: --link-visited = ink-700 (khác accent-strong) cả 2 theme', () => {
      for (const [theme, vars] of [
        ['light', light],
        ['dark', dark],
      ] as const) {
        const visited = resolveToken(vars, SEMANTIC['--link-visited']);
        const accent = resolveToken(vars, SEMANTIC['--accent-strong']);
        expect(visited, `${theme}: link-visited`).toMatch(/^#/);
        expect(visited === accent, `${theme}: visited không trùng accent-strong`).toBe(false);
      }
    });

    it('layout.css: footer + overlay menu có a:visited = link-visited ĐẶT TRƯỚC a:hover', () => {
      const layout = read('layout.css');
      for (const [sel, comment] of [
        ['.site-footer__col a:visited', 'footer'],
        ['.site-menu-overlay__nav a:visited', 'menu overlay'],
      ] as const) {
        const idx = layout.indexOf(sel);
        expect(idx, `${comment}: có :visited`).toBeGreaterThan(-1);
        const end = layout.indexOf('}', idx);
        const block = layout.slice(idx, end);
        expect(block).toContain('var(--link-visited)');
        expect(block).not.toContain('accent-strong');

        // Hover của cùng component nằm sau (nguồn sau thắng) — feedback còn nguyên.
        const hoverSel = sel.replace('a:visited', 'a:hover');
        const idxH = layout.indexOf(hoverSel);
        expect(idxH, `${comment}: có :hover`).toBeGreaterThan(idx);
      }
    });

    it('search.css: link gợi ý đã dùng link-visited (F32 suggestion)', () => {
      const search = read('search.css');
      const suggest = search.match(/\.search-page__suggestion a\s*\{([^}]*)\}/)?.[1] ?? '';
      expect(suggest).toContain('var(--link-visited)');
    });
  });

  describe('Contrast chữ thông tin ≥4.5:1 cả 2 theme (tokens §3, US40)', () => {
    it('parser sanity: light ≠ dark values cho paper-0 (đảm bảo test không đo sai theme)', () => {
      const lPaper0 = resolveToken(light, 'var(--color-paper-0)');
      const dPaper0 = resolveToken(dark, 'var(--color-paper-0)');
      expect(lPaper0).toBe('#fbf6ee');
      expect(dPaper0).toBe('#1b1512');
      expect(lPaper0).not.toBe(dPaper0);
    });

    it('light: text-primary/secondary/muted + accent-strong + link-visited ≥4.5:1 trên paper-0/1/2', () => {
      const failed = pairsFortheme('light').filter(({ fg, bg, label }) => {
        const r = contrast(fg, bg);
        if (r < 4.5) console.warn(`[light] ${label}: ${r.toFixed(2)}:1`);
        return r < 4.5;
      });
      expect(failed.map((f) => f.label)).toEqual([]);
    });

    it('dark: text-primary/secondary/muted + accent-strong + link-visited ≥4.5:1 trên paper-0/1/2', () => {
      const failed = pairsFortheme('dark').filter(({ fg, bg, label }) => {
        const r = contrast(fg, bg);
        if (r < 4.5) console.warn(`[dark] ${label}: ${r.toFixed(2)}:1`);
        return r < 4.5;
      });
      expect(failed.map((f) => f.label)).toEqual([]);
    });
  });
});
