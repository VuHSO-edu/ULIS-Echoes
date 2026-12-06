/**
 * Ticket 29 — themeService unit tests (US13/66 · R3-F3).
 * Service thuần: default 'system', resolve system theo prefers-color-scheme,
 * persist localStorage 'sv.theme' + set data-theme (không flash khi mount).
 */
import { describe, expect, it, beforeEach } from 'vitest';
import {
  THEME_OPTIONS,
  applyTheme,
  getStoredTheme,
  isThemeMode,
  resolveTheme,
  setStoredTheme,
  systemPrefersDark,
} from './themeService';

function mockPrefersDark(dark: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({ matches: dark, media: query }),
  });
}

describe('Ticket 29 — themeService (tri-state)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'light';
  });

  it('THEME_OPTIONS có đủ 3 state theo thứ tự Sáng · Tối · Theo hệ thống, mỗi option glyph riêng', () => {
    expect(THEME_OPTIONS.map((o) => o.mode)).toEqual(['light', 'dark', 'system']);
    expect(THEME_OPTIONS.map((o) => o.glyph)).toEqual(['sun', 'moon', 'system']);
  });

  it('isThemeMode guard: nhận đúng 3 giá trị, từ chối khác', () => {
    for (const ok of ['light', 'dark', 'system']) expect(isThemeMode(ok)).toBe(true);
    for (const bad of ['auto', 'black', '', null, undefined]) expect(isThemeMode(bad)).toBe(false);
  });

  it('getStoredTheme: mặc định system khi localStorage rỗng hoặc giá trị lạ', () => {
    expect(getStoredTheme()).toBe('system');
    window.localStorage.setItem('sv.theme', 'dark');
    expect(getStoredTheme()).toBe('dark');
    window.localStorage.setItem('sv.theme', 'banana');
    expect(getStoredTheme()).toBe('system');
  });

  it('resolveTheme: light/dark tường minh; system theo prefers-color-scheme', () => {
    mockPrefersDark(false);
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
    expect(resolveTheme('system')).toBe('light');

    mockPrefersDark(true);
    expect(resolveTheme('system')).toBe('dark');
  });

  it('systemPrefersDark đọc matchMedia đúng', () => {
    mockPrefersDark(true);
    expect(systemPrefersDark()).toBe(true);
    mockPrefersDark(false);
    expect(systemPrefersDark()).toBe(false);
  });

  it('applyTheme đặt data-theme trên documentElement (không đọc lưu lại)', () => {
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    applyTheme('system');
    // system + preferred light → light
    mockPrefersDark(false);
    expect(document.documentElement.dataset.theme).toBe('light');
    mockPrefersDark(true);
    applyTheme('system');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('setStoredTheme persist localStorage + áp data-theme (lần truy cập sau không flash)', () => {
    mockPrefersDark(false);
    setStoredTheme('dark');
    expect(window.localStorage.getItem('sv.theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    // "Truy cập sau": của hành vi đọc — setStoredTheme resolve + đặt, không phụ thuộc mount.
    setStoredTheme('system');
    expect(window.localStorage.getItem('sv.theme')).toBe('system');
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
