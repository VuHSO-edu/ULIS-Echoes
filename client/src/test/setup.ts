/**
 * Vitest setup — jsdom environment.
 * - jest-dom matchers
 * - matchMedia polyfill (jsdom thiếu addEventListener của MediaQueryList)
 * - chạy initI18n một lần (tài nguyên nội bộ, đồng bộ khi useSuspense: false)
 * - clean localStorage giữa các test
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { initI18n, i18n } from '../i18n';

// i18n — tài nguyên nội bộ, không backend; đảm bảo đã init trước khi test render.
beforeAll(async () => {
  await initI18n();
});

// jsdom không implement addEventListener/removeEventListener trên MediaQueryList
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

beforeEach(async () => {
  window.localStorage.clear();
  document.documentElement.dataset.theme = 'light';
  // reset về vi (language switch test thay đổi lựa chọn toàn cục)
  await i18n.changeLanguage('vi');
});

afterEach(() => {
  cleanup();
});
