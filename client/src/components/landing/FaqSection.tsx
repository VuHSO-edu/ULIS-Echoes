import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';

/**
 * FAQ (ticket 26 · design §7.8c · US44) — head block trái (1–4 cột) + rows phải.
 * Accordion 6 câu từ `docs/content-drafts/faq.md`: 1 mở một lúc, icon chevron
 * xoay, content hiện bằng opacity + 2px slide 240ms `--ease-in-out` (chiều cao
 * đổi tức thì — 10a). Button mang `aria-expanded` + `aria-controls`; answer vùng
 * `region` `aria-hidden` khi đóng (chỉ chứa text — không có focusable bên trong).
 * Chú thích nhỏ nêu rõ nội dung là nháp — 46a.
 */
const ITEMS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'] as const;

export function FaqSection() {
  const { t } = useTranslation();
  /** Chỉ 1 câu mở một lúc; đóng câu đang mở khi bấm lại. */
  const [open, setOpen] = useState<string>('q1');

  return (
    <section id="faq" className="faq" aria-labelledby="faq-title" data-testid="faq">
      <div className="container faq__grid">
        <div className="faq__head">
          <h2 id="faq-title" className="faq__title">
            {t('landing.faq.title')}
          </h2>
          <p className="faq__draft">{t('landing.faq.draftNote')}</p>
        </div>

        <div className="faq__list">
          {ITEMS.map((k, i) => {
            const isOpen = open === k;
            const btnId = `faq-${k}-button`;
            const panelId = `faq-${k}-panel`;
            return (
              <div key={k} className={`faq__item${isOpen ? ' is-open' : ''}`}>
                <h3 className="faq__question">
                  <button
                    type="button"
                    id={btnId}
                    className="faq__toggle"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-label={t(`landing.faq.${isOpen ? 'close' : 'open'}`, { n: i + 1 })}
                    onClick={() => setOpen(isOpen ? '' : k)}
                  >
                    <span className="faq__question-text">{t(`landing.faq.${k}.q`)}</span>
                    <Icon name="chevron-down" size={20} />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  aria-hidden={!isOpen}
                  className="faq__answer"
                >
                  <p className="faq__answer-text">{t(`landing.faq.${k}.a`)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
