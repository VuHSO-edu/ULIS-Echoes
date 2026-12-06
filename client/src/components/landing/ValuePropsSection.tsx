import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from '../icons';

/**
 * Value Props (ticket 26 · design §7.6 · US49–52) — Bento 2×2 (8/4 + 4/8, lead
 * tile hơi to hơn). Nơi DUY NHẤT trên trang chứa các con số khóa
 * "60–80% · 82% · 78%" (F11 — không lặp ở hero). Số = chữ tabular to
 * (`--color-accent`/display) ở 2 card đầu (82/78 là cặp dòng, không vạch đếm).
 * Card: icon nhỏ (không coin màu — F5) + H3 + body; giấy paper-1 + hairline.
 */
const CARDS: Array<{ key: 'card1' | 'card2' | 'card3' | 'card4'; icon: IconName; lead?: boolean; span: '8' | '4' }> = [
  { key: 'card1', icon: 'search', lead: true, span: '8' },
  { key: 'card2', icon: 'globe', span: '4' },
  { key: 'card3', icon: 'speaker', span: '4' },
  { key: 'card4', icon: 'check', span: '8' },
];

export function ValuePropsSection() {
  const { t } = useTranslation();

  return (
    <section className="value" aria-labelledby="value-title" data-testid="value-props">
      <div className="container">
        <h2 id="value-title" className="value__title">
          {t('landing.value.title')}
        </h2>
        <div className="value__grid">
          {CARDS.map(({ key, icon, lead, span }) => (
            <article
              key={key}
              className={`value__card value__card--span${span}${lead ? ' value__card--lead' : ''}`}
              data-card={key}
            >
              <span className="value__icon" aria-hidden="true">
                <Icon name={icon} size={20} />
              </span>

              {key === 'card1' ? (
                <h3 className="value__card-title">
                  {t('landing.value.card1.titlePre')}{' '}
                  <span className="value__num">{t('landing.value.card1.num')}</span>{' '}
                  {t('landing.value.card1.titlePost')}
                </h3>
              ) : (
                <h3 className="value__card-title">{t(`landing.value.${key}.title`)}</h3>
              )}

              {key === 'card2' && (
                <ul className="value__points">
                  {(['point1', 'point2'] as const).map((p) => (
                    <li key={p} className="value__point">
                      <span className="value__num">{t(`landing.value.card2.${p}.num`)}</span>
                      <span className="value__point-label">{t(`landing.value.card2.${p}.label`)}</span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="value__card-body">{t(`landing.value.${key}.body`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
