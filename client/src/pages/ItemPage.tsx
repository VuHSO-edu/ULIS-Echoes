import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { i18n } from '../i18n';
import { useItem } from '../hooks/useItem';
import { NotFoundPage } from './NotFoundPage';
import { AudioButton } from '../components/content/AudioButton';
import { ItemBreadcrumb } from '../components/item/ItemBreadcrumb';
import { ItemTabs } from '../components/item/ItemTabs';
import { ItemArticle } from '../components/item/ItemArticle';
import { ItemVocabulary } from '../components/item/ItemVocabulary';
import { ItemSkeleton } from '../components/item/ItemSkeleton';
import { CommunitySection } from '../components/community/CommunitySection';

/**
 * Trang chi tiết `/item/:slug` (ticket 08 · US15/16/56/57/69):
 * breadcrumb → tabs 6 ngôn ngữ → ảnh slot + bài 4 đoạn → bộ từ vựng 4 bậc.
 * - Đổi tab = đổi locale chung (i18n) → refetch nội dung, giữ state + cuộn (US15).
 * - Slug sai → server 404 NOT_FOUND → render NotFoundPage ngay trong Layout
 *   (giữ header/footer + nút "Về trang chủ" · US69).
 * - Loading: skeleton theo shape (§12.1); error API: retry cục bộ, giữ layout (§12.3).
 */
export function ItemPage() {
  const { t } = useTranslation();
  const { slug = '' } = useParams<{ slug: string }>();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();
  const { data, loading, error, notFound, refresh } = useItem(slug, locale);

  // Slug không tồn tại → trang 404 riêng (giữ header/footer qua Layout) — US69.
  if (notFound) return <NotFoundPage />;

  return (
    <div className="item-page container page" data-testid="item" data-slug={slug}>
      {data && <ItemBreadcrumb item={data} />}
      <ItemTabs locale={locale} />

      {error && !data && (
        <div className="item-page__error" role="alert">
          <p>{t('item.error')}</p>
          <button type="button" className="btn btn--secondary" onClick={refresh}>
            {t('item.retry')}
          </button>
        </div>
      )}

      {!data && loading && (
        <>
          <p className="item-page__status" role="status">
            {t('item.loading')}
          </p>
          <ItemSkeleton />
        </>
      )}

      {data && (
        <div className="item-page__body" aria-busy={loading}>
          <header className="item-title">
            <h1 id="item-title" className="item-title__name">
              {data.name}
            </h1>
            <span className="item-title__phonetic">{data.phonetic}</span>
            <span className="item-title__audio">
              {/* name_vi — nút loa tên mục luôn phát âm mẫu tiếng Việt (ticket 15 · US17) */}
              <AudioButton label={data.name_vi} />
              <span className="item-title__audio-label">{t('content.audioSample')}</span>
            </span>
          </header>

          <ItemArticle item={data} />
          <ItemVocabulary vocabulary={data.vocabulary} locale={data.locale} />

          {/* Teaser Script Library (ticket 18) — link về section trên landing */}
          <aside className="item-page__teaser" data-testid="item-script-teaser">
            <h2 className="item-page__teaser-title">{t('script.itemTeaserTitle')}</h2>
            <p className="item-page__teaser-body">{t('script.itemTeaserBody')}</p>
            <Link to="/#script-library" className="btn btn--secondary">
              {t('script.itemTeaserCta')}
            </Link>
          </aside>
        </div>
      )}

      {/* Community — feed đầy đủ cũng trên trang item (ticket 24 · §7.7) */}
      {data && <CommunitySection />}
    </div>
  );
}
