import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { useItem } from '../../hooks/useItem';
import { FlipCard } from '../flipcard/FlipCard';

/**
 * Section "Flipcard demo" (Signature §1.3 · §7.5a · ticket 10) — 1 card Phở thật
 * chạy LIVE ngay trên landing, Split/Sw: head trái, card phải 4–5 cột.
 * - Dữ liệu THẬT từ mục Phở: `fetchItem('pho', locale)` (đọc từ seed qua API —
 *   không bịa); chọn từ bậc 1 ("Phở") để lật.
 * - Mặt sau (bản dịch · phiên âm · giải thích) đổi theo ngôn ngữ đang chọn —
 *   useItem tự refetch khi đổi locale, giữ payload cũ trong lúc reload (không flash).
 * - Lật KHÔNG cần đăng nhập → `showActions={false}` (bỏ 💗/📝 gating §6.1);
 *   nhãn "Dùng thử" = chip accent nhỏ đè góc trên card (flipcard.demo).
 * - Trạng thái §12: skeleton card khi load · error + retry cục bộ.
 */
export function FlipCardDemoSection() {
  const { t } = useTranslation();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();
  const { data, loading, error, refresh } = useItem('pho', locale);

  // Rút dữ liệu demo: từ đầu tiên bậc 1 + tiêu đề phụ bậc đó (tier_label).
  const ready = (() => {
    if (!data) return null;
    const tier = data.vocabulary[0];
    const word = tier?.words[0];
    if (!tier || !word) return null;
    return {
      tag: tier.tier_label,
      title: word.term_vi,
      audioLabel: word.term_vi,
      imageUrl: data.image_url,
      translation: word.term,
      phonetic: word.phonetic,
      explanation: word.explanation,
    };
  })();

  return (
    <section
      className="flipcard-demo"
      aria-labelledby="flipcard-demo-title"
      data-testid="flipcard-demo"
    >
      <div className="container">
        <div className="flipcard-demo__grid">
          <div className="flipcard-demo__head">
            <h2 id="flipcard-demo-title" className="flipcard-demo__title">
              {t('flipcardDemo.title')}
            </h2>
            <p className="flipcard-demo__intro">{t('flipcardDemo.intro')}</p>
          </div>

          <div className="flipcard-demo__stage" aria-busy={loading && !!ready}>
            {error && !data && (
              <div className="flipcard-demo__error" role="alert">
                <p>{t('content.error')}</p>
                <button type="button" className="btn btn--secondary" onClick={refresh}>
                  {t('content.retry')}
                </button>
              </div>
            )}

            {!data && loading && (
              <div
                className="flipcard-demo__skeleton"
                role="status"
                aria-label={t('content.loading')}
              />
            )}

            {ready && (
              <div className="flipcard-demo__card">
                <span className="flipcard-demo__chip">{t('flipcard.demo')}</span>
                <FlipCard {...ready} showActions={false} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
