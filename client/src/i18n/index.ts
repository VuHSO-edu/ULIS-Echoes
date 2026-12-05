/**
 * i18next — chrome đa ngôn ngữ (6 ngôn ngữ theo SPEC).
 * Mặc định `vi`, lưu lựa chọn vào localStorage ('sv.lang').
 * Nội dung (item/vocab/script) đi qua API, ngoài phạm vi chrome này.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { vi } from './locales/vi';
import { en } from './locales/en';
import { zh } from './locales/zh';
import { ko } from './locales/ko';
import { ja } from './locales/ja';
import { fr } from './locales/fr';

export const LOCALE_CODES = ['vi', 'en', 'zh', 'ko', 'ja', 'fr'] as const;
export type Locale = (typeof LOCALE_CODES)[number];

export const STORAGE_KEY = 'sv.lang';

/** Tên ngôn ngữ native + code — dùng cho dropdown (không cờ, R6-F18). */
export const LANGUAGE_OPTIONS: ReadonlyArray<{ code: Locale; native: string; codeLabel: string }> = [
  { code: 'vi', native: 'Tiếng Việt', codeLabel: 'VI' },
  { code: 'en', native: 'English', codeLabel: 'EN' },
  { code: 'zh', native: '中文', codeLabel: '中文' },
  { code: 'ko', native: '한국어', codeLabel: 'KO' },
  { code: 'ja', native: '日本語', codeLabel: 'JA' },
  { code: 'fr', native: 'Français', codeLabel: 'FR' },
];

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (LOCALE_CODES as readonly string[]).includes(value);
}

export function getStoredLocale(): Locale {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(raw) ? raw : 'vi';
  } catch {
    return 'vi';
  }
}

export function initI18n(): Promise<unknown> {
  if (i18n.isInitialized) return Promise.resolve(i18n);
  const resources = { vi, en, zh, ko, ja, fr };
  return i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: getStoredLocale(),
      fallbackLng: 'vi',
      interpolation: { escapeValue: false },
      returnNull: false,
      react: { useSuspense: false },
      // KHÔNG defer init qua setTimeout — đảm bảo init() xong đồng bộ thì chuỗi
      // `initI18n().then(render)` mới render (không frame đầu hiện key `t(...)`).
      initImmediate: false,
    });
}

export { i18n };
