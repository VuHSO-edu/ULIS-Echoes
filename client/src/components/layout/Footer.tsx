import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LotusLogo } from '../Logo';

/**
 * Footer — mast (design §6.6). Wordmark lớn trên, 3 khối link + liên hệ placeholder
 * (email/phone + Facebook · Zalo · Instagram), legal + chú thích nháp. Dữ liệu liên
 * hệ là placeholder `data-slot` — hiển thị đúng trạng thái chờ, không làm thành thật.
 */
export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="site-footer" data-testid="footer">
      <div className="container site-footer__inner">
        <div className="site-footer__mast">
          <LotusLogo size={40} className="site-footer__mark" />
          <span className="site-footer__word">{t('app.name')}</span>
        </div>

        <div className="site-footer__cols">
          <div className="site-footer__col">
            <h3>{t('footer.explore')}</h3>
            <ul>
              <li><Link to="/#cuisine">{t('nav.cuisine')}</Link></li>
              <li><Link to="/#culture">{t('nav.culture')}</Link></li>
              <li><Link to="/#architecture">{t('nav.architecture')}</Link></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3>{t('footer.project')}</h3>
            <ul>
              <li><a href="#" data-slot="partners-link">{t('footer.join')}</a></li>
              <li><a href="#" data-slot="google-forms-url">{t('footer.forms')}</a></li>
              <li><a href="#" data-slot="faq-anchor">{t('footer.faq')}</a></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3>{t('footer.contact')}</h3>
            <ul>
              <li data-slot="contact-email">{t('footer.email')} · {t('footer.placeholder')}</li>
              <li data-slot="contact-phone">{t('footer.phone')} · {t('footer.placeholder')}</li>
              <li data-slot="contact-facebook">{t('footer.facebook')}</li>
              <li data-slot="contact-zalo">{t('footer.zalo')}</li>
              <li data-slot="contact-instagram">{t('footer.instagram')}</li>
            </ul>
          </div>
        </div>

        <div className="site-footer__legal">
          <p>{t('footer.rights')}</p>
          <p>{t('footer.draft')}</p>
        </div>
      </div>
    </footer>
  );
}
