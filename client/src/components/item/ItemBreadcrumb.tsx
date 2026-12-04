import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ItemData } from '../../lib/item';

/**
 * Breadcrumb (§8): `Trang chủ / Ẩm thực / Phở` — tên theo lang đang chọn
 * (Trang chủ từ i18n chrome; nhãn danh mục + tên mục từ item API theo locale).
 * Không wrap, body face (49b).
 */
export function ItemBreadcrumb({ item }: { item: ItemData }) {
  const { t } = useTranslation();

  return (
    <nav className="breadcrumb" aria-label={t('item.breadcrumb')} data-testid="item-breadcrumb">
      <ol className="breadcrumb__list">
        <li className="breadcrumb__item">
          <Link to="/" className="breadcrumb__link">
            {t('nav.home')}
          </Link>
        </li>
        <li className="breadcrumb__item breadcrumb__item--mid">
          <span className="breadcrumb__sep" aria-hidden="true">
            /
          </span>
          <span className="breadcrumb__label">{item.category_label}</span>
        </li>
        <li className="breadcrumb__item breadcrumb__item--current" aria-current="page">
          <span className="breadcrumb__sep" aria-hidden="true">
            /
          </span>
          <span className="breadcrumb__label">{item.name}</span>
        </li>
      </ol>
    </nav>
  );
}
