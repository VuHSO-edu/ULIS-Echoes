import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Empty state theo design (§10 · §6.13): đúng cú pháp "cái gì trống · vì sao ·
 * 1 hành động" — khác nhau TỪNG tab (không lặp một câu cho cả 3 tab).
 * CTA trỏ về `/` (khám phá nội dung — timetable).
 */
export function EmptyState({ copyKey }: { copyKey: 'favorites' | 'notes' | 'bookmarks' }) {
  const { t } = useTranslation();
  return (
    <div className="library-empty" data-testid={`library-empty-${copyKey}`}>
      <h3 className="library-empty__title">{t(`library.empty.${copyKey}.title`)}</h3>
      <p className="library-empty__body">{t(`library.empty.${copyKey}.body`)}</p>
      <Link to="/" className="btn btn--secondary btn--sm">
        {t(`library.empty.${copyKey}.cta`)}
      </Link>
    </div>
  );
}
