import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LotusLogo } from '../Logo';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { ThemeSwitcher } from '../ThemeSwitcher';
import { Icon } from '../icons';

/**
 * Header — search-led bar (design §6.4). Sticky 68px (--header-h).
 * Wordmark "Sắc Việt" + slogan ngắn BẮT BUỘC "Tinh hoa ẩm thực & văn hóa Việt"
 * (R6-F1, US65). Search pill trỏ /search · nav 3 danh mục · lang · theme · login.
 * ≤800px: burger + overlay (nav/search/lang/theme).
 */
export function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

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
          <span className="brand__slogan">{t('app.sloganShort')}</span>
        </Link>

        <form className="search-pill" role="search" onSubmit={submitSearch}>
          <Icon name="search" size={18} className="search-pill__icon" />
          <input
            type="search"
            className="search-pill__input"
            name="q"
            placeholder={t('nav.search')}
            aria-label={t('nav.search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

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
          <button type="button" className="btn btn--secondary btn--sm">
            {t('nav.login')}
          </button>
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
            <form className="search-pill" role="search" onSubmit={(e) => { submitSearch(e); setMenuOpen(false); }}>
              <Icon name="search" size={18} className="search-pill__icon" />
              <input
                type="search"
                className="search-pill__input"
                name="q"
                placeholder={t('nav.search')}
                aria-label={t('nav.search')}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <div className="site-menu-overlay__controls">
              <LanguageSwitcher />
              <ThemeSwitcher />
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setMenuOpen(false)}>
                {t('nav.login')}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
