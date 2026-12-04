import { useTranslation } from 'react-i18next';
import type { ItemVocabularyTier } from '../../lib/item';

/**
 * Bộ từ vựng (§8 · US57): 4 bậc cố định xếp dọc, mỗi bậc = tiêu đề phụ H3
 * (`tier_label` từ payload) + lưới từ theo ngôn ngữ đang chọn (term · phiên âm ·
 * giải thích). MVP ticket 08 hiển thị mặt ngữ nghĩa; flipcard 3D + gating (💗/📝)
 * thuộc ticket flipcard riêng.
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
            <ul className="item-vocab__words">
              {tier.words.map((word, index) => (
                <li className="word-card" key={`${tier.tier}-${index}`}>
                  <span className="word-card__term">{word.term}</span>
                  <span className="word-card__phonetic">{word.phonetic}</span>
                  <p className="word-card__gloss">{word.explanation}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
