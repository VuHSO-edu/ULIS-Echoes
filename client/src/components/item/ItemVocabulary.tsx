import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ItemVocabularyTier } from '../../lib/item';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { FlipCard } from '../flipcard/FlipCard';
import { FlipCardRail } from '../flipcard/FlipCardRail';

/** Khóa tim "đã lưu" cục bộ (ticket 12) — sẽ thay bằng API library ở ticket 14. */
const SAVED_STORAGE_KEY = 'sv.savedVocab';

function readSaved(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_STORAGE_KEY) || '[]') as unknown;
    return new Set(Array.isArray(raw) ? (raw as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeSaved(set: Set<string>) {
  try {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // localStorage tắt — bỏ qua (tim chỉ tồn tại trong phiên)
  }
}

/**
 * Bộ từ vựng (§8.699 · US18–19/57): 4 bậc cố định xếp dọc, mỗi bậc = tiêu đề phụ H3
 * (`tier_label` từ payload) + hàng flipcard (Rail 3–4 / 2 mobile). Mỗi từ lật được:
 * trước = tên tiếng Việt (`term_vi`) + tag bậc + loa + hint "Lật thẻ"; sau = bản dịch
 * theo ngôn ngữ đang chọn + phiên âm + giải thích + 💗/📝 (gating §6.8).
 * - Gating (ticket 12 · US22/70): guest bấm 💗/📝 → guard mở popup login kèm ngữ
 *   cảnh và GIỮ hành động; đăng nhập xong tự chạy tiếp (không bấm lại).
 * - Hành động 💗 (tạm thời): toggle tim cục bộ + toast — thay bằng API library (14).
 *   📝: toast roadmap (popup vẫn mở khi guest để không chạm tính năng chưa có).
 */
export function ItemVocabulary({
  vocabulary,
  locale,
}: {
  vocabulary: ItemVocabularyTier[];
  locale: string;
}) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { guard } = useAuth();
  const [saved, setSaved] = useState<Set<string>>(readSaved);

  const toggleSave = (key: string) => {
    const next = new Set(saved);
    const had = next.has(key);
    if (had) next.delete(key);
    else next.add(key);
    setSaved(next);
    writeSaved(next);
    notify(had ? t('auth.unsavedToLibrary') : t('auth.savedToLibrary'));
  };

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
              {tier.words.map((word, index) => {
                const key = `${tier.tier}-${index}`;
                return (
                  <li className="flipcard-rail__item" key={key}>
                    <FlipCard
                      tag={tier.tier_label}
                      title={word.term_vi}
                      audioLabel={word.term_vi}
                      translation={word.term}
                      phonetic={word.phonetic}
                      explanation={word.explanation}
                      saved={saved.has(key)}
                      onHeart={() => guard(() => toggleSave(key), 'save')}
                      onNote={() => guard(() => notify(t('auth.noteComing')), 'note')}
                    />
                  </li>
                );
              })}
            </FlipCardRail>
          </div>
        ))}
      </div>
    </section>
  );
}
