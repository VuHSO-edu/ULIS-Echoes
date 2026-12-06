import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';
import { useToast } from '../../lib/toast';
import {
  PARTNER_MESSAGE_MAX,
  PARTNER_ROLE_CODES,
  submitPartner,
  type PartnerRole,
} from '../../lib/partners';

/**
 * CTA "Đồng hành cùng dự án" (ticket 27 · §6.17/§7.9) — band GIẤY ẤM paper-2,
 * fields 7 cột bên cạnh head+facts 5 cột; inputs 48px (tái dùng .login-field).
 * 4 trường: họ tên (bắt buộc) · email (bắt buộc, đúng định dạng) · vai trò
 * (đúng 5 giá trị spec) · lời nhắn ≤500 + counter. Validation INLINE lỗi đầu
 * field đầu (US35); nút "Gửi" = outline/btn--secondary (filled-primary của
 * trang thuộc hero — F5-nút). Submit → toast + reset + focus tiêu đề (US36,
 * a11y). Công khai, không gating. Section id="partner" để hero CTA cuộn tới.
 */
export function PartnerFormSection() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<PartnerRole>('nguoi-dung-thu');
  const [message, setMessage] = useState('');
  /** Field đầu tiên có lỗi inline ("đầu field đầu" — US35); null = chưa lỗi. */
  const [fieldError, setFieldError] = useState<'name' | 'email' | null>(null);
  const [busy, setBusy] = useState(false);

  const messageOver = message.length > PARTNER_MESSAGE_MAX;
  const emailValid = /^\S+@\S+\.\S+$/.test(email.trim());

  const submit = () => {
    if (busy || messageOver) return;
    // Lỗi inline cho field ĐẦU có lỗi — không hiện nhiều lỗi cùng lúc.
    if (!fullName.trim()) {
      setFieldError('name');
      return;
    }
    if (!email.trim() || !emailValid) {
      setFieldError('email');
      return;
    }
    setFieldError(null);
    setBusy(true);
    void (async () => {
      try {
        await submitPartner({
          fullName: fullName.trim(),
          email: email.trim(),
          role,
          message: message.trim(),
        });
        setFullName('');
        setEmail('');
        setRole('nguoi-dung-thu');
        setMessage('');
        notify(t('landing.partner.submitted'), { tone: 'success' });
        // a11y — sau reset, đưa người dùng về tiêu đề (US36).
        titleRef.current?.focus();
      } catch {
        notify(t('landing.partner.submitFailed'), { tone: 'error' });
      } finally {
        setBusy(false);
      }
    })();
  };

  return (
    <section
      id="partner"
      className="partner"
      aria-labelledby="partner-title"
      data-testid="partner"
    >
      <div className="container">
        <h2 id="partner-title" ref={titleRef} tabIndex={-1} className="partner__title">
          {t('landing.partner.title')}
        </h2>
        <p className="partner__intro">{t('landing.partner.intro')}</p>

        <div className="partner__band">
          <form
            className="partner__form"
            noValidate
            onSubmit={(e) => e.preventDefault()}
            data-testid="partner-form"
          >
            <label className="login-field">
              <span className="login-field__label">
                {t('landing.partner.nameLabel')} <span aria-hidden="true">*</span>
              </span>
              <input
                type="text"
                className="login-field__input"
                placeholder={t('landing.partner.namePlaceholder')}
                value={fullName}
                aria-invalid={fieldError === 'name'}
                aria-describedby={fieldError === 'name' ? 'partner-name-error' : undefined}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldError === 'name') setFieldError(null);
                }}
                data-testid="partner-name"
              />
              {fieldError === 'name' && (
                <span id="partner-name-error" className="partner__error" role="alert">
                  {t('landing.partner.nameRequired')}
                </span>
              )}
            </label>

            <label className="login-field">
              <span className="login-field__label">
                {t('landing.partner.emailLabel')} <span aria-hidden="true">*</span>
              </span>
              <input
                type="email"
                autoComplete="email"
                className="login-field__input"
                placeholder={t('landing.partner.emailPlaceholder')}
                value={email}
                aria-invalid={fieldError === 'email'}
                aria-describedby={fieldError === 'email' ? 'partner-email-error' : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldError === 'email') setFieldError(null);
                }}
                data-testid="partner-email"
              />
              {fieldError === 'email' && (
                <span id="partner-email-error" className="partner__error" role="alert">
                  {email.trim() ? t('landing.partner.emailInvalid') : t('landing.partner.emailRequired')}
                </span>
              )}
            </label>

            <label className="login-field">
              <span className="login-field__label">{t('landing.partner.roleLabel')}</span>
              <select
                className="login-field__input"
                value={role}
                onChange={(e) => setRole(e.target.value as PartnerRole)}
                data-testid="partner-role"
              >
                {PARTNER_ROLE_CODES.map((code) => (
                  <option key={code} value={code}>
                    {t(`landing.partner.roles.${code}`)}
                  </option>
                ))}
              </select>
            </label>

            <label className="login-field">
              <span className="login-field__label">
                {t('landing.partner.messageLabel')}{' '}
                <span className="partner__max">
                  ({t('landing.partner.messageMax', { max: PARTNER_MESSAGE_MAX })})
                </span>
              </span>
              <textarea
                className="login-field__input partner__area"
                placeholder={t('landing.partner.messagePlaceholder')}
                maxLength={PARTNER_MESSAGE_MAX}
                value={message}
                aria-invalid={messageOver}
                onChange={(e) => setMessage(e.target.value)}
                data-testid="partner-message"
              />
              <span
                className={`partner__count${messageOver ? ' is-over' : ''}`}
                data-over={messageOver}
              >
                {t('landing.partner.messageCounter', {
                  count: message.length,
                  max: PARTNER_MESSAGE_MAX,
                })}
              </span>
            </label>

            <div className="partner__actions">
              <button
                type="button"
                className="btn btn--secondary partner__submit"
                disabled={busy || messageOver}
                onClick={submit}
                data-testid="partner-submit"
              >
                {t('landing.partner.submit')}
              </button>
            </div>
          </form>

          <aside className="partner__facts" aria-label={t('landing.partner.factsAria')}>
            <ul className="partner__facts-list">
              {(['factFree', 'factReview', 'factLanguages'] as const).map((key) => (
                <li key={key} className="partner__fact">
                  <Icon name="check" size={18} />
                  <span>{t(`landing.partner.${key}`)}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
