import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LotusLogo } from '../Logo';
import { Icon } from '../icons';

/**
 * Footer — mast (design §6.6 · ticket 28). Wordmark lớn trên, 3 khối link +
 * liên hệ placeholder (email/phone + Facebook · Zalo · Instagram), legal +
 * credit ảnh library + chú thích nháp. Mọi "kênh thật" chưa có dữ liệu đều là
 * placeholder `data-slot` (href="#" + màu muted) — hiển thị ĐÚNG trạng thái
 * chờ, không làm thành thật (16-placeholder). Anchor #partner/#faq trỏ tới CTA
 * và FAQ trên landing. Hiện đồng nhất mọi route qua Layout (kể cả 404).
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
            </ul>
          </div>

          <div className="site-footer__col">
            <h3>{t('footer.project')}</h3>
            <ul>
              <li><Link to="/#partner">{t('footer.join')}</Link></li>
              {/* Google Forms — URL thật chờ material: placeholder data-slot, không bịa. */}
              <li><a href="#" data-slot="google-forms-url">{t('footer.forms')}</a></li>
              <li><Link to="/#faq">{t('footer.faq')}</Link></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3>{t('footer.contact')}</h3>
            <ul className="site-footer__contact-list">
              <li>
                <Icon name="map-pin" size={16} className="site-footer__contact-icon" />
                <span>Số 2, Phạm Văn Đồng, Cầu Giấy, Hà Nội.</span>
              </li>
              <li>
                <Icon name="user" size={16} className="site-footer__contact-icon" />
                <span>Nghiêm Đức Anh (Leader).</span>
              </li>
              <li>
                <Icon name="mail" size={16} className="site-footer__contact-icon" />
                <a href="mailto:ducsanh06@gmail.com">ducsanh06@gmail.com</a>
              </li>
              <li>
                <Icon name="phone" size={16} className="site-footer__contact-icon" />
                <a href="tel:0981925506">0981925506</a>
              </li>
            </ul>
            <div className="site-footer__socials">
              <a href="#" className="site-footer__social-btn" data-slot="social-facebook" aria-label={t('footer.facebook')}>
                {t('footer.facebook')}
              </a>
              <a href="#" className="site-footer__social-btn" data-slot="social-zalo" aria-label={t('footer.zalo')}>
                {t('footer.zalo')}
              </a>
              <a href="#" className="site-footer__social-btn" data-slot="social-instagram" aria-label={t('footer.instagram')}>
                {t('footer.instagram')}
              </a>
            </div>
          </div>
        </div>

        <div className="site-footer__legal">
          <p>{t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
}
