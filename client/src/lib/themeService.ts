/**
 * Theme tri-state — service thuần (mock dễ trong smoke test).
 * Giá trị: 'light' | 'dark' | 'system'. Mặc định 'system' theo prefers-color-scheme.
 * Lưu lựa chọn vào localStorage ('sv.theme'); áp dụng bằng data-theme trên <html>.
 */
export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'sv.theme';

export const THEME_OPTIONS: ReadonlyArray<{ mode: ThemeMode; glyph: 'sun' | 'moon' | 'system' }> = [
  { mode: 'light', glyph: 'sun' },
  { mode: 'dark', glyph: 'moon' },
  { mode: 'system', glyph: 'system' },
];

export function systemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function isThemeMode(value: string | null | undefined): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function getStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(raw) ? raw : 'system';
  } catch {
    return 'system';
  }
}

/** Resolve mode → theme thực tế áp lên documentElement. */
export function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') return systemPrefersDark() ? 'dark' : 'light';
  return mode;
}

export function applyTheme(mode: ThemeMode, root: Document = document): void {
  root.documentElement.dataset.theme = resolveTheme(mode);
}

export function setStoredTheme(mode: ThemeMode, root: Document = document): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* localStorage hạn chế — bỏ qua */
  }
  applyTheme(mode, root);
}
