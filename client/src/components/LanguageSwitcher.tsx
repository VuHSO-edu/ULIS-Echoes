import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_OPTIONS, STORAGE_KEY, i18n, type Locale } from '../i18n';
import { Icon } from './icons';

/**
 * Bộ chuyển ngôn ngữ — dropdown "tên gốc + code" (Tiếng Việt (VI) · English (EN)
 * · 中文 (中文) · 한국어 (KO) · 日本語 (JA) · Français (FR)). KHÔNG cờ/flag (R6-F18).
 * Tick mục đang chọn; đóng khi click ngoài/Esc.
 */
export function LanguageSwitcher() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const current = (i18n.resolvedLanguage || 'vi') as Locale;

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

  const choose = (code: Locale) => {
    localStorage.setItem(STORAGE_KEY, code);
    i18n.changeLanguage(code);
    setOpen(false);
  };

  return (
    <div className="lang-switch" ref={rootRef}>
      <button
        type="button"
        className="lang-switch__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('lang.currentAria', { code: current.toUpperCase() })}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="globe" size={18} />
        <span className="lang-switch__code">{current.toUpperCase()}</span>
        <Icon name="chevron-down" size={16} className="lang-switch__caret" />
      </button>
      {open && (
        <ul className="lang-switch__menu" role="listbox" aria-label={t('lang.label')}>
          {LANGUAGE_OPTIONS.map((opt) => {
            const selected = opt.code === current;
            return (
              <li key={opt.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => choose(opt.code)}
                  aria-label={t('lang.optionAria', { name: opt.native })}
                >
                  <span>
                    {opt.native} ({opt.codeLabel})
                  </span>
                  {selected && <Icon name="check" size={16} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
