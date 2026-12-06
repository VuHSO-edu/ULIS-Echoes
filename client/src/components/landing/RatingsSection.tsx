import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';

/**
 * Ratings band (ticket 26 · design §7.8a · US30 · F1/F2/F4) — band GIẤY ẤM
 * `paper-2` (không fill đỏ full-bleed, không viền): figure chính "4.9/5.0"
 * tabular `--text-display-s` màu `--color-accent` (chữ lớn ≥3:1 hợp lệ) + 5 sao
 * SVG `--color-gold` trang trí + label ink-500; 3 thẻ số (4.8/4.9/4.9) chia
 * hairline dọc: số display-s ink-900 + label ink-500. Chú thích nhỏ nói rõ
 * điểm là minh họa (dữ liệu thật chưa có — 46a), không phô như số liệu thật.
 */
const SUBCARDS = ['ux', 'content', 'lang'] as const;

export function RatingsSection() {
  const { t } = useTranslation();
  const overall = t('landing.ratings.overall');
  const denominator = t('landing.ratings.denominator');

  return (
    <section className="ratings" aria-labelledby="ratings-title" data-testid="ratings">
      <div className="container">
        <div className="ratings__band">
          <figure className="ratings__figure">
            <p
              className="ratings__score"
              aria-label={t('landing.ratings.overallLabel') + `: ${overall}/${denominator}`}
            >
              <span className="ratings__overall">{overall}</span>
              <span className="ratings__slash">/</span>
              <span className="ratings__den">{denominator}</span>
            </p>
            <div className="ratings__stars" role="img" aria-label={t('landing.ratings.starsLabel')}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Icon key={i} name="star" size={22} />
              ))}
            </div>
            <figcaption className="ratings__caption">{t('landing.ratings.overallLabel')}</figcaption>
          </figure>

          <div className="ratings__sub">
            {SUBCARDS.map((k) => (
              <p key={k} className="ratings__sub-card">
                <span className="ratings__sub-value">{t(`landing.ratings.${k}.value`)}</span>
                <span className="ratings__sub-label">{t(`landing.ratings.${k}.label`)}</span>
              </p>
            ))}
          </div>
        </div>
        <p className="ratings__note">{t('landing.ratings.note')}</p>
      </div>
    </section>
  );
}
