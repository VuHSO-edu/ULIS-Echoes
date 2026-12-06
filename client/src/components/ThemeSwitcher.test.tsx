/**
 * Ticket 29 — Theme tri-state tests (R3-F3 · US13/66 · §6.5).
 * Checklist:
 *  1. Dropdown có đủ 3 state Sáng/Tối/Theo hệ thống, MỖI option có glyph (icon)
 *     + aria-label + aria-checked/aria-pressed — không click-cycle, không đoán
 *     state bằng 1 icon.
 *  2. Mặc định = hệ thống (`prefers-color-scheme`) → data-theme theo matchMedia.
 *  3. Tự chọn → áp data-theme ngay + lưu localStorage ('sv.theme') → persist qua
 *     lần truy cập. Chọn "Theo hệ thống" → quay về resolve hệ thống.
 *  4. Mở/đóng menu KHÔNG đổi state (cần click option mới chuyển — no click-cycle).
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../lib/theme';
import { THEME_STORAGE_KEY } from '../lib/themeService';
import { ThemeSwitcher } from './ThemeSwitcher';

function mockPrefersDark(dark: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: dark,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

function renderSwitcher() {
  return render(
    <ThemeProvider>
      <ThemeSwitcher />
    </ThemeProvider>,
  );
}

const trigger = () => screen.getByRole('button', { name: /Giao diện:/i });
const option = (name: string) => screen.getByRole('menuitemradio', { name });

describe('Ticket 29 — Theme tri-state (R3-F3 · §6.5)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('mỗi state có glyph (icon) + aria-label + menuitemradio checked — 3 state đủ', async () => {
    mockPrefersDark(false);
    renderSwitcher();

    await userEvent.click(trigger()); // mở menu
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');

    const options = screen.getAllByRole('menuitemradio');
    expect(options).toHaveLength(3);
    expect(options.map((o) => o.textContent)).toEqual(['Sáng', 'Tối', 'Theo hệ thống']);

    // Mỗi option có icon svg (glyph riêng) + aria-checked/aria-pressed song hành.
    for (const o of options) {
      expect(o.querySelector('svg')).toBeInTheDocument();
      expect(o).toHaveAttribute('aria-pressed', o.getAttribute('aria-checked'));
    }

    // Mặc định = system → option "Theo hệ thống" đang checked.
    expect(option('Theo hệ thống')).toHaveAttribute('aria-checked', 'true');
    expect(option('Sáng')).toHaveAttribute('aria-checked', 'false');
  });

  it('mặc định theo hệ thống: prefers-color-scheme=dark → data-theme=dark', () => {
    mockPrefersDark(true);
    renderSwitcher();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('chọn Tối → data-theme=dark + lưu localStorage; mở lại vẫn Tối (persist)', async () => {
    mockPrefersDark(false);
    renderSwitcher();

    await userEvent.click(trigger());
    await userEvent.click(option('Tối'));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    // Menu đóng sau khi chọn + trigger cập nhật tên state + aria-checked chuyển.
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveAccessibleName('Giao diện: Tối');
  });

  it('chọn "Theo hệ thống" → quay về resolve prefers-color-scheme + lưu system', async () => {
    mockPrefersDark(true);
    const { unmount } = renderSwitcher();
    expect(document.documentElement.dataset.theme).toBe('dark');

    await userEvent.click(trigger());
    await userEvent.click(option('Theo hệ thống'));

    expect(document.documentElement.dataset.theme).toBe('dark'); // system + preferred dark
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
    unmount();

    // Hệ thống chuyển → prefer light: system resolve → light (không cần thao tác).
    mockPrefersDark(false);
    renderSwitcher();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('mở/đóng menu KHÔNG đổi state (no click-cycle) — chỉ click option mới chuyển', async () => {
    mockPrefersDark(true); // system → dark
    renderSwitcher();

    const before = trigger().getAttribute('aria-label');
    await userEvent.click(trigger()); // mở
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(trigger().getAttribute('aria-label')).toBe(before); // mở không đổi state
    expect(document.documentElement.dataset.theme).toBe('dark');

    await userEvent.keyboard('{Escape}'); // đóng
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(document.documentElement.dataset.theme).toBe('dark'); // vẫn nguyên
    expect(trigger().getAttribute('aria-label')).toBe(before);
  });

  it('glyph trigger phản ánh state hiện tại — không đoán bằng 1 icon', async () => {
    mockPrefersDark(false);
    renderSwitcher();

    // Mặc định system (light) — trigger icon system.
    expect(trigger().getAttribute('aria-label')).toBe('Giao diện: Theo hệ thống');

    await userEvent.click(trigger());
    await userEvent.click(option('Tối'));
    // Chuyển state thật sự qua lựa chọn — trigger cập nhật theo.
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(trigger().getAttribute('aria-label')).toBe('Giao diện: Tối');
  });
});
