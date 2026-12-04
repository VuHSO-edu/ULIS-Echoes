import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Trang /item/:slug — hoàn thiện ở ticket 08. Khung sẵn để route render được ở
 * skeleton; ticket 08 sẽ đọc API theo slug + locale.
 */
export function ItemPage() {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  return (
    <div className="container page" data-testid="item" data-slug={slug}>
      <h1>{slug}</h1>
      <p>{t('landing.heroReveal')}</p>
    </div>
  );
}
