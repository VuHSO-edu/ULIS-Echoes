import { useTranslation } from 'react-i18next';
import type { KeyboardEvent } from 'react';
import { i18n } from '../../i18n';

/**
 * Language tabs trên trang /item/:slug (§6.10 pattern 1 · §8).
 * Wireframe: VI · EN · 中文 · 한국어 · 日本語 · FR (chữ native, label dòng-tab).
 * Đổi tab → i18n.changeLanguage → toàn bộ khối (breadcrumb/tên/phiên âm/bài/từ vựng)
 * refetch theo locale mới — KHÔNG navigate nên giữ vị trí cuộn, không mất state (US15).
 * Tablist đủ keyboard: Enter/Space (nút) + ArrowLeft/Right chuyển tab (rô ving).
 */
export const ITEM_TABS: ReadonlyArray<{ code: string; label: string }> = [
  { code: 'vi', label: 'VI' },
  { code: 'en', label: 'EN' },
  { code: 'zh', label: '中文' },
  { code: 'ko', label: '한국어' },
  { code: 'ja', label: '日本語' },
  { code: 'fr', label: 'FR' },
];

export function ItemTabs({ locale }: { locale: string }) {
  const { t } = useTranslation();

  const select = (code: string) => {
    if (code === locale) return;
    void i18n.changeLanguage(code);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + ITEM_TABS.length) % ITEM_TABS.length;
    select(ITEM_TABS[next].code);
    document.getElementById(`item-tab-${ITEM_TABS[next].code}`)?.focus();
  };

  return (
    <div className="item-tabs" role="tablist" aria-label={t('lang.label')} data-testid="item-tabs">
      {ITEM_TABS.map((tab, index) => {
        const active = tab.code === locale;
        return (
          <button
            key={tab.code}
            id={`item-tab-${tab.code}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="item-panel"
            aria-label={t('item.tabAria', { name: tab.label })}
            className={`item-tabs__tab${active ? ' is-active' : ''}`}
            onClick={() => select(tab.code)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
