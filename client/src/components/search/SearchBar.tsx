import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { Icon } from '../icons';
import { Highlight } from './Highlight';
import { useSearchSuggestions } from '../../hooks/useSearchSuggestions';
import type { SearchHint } from '../../lib/search';

/**
 * SearchBar + autocomplete (ticket 21 · §6.3 · US3/38–39/67) — dùng ở Header
 * (và Hero khi ticket 25 đến). Debounce 300ms → ≤6 gợi ý từ chính search API
 * (exact-first, ưu tiên locale đang chọn, dấu-insensitive):
 *  - Enter khi CHƯA chọn gợi ý → `/search?q=…` (search page 20)
 *  - Chọn gợi ý → `/item/:slug` (mục/từ vựng) hoặc `/#script-library` (script)
 *  - Không khớp chính xác → dòng «Có thể bạn muốn tìm «…»?» trong dropdown (US67)
 *  - Không có gợi ý → trạng thái rỗng rõ (US69)
 *  - Bàn phím ↑↓ chọn · Enter đi · Esc đóng; combobox a11y (aria-expanded,
 *    aria-activedescendant, role=listbox/option). Icon camera là slot — ticket 22
 *    sẽ bật popup qua `onCameraClick`.
 */

export interface SearchBarProps {
  /** Đóng menu overlay sau khi điều hướng (khi SearchBar nằm trong header burger) */
  onNavigate?: () => void;
  /** Slot icon camera — ticket 22 mở popup tìm bằng ảnh */
  onCameraClick?: () => void;
  /** Debounce (ms) trước khi gọi search API — test truyền 0 để deterministic */
  debounceDelay?: number;
  className?: string;
}

interface SearchOption {
  id: string;
  kind: SearchHint['kind'] | 'suggestion';
  target: string;
  label: string;
  matchedLocale?: string;
  exact?: boolean;
}

export function SearchBar({ onNavigate, onCameraClick, debounceDelay = 300, className = '' }: SearchBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const { data, hints, loading, error } = useSearchSuggestions(query, locale, debounceDelay);

  const trimmed = query.trim();
  const listId = useId();

  /** «Có thể bạn muốn tìm «phở»?» — chỉ khi có kết quả nhưng không khớp chính xác (US67). */
  const suggestion = data && !data.has_exact && data.suggestion ? data.suggestion : null;

  const options: SearchOption[] = useMemo(() => {
    const opts: SearchOption[] = hints.map((h) => ({ ...h }));
    if (suggestion) {
      opts.push({
        id: 'suggestion',
        kind: 'suggestion',
        target: `/search?q=${encodeURIComponent(suggestion.term)}`,
        label: t('search.suggestion', { query: suggestion.term }),
        matchedLocale: 'vi',
        exact: false,
      });
    }
    return opts;
  }, [hints, suggestion, t]);

  const go = (target: string) => {
    navigate(target);
    setOpen(false);
    setActive(-1);
    onNavigate?.();
  };

  const submitQuery = () => go(`/search?q=${encodeURIComponent(trimmed)}`);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a < options.length - 1 ? a + 1 : a));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open && active > 0) setActive((a) => a - 1);
      else if (open && active === 0) setActive(-1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const opt = active >= 0 && active < options.length ? options[active] : null;
      if (opt) go(opt.target);
      else if (trimmed) submitQuery();
    }
  };

  const dropdownVisible = open && trimmed.length > 0;
  const empty = dropdownVisible && !loading && !error && options.length === 0;

  return (
    <div
      className={`searchbar ${className}`.trim()}
      data-testid="searchbar"
      onBlur={(e) => {
        // Đóng khi focus rời khỏi cả widget (click option giữ focus nhờ mousedown.prevent)
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <form className="searchbar__pill" role="search" onSubmit={(e) => { e.preventDefault(); if (trimmed) submitQuery(); }}>
        <Icon name="search" size={18} className="searchbar__icon" />
    <input
          type="search"
          className="searchbar__input"
          name="q"
          placeholder={t('nav.search')}
          aria-label={t('nav.search')}
          role="combobox"
          aria-expanded={dropdownVisible}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 && open ? options[active]?.id : undefined}
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {onCameraClick && (
          <button
            type="button"
            className="searchbar__camera"
            aria-label={t('search.camera')}
            title={t('search.camera')}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onCameraClick}
          >
            <Icon name="camera" size={18} />
          </button>
        )}
      </form>

      {dropdownVisible && (
        <div className="searchbar__pop" id={listId} role="listbox" aria-label={t('search.hintList')}>
          {options.map((opt, i) => (
            <a
              key={opt.id}
              id={opt.id}
              role="option"
              aria-selected={i === active}
              className={`searchbar__option${i === active ? ' is-active' : ''}`}
              data-kind={opt.kind}
              href={opt.target}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => { e.preventDefault(); go(opt.target); }}
            >
              <span className="searchbar__option-label">
                {opt.kind === 'suggestion' ? opt.label : <Highlight text={opt.label} query={trimmed} />}
              </span>
              {opt.kind === 'vocabulary' || opt.kind === 'script' ? (
                <span className="searchbar__option-tag">{t(`search.tag.${opt.kind}`)}</span>
              ) : null}
            </a>
          ))}
          {loading && data === null && (
            <p className="searchbar__status" role="status">{t('search.hintLoading')}</p>
          )}
          {error && data === null && (
            <p className="searchbar__status" role="alert">{t('search.error')}</p>
          )}
          {empty && (
            <p className="searchbar__status searchbar__status--empty" data-testid="searchbar-empty">
              {t('search.noHints')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
