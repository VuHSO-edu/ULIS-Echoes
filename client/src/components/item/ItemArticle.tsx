import { useTranslation } from 'react-i18next';
import type { ItemData } from '../../lib/item';

/**
 * Khối ảnh + bài viết (§8): ảnh slot 16:9 trái (type-at-scale §5.3 — tên mục chữ
 * serif trên giấy, `data-slot="placeholder"` khi chưa có ảnh thật) + bài 4 đoạn
 * phải (prose 64ch · line-height 1.65 · US56). Đây đồng thời là tabpanel cho
 * language tabs (aria-controls/aria-labelledby liên kết 2 chiều).
 */
export function ItemArticle({ item }: { item: ItemData }) {
  const { t } = useTranslation();

  return (
    <section className="item-article" lang={item.locale}>
      <figure className="item-media" data-slot={item.image_url ? 'image' : 'placeholder'}>
        <div className="item-media__frame">
          {item.image_url ? (
            <img src={item.image_url} alt="" width={1200} height={675} />
          ) : (
            <span className="item-media__ph" aria-hidden="true">
              {item.name}
            </span>
          )}
        </div>
        <figcaption className="item-media__caption">{t('item.imageCaption')}</figcaption>
      </figure>

      <div className="item-article__prose" id="item-panel" role="tabpanel" aria-labelledby={`item-tab-${item.locale}`}>
        {item.sections.map((paragraph, index) => (
          <p className="item-article__p" key={`${item.slug}-${index}`}>
            <span className="item-article__n" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}
