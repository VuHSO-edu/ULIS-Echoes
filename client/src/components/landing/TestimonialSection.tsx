import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';

/**
 * Testimonial (ticket 26 · design §7.8b · US43 · F9/46a) — Grid 3 quote. Avatar =
 * INITIAL chữ (không stock-face, không ảnh thật). Nội dung là NHÁP từ
 * `docs/content-drafts/testimonials.md`: hiển thị ĐÚNG trạng thái nháp bằng chú
 * thích nhỏ (không phô "lời người thật" — 46a). Pull-quote với hanging quote-mark.
 */
const ITEMS = ['t1', 't2', 't3'] as const;

export function TestimonialSection() {
  const { t } = useTranslation();

  return (
    <section className="testimonial" aria-labelledby="testimonial-title" data-testid="testimonial">
      <div className="container">
        <div className="testimonial__head">
          <h2 id="testimonial-title" className="testimonial__title">
            {t('landing.testimonials.title')}
          </h2>
          <p className="testimonial__draft">{t('landing.testimonials.draftNote')}</p>
        </div>
        <div className="testimonial__grid">
          {ITEMS.map((k) => {
            const name = t(`landing.testimonials.${k}.name`);
            return (
              <blockquote key={k} className="testimonial__card">
                <Icon name="quote" size={26} />
                <p className="testimonial__quote">{t(`landing.testimonials.${k}.quote`)}</p>
                <footer className="testimonial__byline">
                  <span className="testimonial__avatar" aria-hidden="true">
                    {name.charAt(0)}
                  </span>
                  <span className="testimonial__who">
                    <span className="testimonial__name">{name}</span>
                    <span className="testimonial__role">{t(`landing.testimonials.${k}.role`)}</span>
                  </span>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </div>
    </section>
  );
}
