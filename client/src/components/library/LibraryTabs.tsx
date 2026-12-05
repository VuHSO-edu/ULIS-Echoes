import { useTranslation } from 'react-i18next';
import type { KeyboardEvent } from 'react';

/** 3 tab /my-library (design §10 — §6.10 pattern 1: underline 2px, không pill). */
export type LibraryTabKey = 'favorites' | 'notes' | 'bookmarks';

const TABS: ReadonlyArray<{ key: LibraryTabKey; id: string }> = [
  { key: 'favorites', id: 'lib-tab-favorites' },
  { key: 'notes', id: 'lib-tab-notes' },
  { key: 'bookmarks', id: 'lib-tab-bookmarks' },
];

/** Nhãn tab theo i18n chrome (không phải nội dung — nội dung chạy theo API locale). */
function tabLabel(t: (k: string) => string, key: LibraryTabKey): string {
  return t(`library.tabs.${key}`);
}

/**
 * Tablist 3 mục trên /my-library (design §10). Giống ItemTabs: nút + ArrowLeft/Right
 * rô ving; panel kích hoạt có `aria-selected` — panel con render ở MyLibraryPage.
 */
export function LibraryTabs({
  tab,
  onChange,
}: {
  tab: LibraryTabKey;
  onChange: (tab: LibraryTabKey) => void;
}) {
  const { t } = useTranslation();

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = TABS[(index + delta + TABS.length) % TABS.length];
    onChange(next.key);
    document.getElementById(next.id)?.focus();
  };

  return (
    <div
      className="library-tabs"
      role="tablist"
      aria-label={t('pages.library')}
      data-testid="library-tabs"
    >
      {TABS.map((tabDef, index) => {
        const active = tabDef.key === tab;
        return (
          <button
            key={tabDef.key}
            id={tabDef.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="library-panel"
            className={`library-tabs__tab${active ? ' is-active' : ''}`}
            onClick={() => onChange(tabDef.key)}
            onKeyDown={(event) => onKeyDown(event, index)}
            data-tab={tabDef.key}
          >
            {tabLabel(t, tabDef.key)}
          </button>
        );
      })}
    </div>
  );
}
