import { useTranslation } from 'react-i18next';
import type { ItemVocabularyTier } from '../../lib/item';
import { FlipCard } from '../flipcard/FlipCard';
import { FlipCardRail } from '../flipcard/FlipCardRail';

/**
 * Bộ từ vựng (§8.699 · US18–19/57): 4 bậc cố định xếp dọc, mỗi bậc = tiêu đề phụ H3
 * (`tier_label` từ payload) + hàng flipcard (Rail 3–4 / 2 mobile). Mỗi từ lật được:
 * trước = tên tiếng Việt (`term_vi`) + tag bậc + loa + hint "Lật thẻ"; sau = bản dịch
 * theo ngôn ngữ đang chọn + phiên âm + giải thích + 💗/📝 (gating — popup login ticket 12).
 */
export function ItemVocabulary({
  vocabulary,
  locale,
}: {
  vocabulary: ItemVocabularyTier[];
  locale: string;
}) {
  const { t } = useTranslation();

  return (
    <section className="item-vocab" aria-labelledby="item-vocab-title" lang={locale}>
      <h2 id="item-vocab-title" className="item-vocab__title">
        {t('item.vocabularyTitle')}
      </h2>
      <p className="item-vocab__note">{t('item.vocabularyNote')}</p>

      <div className="item-vocab__tiers" data-testid="item-vocab">
        {vocabulary.map((tier) => (
          <div className="item-vocab__tier" key={tier.tier}>
            <h3 className="item-vocab__tier-title">
              <span className="item-vocab__tier-no" aria-hidden="true">
                {tier.tier}
              </span>
              {tier.tier_label}
            </h3>
            <FlipCardRail label={tier.tier_label}>
              {tier.words.map((word, index) => (
                <li className="flipcard-rail__item" key={`${tier.tier}-${index}`}>
                  <FlipCard
                    tag={tier.tier_label}
                    title={word.term_vi}
                    audioLabel={word.term_vi}
                    translation={word.term}
                    phonetic={word.phonetic}
                    explanation={word.explanation}
                  />
                </li>
              ))}
            </FlipCardRail>
          </div>
        ))}
      </div>
    </section>
  );
}
