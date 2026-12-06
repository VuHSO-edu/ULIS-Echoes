import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { KeyboardEvent } from 'react';
import { Icon } from '../icons';
import { useToast } from '../../lib/toast';
import {
  CONTEXT_MAX,
  TERM_MAX,
  TRANSLATION_MAX,
  createSuggestion,
  type Suggestion,
} from '../../lib/community';
import { LANGUAGE_OPTIONS } from '../../i18n';

interface SuggestBoxProps {
  open: boolean;
  onClose: () => void;
  /** Trả suggestion mới (status=pending) để prepend vào đầu list. */
  onCreate: (suggestion: Suggestion) => void;
}

/**
 * Form "+ Đề xuất bản dịch mới" (ticket 24 · §7.7) — modal 4 trường:
 * thuật ngữ gốc ≤80 · bản dịch đề xuất ≤200 · ngôn ngữ đích (6 locale) ·
 * ngữ cảnh/mô tả ≤500. Counter hiển thị (data-over khi quá). Nút submit
 * outline (btn--secondary) — primary duy nhất của trang đã ở hero (§7.2).
 * Mở form qua gating `suggest` ở CommunitySection (guest → popup, giữ ý định).
 * Submit xong → toast + sự kiện onCreate → card mới "Đang chờ rà soát".
 */
export function SuggestBox({ open, onClose, onCreate }: SuggestBoxProps) {
  const { t } = useTranslation();
  const { notify } = useToast();

  const [term, setTerm] = useState('');
  const [translation, setTranslation] = useState('');
  const [targetLang, setTargetLang] = useState('en');
  const [context, setContext] = useState('');
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Reset khi mở để không giữ nội dung lần trước.
  useEffect(() => {
    if (open) {
      setTerm('');
      setTranslation('');
      setTargetLang('en');
      setContext('');
      setBusy(false);
    }
  }, [open]);

  // Focus field đầu khi mở (giống login popup §11.1).
  useEffect(() => {
    if (!open) return;
    const t0 = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }, 0);
    return () => window.clearTimeout(t0);
  }, [open]);

  if (!open) return null;

  const termOver = term.length > TERM_MAX;
  const translationOver = translation.length > TRANSLATION_MAX;
  const contextOver = context.length > CONTEXT_MAX;
  const canSubmit =
    !busy &&
    term.trim().length > 0 &&
    translation.trim().length > 0 &&
    !termOver &&
    !translationOver &&
    !contextOver;

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
  };

  const submit = () => {
    if (!canSubmit) return;
    setBusy(true);
    void (async () => {
      try {
        const result = await createSuggestion({
          term: term.trim(),
          translation: translation.trim(),
          targetLang,
          context: context.trim(),
        });
        onCreate(result.suggestion);
        notify(t('community.suggested'), { tone: 'success' });
        onClose();
      } catch {
        notify(t('community.suggestFailed'), { tone: 'error' });
      } finally {
        setBusy(false);
      }
    })();
  };

  return (
    <div
      className="login-overlay"
      data-testid="community-suggest-box"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="login-dialog community-suggest"
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-suggest-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <button
          type="button"
          className="login-dialog__close"
          aria-label={t('auth.close')}
          data-testid="community-suggest-close"
          onClick={onClose}
        >
          <Icon name="close" size={18} />
        </button>

        <h2 id="community-suggest-title" className="login-dialog__title">
          {t('community.boxTitle')}
        </h2>

        <div className="community-suggest__fields">
          <label className="login-field">
            <span className="login-field__label">{t('community.boxTerm')}</span>
            <input
              type="text"
              data-autofocus
              className="login-field__input"
              placeholder={t('community.boxTermPlaceholder')}
              maxLength={TERM_MAX}
              value={term}
              aria-invalid={termOver}
              onChange={(e) => setTerm(e.target.value)}
              data-testid="community-suggest-term"
            />
            <span
              className={`community-suggest__count${termOver ? ' is-over' : ''}`}
              data-over={termOver}
            >
              {t('community.boxCharCount', { count: term.length, max: TERM_MAX })}
            </span>
          </label>

          <label className="login-field">
            <span className="login-field__label">{t('community.boxTranslation')}</span>
            <input
              type="text"
              className="login-field__input"
              placeholder={t('community.boxTranslationPlaceholder')}
              maxLength={TRANSLATION_MAX}
              value={translation}
              aria-invalid={translationOver}
              onChange={(e) => setTranslation(e.target.value)}
              data-testid="community-suggest-translation"
            />
            <span
              className={`community-suggest__count${translationOver ? ' is-over' : ''}`}
              data-over={translationOver}
            >
              {t('community.boxCharCount', { count: translation.length, max: TRANSLATION_MAX })}
            </span>
          </label>

          <label className="login-field">
            <span className="login-field__label">{t('community.boxLang')}</span>
            <select
              className="login-field__input community-suggest__select"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              data-testid="community-suggest-lang"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.native}
                </option>
              ))}
            </select>
          </label>

          <label className="login-field">
            <span className="login-field__label">{t('community.boxContext')}</span>
            <textarea
              className="login-field__input community-suggest__area"
              placeholder={t('community.boxContextPlaceholder')}
              maxLength={CONTEXT_MAX}
              value={context}
              aria-invalid={contextOver}
              onChange={(e) => setContext(e.target.value)}
              data-testid="community-suggest-context"
            />
            <span
              className={`community-suggest__count${contextOver ? ' is-over' : ''}`}
              data-over={contextOver}
            >
              {t('community.boxCharCount', { count: context.length, max: CONTEXT_MAX })}
            </span>
          </label>
        </div>

        <div className="community-suggest__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
            data-testid="community-suggest-cancel"
          >
            {t('community.boxCancel')}
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={!canSubmit}
            onClick={submit}
            data-testid="community-suggest-submit"
          >
            {t('community.boxSubmit')}
          </button>
        </div>
      </div>
    </div>
  );
}
