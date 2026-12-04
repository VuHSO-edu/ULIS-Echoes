import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { getStoredTheme, setStoredTheme, resolveTheme, type ThemeMode } from '../lib/themeService';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * ThemeProvider — đọc trạng thái lưu (mặc định 'system'), áp data-theme lên <html>.
 * Lúc mount trong test/browser, đồng bộ lại với DOM hiện tại (index.html đã gán sẵn
 * để tránh flash). Chỉ chuyển màu bằng thuộc tính data-theme, không gây reflow.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => getStoredTheme());

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    setStoredTheme(next);
  }, []);

  // Đồng bộ data-theme khi component mount & khi mode đổi (không flash — thẻ đã set sẵn ở head).
  useEffect(() => {
    setStoredTheme(mode);
  }, [mode]);

  // Theo dõi prefers-color-scheme khi đang ở mode 'system'.
  useEffect(() => {
    if (mode !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => setStoredTheme('system');
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [mode]);

  const value = useMemo(
    () => ({ mode, setMode, resolved: resolveTheme(mode) }),
    [mode, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue & { resolved: 'light' | 'dark' } {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme phải dùng trong <ThemeProvider>');
  return ctx as ThemeContextValue & { resolved: 'light' | 'dark' };
}
