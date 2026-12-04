import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { Header } from './Header';
import { Footer } from './Footer';

/**
 * Layout chung toàn SPA: Header + <Outlet> + Footer. Mọi route (kể cả 404) giữ
 * header/footer (US69). Đồng bộ <html lang> + document.title theo chrome/i18n.
 */
export function Layout() {
  const { t } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage || 'vi';
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  }, [t]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        {t('nav.home')}
      </a>
      <Header />
      <main id="main" className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
