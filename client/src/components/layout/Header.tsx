import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LotusLogo } from '../Logo';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { ThemeSwitcher } from '../ThemeSwitcher';
import { UserMenu } from '../auth/UserMenu';
import { Icon } from '../icons';
import { SearchBar } from '../search/SearchBar';
import { CameraPopup } from '../search/CameraPopup';

/**
 * Header — search-led bar (design §6.4). Sticky 68px (--header-h).
 * Wordmark "Sắc Việt" (aria-label giữ slogan đầy đủ chỉ cho screen reader).
 * Theo yêu cầu client: BỎ slogan ngắn "Tinh hoa ẩm thực & văn hóa Việt" cạnh
 * wordmark (deviation R6-F1/US65 do client chỉ đạo). SearchBar autocomplete
 * trỏ /search hoặc /item/:slug (ticket 21) + icon camera mở popup tìm bằng ảnh
 * (ticket 22) · nav 3 danh mục · lang · theme · login. ≤800px: burger + overlay.
 */
export function Header() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header" data-testid="header">
      <div className="container site-header__inner">
        <Link
          to="/"
          className="brand"
          aria-label={t('app.sloganFull')}
          onClick={closeMenu}
        >
          <LotusLogo size={28} className="brand__mark" />
          <span className="brand__word">{t('app.name')}</span>
        </Link>

        <SearchBar onCameraClick={() => setCameraOpen(true)} />

        <nav className="site-nav" aria-label={t('nav.home')}>
          <Link to="/#cuisine" className="site-nav__link" onClick={closeMenu}>
            {t('nav.cuisine')}
          </Link>
          <Link to="/#culture" className="site-nav__link" onClick={closeMenu}>
            {t('nav.culture')}
          </Link>
          <Link to="/#architecture" className="site-nav__link" onClick={closeMenu}>
            {t('nav.architecture')}
          </Link>
        </nav>

        <div className="site-header__controls">
          <LanguageSwitcher />
          <ThemeSwitcher />
          <UserMenu />
        </div>

        <button
          type="button"
          className="site-header__burger"
          aria-expanded={menuOpen}
          aria-controls="site-menu-overlay"
          aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
        </button>
      </div>

      {menuOpen && (
        <div className="site-menu-overlay" id="site-menu-overlay">
          <div className="container site-menu-overlay__inner">
            <nav className="site-menu-overlay__nav" aria-label={t('nav.home')}>
              <Link to="/#cuisine" onClick={() => setMenuOpen(false)}>{t('nav.cuisine')}</Link>
              <Link to="/#culture" onClick={() => setMenuOpen(false)}>{t('nav.culture')}</Link>
              <Link to="/#architecture" onClick={() => setMenuOpen(false)}>{t('nav.architecture')}</Link>
            </nav>
            <SearchBar
              onNavigate={closeMenu}
              onCameraClick={() => {
                setMenuOpen(false);
                setCameraOpen(true);
              }}
            />
            <div className="site-menu-overlay__controls">
              <LanguageSwitcher />
              <ThemeSwitcher />
              <UserMenu />
            </div>
          </div>
        </div>
      )}

      <CameraPopup
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onNavigate={closeMenu}
      />
    </header>
  );
}
