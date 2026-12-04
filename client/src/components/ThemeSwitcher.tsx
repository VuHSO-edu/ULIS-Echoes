import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { THEME_OPTIONS } from '../lib/themeService';
import { useTheme } from '../lib/theme';
import { Icon, type IconName } from './icons';

const GLYPHS: Record<string, IconName> = { sun: 'sun', moon: 'moon', system: 'system' };

/**
 * Theme tri-state tường minh (R3-F3): [Sáng] [Tối] [Theo hệ thống] — mỗi state có
 * glyph + aria-label/aria-pressed, KHÔNG click-cycle. Dropdown nhỏ ở header.
 */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const glyph: IconName = GLYPHS[mode] || 'system';

  return (
    <div className="theme-switch" ref={rootRef}>
      <button
        type="button"
        className="theme-switch__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('theme.switchAria', { name: t(`theme.${mode}`) })}
        aria-pressed={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={glyph} size={18} />
      </button>
      {open && (
        <div className="theme-switch__menu" role="menu" aria-label={t('theme.label')}>
          {THEME_OPTIONS.map((opt) => {
            const selected = opt.mode === mode;
            return (
              <button
                key={opt.mode}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                aria-pressed={selected}
                aria-label={t(`theme.${opt.mode}`)}
                className="theme-switch__option"
                onClick={() => {
                  setMode(opt.mode);
                  setOpen(false);
                }}
              >
                <Icon name={GLYPHS[opt.glyph]} size={16} />
                <span>{t(`theme.${opt.mode}`)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
