import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LotusLogo } from '../components/Logo';

/**
 * Trang 404 riêng (US69) — giữ header/footer (Layout), nút "Về trang chủ".
 */
export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="container page page--centered" data-testid="not-found">
      <LotusLogo size={64} />
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <Link to="/" className="btn btn--primary">
        {t('notFound.home')}
      </Link>
    </div>
  );
}
