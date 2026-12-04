import { useRef, useState } from 'react';
import type { CatalogCategory, CatalogSubgroup } from '../../lib/catalog';
import { PreviewCard } from './PreviewCard';
import { ComingSoonCard } from './ComingSoonCard';

/** Tên gốc EN nhỏ cạnh H3 danh mục (§7.4 — label taxonomial, không phải eyebrow). */
const EN_ORIGINAL: Record<string, string> = {
  cuisine: 'Cuisine',
  culture: 'Culture',
  architecture: 'Architecture',
};

interface CategoryBlockProps {
  category: CatalogCategory;
  /** Locale thực tế server trả về (bỏ EN nhỏ khi chính là en) */
  locale: string;
}

/**
 * Một khối danh mục của Main Content (§7.4): H3 danh mục → subgroup tabs
 * (segmented, Switcher) → grid card preview.
 *
 * Switcher: mặc định hiện "tất cả" (mỗi nhóm có dữ liệu 1 item thật + 1 thẻ
 * "Sắp cập nhật" gộp các nhóm trống — R3-F4). Bấm tab → chỉ nhóm đó; bấm lại
 * tab đang chọn → về mặc định. Không bao giờ sinh card trống theo số tab.
 */
export function CategoryBlock({ category, locale }: CategoryBlockProps) {
  // null = "tất cả" (chưa bấm subgroup nào)
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const groups: CatalogSubgroup[] = activeKey
    ? category.subgroups.filter((s) => s.key === activeKey)
    : category.subgroups;

  const selectedIndex = activeKey ? category.subgroups.findIndex((s) => s.key === activeKey) : -1;
  // roving tabindex: khi chưa chọn, tab đầu vẫn vào được bằng phím Tab
  const rovingIndex = selectedIndex === -1 ? 0 : selectedIndex;

  const hasEmptyGroup = category.subgroups.some((s) => s.empty);
  // 1 thẻ status gộp: vài nhóm trống cùng danh mục → 1 thẻ "Sắp cập nhật"
  const showStatus = (activeKey === null && hasEmptyGroup) || groups.some((s) => s.empty);

  const focusTab = (index: number) => tabRefs.current[index]?.focus();

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = category.subgroups.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next === -1) return;
    event.preventDefault();
    focusTab(next);
    setActiveKey(category.subgroups[next].key);
  };

  const enName = locale === 'en' ? null : EN_ORIGINAL[category.key];

  return (
    <section
      className="cat-block"
      id={category.key}
      aria-labelledby={`${category.key}-title`}
      data-category={category.key}
    >
      <div className="cat-block__head">
        <h3 className="cat-block__title" id={`${category.key}-title`}>
          {category.label}
          {enName && <span className="cat-block__en">{enName}</span>}
        </h3>
        <div className="cat-block__tabs" role="tablist" aria-label={category.label}>
          {category.subgroups.map((sg, i) => (
            <button
              key={sg.key}
              type="button"
              role="tab"
              id={`tab-${category.key}-${sg.key}`}
              aria-selected={activeKey === sg.key}
              aria-controls={`panel-${category.key}`}
              tabIndex={i === rovingIndex ? 0 : -1}
              className={`cat-block__tab${activeKey === sg.key ? ' is-active' : ''}`}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              onClick={() => setActiveKey((prev) => (prev === sg.key ? null : sg.key))}
              onKeyDown={(e) => handleKeyDown(i, e)}
            >
              {sg.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="cat-block__grid"
        id={`panel-${category.key}`}
        role="tabpanel"
        aria-labelledby={activeKey ? `tab-${category.key}-${activeKey}` : undefined}
        aria-label={activeKey ? undefined : category.label}
      >
        {groups.map((sg) =>
          sg.items.slice(0, 1).map((item) => (
            <PreviewCard key={item.slug} item={item} />
          )),
        )}
        {showStatus && <ComingSoonCard key={`soon-${category.key}`} />}
      </div>
    </section>
  );
}
