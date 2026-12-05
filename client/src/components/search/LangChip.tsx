import { useTranslation } from 'react-i18next';

/**
 * Chip ngôn ngữ khớp (§9 · US62): [VI]/[EN]/… với tooltip "ngôn ngữ khớp" —
 * F9-lang (không dùng "vì: vi"). Hiện ở mọi dòng kết quả, adaptive với ngôn ngữ
 * khớp của từng hit; không phải control (span, non-interactive).
 */
export function LangChip({ locale }: { locale: string }) {
  const { t } = useTranslation();
  const code = String(locale || '').toUpperCase();
  return (
    <span
      className="lang-chip"
      data-testid="lang-chip"
      data-locale={locale}
      aria-label={t('search.matchLang', { code })}
      title={t('search.matchLang', { code })}
    >
      [{code}]
    </span>
  );
}
