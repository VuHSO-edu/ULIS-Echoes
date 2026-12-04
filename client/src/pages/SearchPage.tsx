import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Trang /search — hoàn thiện ở ticket 20. Đây là khung: đọc q, hiển thị trạng
 * thái chờ dựng để không lỗi chết khi gõ sai/không q (US69).
 */
export function SearchPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';

  return (
    <div className="container page" data-testid="search">
      <h1>{t('pages.search')}</h1>
      {q ? <p>{q}</p> : <p>{t('landing.heroReveal')}</p>}
    </div>
  );
}
