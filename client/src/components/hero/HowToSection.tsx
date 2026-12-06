import { useTranslation } from 'react-i18next';

/**
 * Section "Cách dùng" (ticket 25 · design §7.3 · US42) — quy trình người dùng
 * thật đi qua (tra → học → nói), không phải feature-list trừu tượng. `<ol>`
 * thật + counter; tiêu đề nén ≤6 từ (R3-F13); số tròn display font (§7.3);
 * không `01` overline. 3→2 hàng (2+1) ở mobile.
 */
export function HowToSection() {
  const { t } = useTranslation();
  const steps = [1, 2, 3] as const;

  return (
    <section className="steps" aria-labelledby="steps-title" data-testid="steps">
      <div className="container">
        <h2 id="steps-title" className="steps__title">
          {t('landing.steps.title')}
        </h2>
        <ol className="steps__list">
          {steps.map((n) => (
            <li key={n} className="steps__item">
              <span className="steps__num" aria-hidden="true">
                {n}
              </span>
              <h3 className="steps__item-title">{t(`landing.steps.step${n}.title`)}</h3>
              <p className="steps__item-body">{t(`landing.steps.step${n}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
