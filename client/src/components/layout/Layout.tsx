import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { Header } from './Header';
import { Footer } from './Footer';
import { scrollToSection } from '../../lib/scroll';

/**
 * Layout chung toàn SPA: Header + <Outlet> + Footer. Mọi route (kể cả 404) giữ
 * header/footer (US69). Đồng bộ <html lang> + document.title theo chrome/i18n.
 */
export function Layout() {
  const { t } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage || 'vi';
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  }, [t, i18n.resolvedLanguage]);

  // Nav 3 danh mục + footer trỏ `/#cuisine|#culture|#architecture`. React Router
  // điều hướng bằng history.pushState nên trình duyệt KHÔNG tự cuộn tới hash
  // (native scroll chỉ chạy khi bấm <a href="#…"> thuần). Cuộn thủ công sau khi
  // section mount — phần bù sticky header đã nằm ở scroll-margin-top (content.css).
  useEffect(() => {
    const target = (location.hash || '').replace(/^#/, '');
    if (target) scrollToSection(target);
  }, [location.pathname, location.hash]);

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
