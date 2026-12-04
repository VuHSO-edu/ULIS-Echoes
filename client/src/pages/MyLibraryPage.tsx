import { useTranslation } from 'react-i18next';

/**
 * Trang /my-library — gated (hoàn thiện ở ticket 14 + auth 11–13).
 * Khung sẵn để route render được ở skeleton.
 */
export function MyLibraryPage() {
  const { t } = useTranslation();
  return (
    <div className="container page" data-testid="my-library">
      <h1>{t('pages.library')}</h1>
      <p>{t('landing.heroReveal')}</p>
    </div>
  );
}
