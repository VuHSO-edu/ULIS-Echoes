import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { CatalogItem } from '../../lib/catalog';
import { AudioButton } from './AudioButton';

/**
 * Card preview item (§6.7): ảnh 16:10 (slot — type-at-scale cục bộ §5.3 khi chưa
 * có ảnh thật) + tag (nhãn con) + loa nhỏ riêng + tên H3 + tag chủ đề. Click card
 * → /item/:slug. Card chuỗi mờ: shadow-1, không viền (F24); hover nâng 1px trên
 * container, ảnh KHÔNG scale (11).
 */
export function PreviewCard({ item }: { item: CatalogItem }) {
  const { t } = useTranslation();

  return (
    <article className="card-preview" data-testid="preview-card" data-slug={item.slug}>
      <Link
        to={`/item/${item.slug}`}
        className="card-preview__link"
        aria-label={t('content.openItem', { name: item.name })}
      >
        <div className="card-preview__media" data-slot={item.image_url ? 'image' : 'placeholder'}>
          {item.image_url ? (
            <img src={item.image_url} alt="" width={800} height={500} />
          ) : (
            <span className="card-preview__ph" aria-hidden="true">
              {item.name}
            </span>
          )}
          <span className="card-preview__tag">{item.subgroup_label}</span>
        </div>
        <h3 className="card-preview__title">{item.name}</h3>
        <p className="card-preview__topics">{item.tags}</p>
      </Link>
      <AudioButton label={item.name} className="card-preview__audio" />
    </article>
  );
}
