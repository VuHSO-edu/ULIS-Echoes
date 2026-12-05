import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import {
  ApiError,
  fetchPending,
  loginDemo,
  requestOtp,
  verifyOtp,
} from '../../lib/authApi';

/** Email đã gửi OTP — giữ trong localStorage để reload mở lại được bước 2 (US68). */
export const AUTH_EMAIL_KEY = 'sv.authEmail';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_LENGTH = 6;
const mm = (ms: number) => Math.max(0, Math.ceil(ms / 1000));

/** Ẩn email: giữ ký tự đầu + "***" + đuôi @domain — `a***@example.com`. */
function maskEmail(email: string): string {
  const at = email.indexOf('@');
  if (at <= 0) return email;
  return `${email[0]}***${email.slice(at)}`;
}

function savedEmail(): string {
  try {
    return localStorage.getItem(AUTH_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

/**
 * Popup login OTP — modal 2 bước (design §11.1 · ticket 12):
 *   Bước 1 email (validate inline, [Gửi mã] disabled tới khi hợp lệ, demo link dev).
 *   Bước 2 mã 6 số: 6 ô inputmode=numeric, PASTE cả 6 só → chia ô, tự nhảy focus,
 *     auto-submit khi đủ 6 NHƯNG vẫn có [Xác nhận]; lỗi inline "Mã không đúng…";
 *     hết hạn → toast "Mã hết hạn, gửi lại"; resend inline "Gửi lại sau 60s".
 *   Reload/đóng giữa chừng: đọc email đã lưu + /pending → mở lại bước 2, không
 *   nhập lại từ đầu (US68).
 *   Thành công → toast "Đã đăng nhập" + đóng; nếu gating → chạy hành động dở (US70).
 * Dialog: Esc / click ngoài / ✕ đóng; focus trap; 1 nút primary.
 */
export function LoginPopup() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { loginOpen, loginContext, closeLogin, finishLogin } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [otpError, setOtpError] = useState('');
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [, setTick] = useState(0);

  const dialogRef = useRef<HTMLDivElement>(null);
  const boxesRef = useRef<(HTMLInputElement | null)[]>([]);
  const emailRef = useRef(email);
  emailRef.current = email;

  // Email gửi thành công → bước 2 với bộ đếm resend (response là nguồn sự thật).
  const goStep2 = useCallback((nextResendAfterMs: number) => {
    setEmailError('');
    setOtpError('');
    setDigits(Array(OTP_LENGTH).fill(''));
    setResendAt(Date.now() + nextResendAfterMs);
    setStep(2);
  }, []);

  // --- Mở popup / reload-recovery (US68): email đã lưu → /pending → bước 2. ---
  useEffect(() => {
    if (!loginOpen) return;
    const stored = savedEmail();
    if (!stored) {
      setStep(1);
      return;
    }
    setRestoring(true);
    fetchPending(stored)
      .then((state) => {
        if (state.pending) {
          setEmail(stored);
          // Reset state bước 2 mỗi lần mở lại — không để lại mã nhập sai / lỗi
          // "Mã không đúng…" của lần trước hiển thị lại (M2 trong review).
          setDigits(Array(OTP_LENGTH).fill(''));
          setOtpError('');
          setEmailError('');
          setResendAt(Date.now() + (state.resendAfter ?? 60_000));
          setStep(2);
        } else {
          setStep(1);
        }
      })
      .catch(() => setStep(1))
      .finally(() => setRestoring(false));
  }, [loginOpen]);

  // Focus phần tử đầu + chặn cuộn body khi mở (JS không đọc cookie — login mới).
  useEffect(() => {
    if (!loginOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]');
    first?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [loginOpen, step]);

  // Đếm ngược resend mỗi giây (chỉ transform/opacity — không chặn cuộn).
  useEffect(() => {
    if (step !== 2 || resendAt <= 0) return;
    const id = window.setInterval(() => setTick((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [step, resendAt]);

  const resendSeconds = resendAt > 0 ? mm(resendAt - Date.now()) : 0;

  const submitOtp = useCallback(
    async (code: string) => {
      if (code.length !== OTP_LENGTH || busy) return;
      setBusy(true);
      setOtpError('');
      try {
        const { user } = await verifyOtp(emailRef.current, code);
        notify(t('auth.loggedIn'));
        finishLogin(user);
      } catch (err) {
        if (err instanceof ApiError && err.code === 'OTP_INVALID') {
          setOtpError(t('auth.otpInvalid')); // giữ input, cho nhập lại
        } else if (err instanceof ApiError && err.code === 'OTP_EXPIRED') {
          notify(t('auth.otpExpired'), { tone: 'error' });
          setDigits(Array(OTP_LENGTH).fill(''));
          setResendAt(0); // cho gửi lại ngay
        } else {
          notify(t('auth.verifyFailed'), { tone: 'error' });
        }
      } finally {
        setBusy(false);
      }
    },
    [busy, finishLogin, notify, t],
  );

  // Tất cả hooks đã gọi xong — từ đây chỉ là helper + render (đảm bảo Rules of Hooks).
  if (!loginOpen) return null;

  const handleChange = (i: number, raw: string) => {
    const chars = raw.replace(/\D/g, '');
    if (!chars) {
      setDigits((prev) => {
        const next = [...prev];
        next[i] = '';
        return next;
      });
      return;
    }
    const wasFull = digits.every((d) => d !== '');
    const next = [...digits];
    let cursor = i;
    for (const ch of chars.slice(0, OTP_LENGTH - i)) {
      next[cursor] = ch;
      cursor += 1;
    }
    setDigits(next);
    boxesRef.current[Math.min(cursor, OTP_LENGTH - 1)]?.focus();
    if (!wasFull && next.every((d) => d !== '')) void submitOtp(next.join(''));
  };

  const handleBoxKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && digits[i] === '' && i > 0) {
      boxesRef.current[i - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && i > 0) boxesRef.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < OTP_LENGTH - 1) boxesRef.current[i + 1]?.focus();
  };

  // PASTE cả chuỗi 6 só → chia đều vào 6 ô, nhảy focus (F13-otp/F16).
  const handlePaste = (i: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const chars = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH - i);
    if (!chars) return;
    e.preventDefault();
    const next = [...digits];
    let cursor = i;
    for (const ch of chars) {
      next[cursor] = ch;
      cursor += 1;
    }
    setDigits(next);
    boxesRef.current[Math.min(cursor, OTP_LENGTH - 1)]?.focus();
    if (next.every((d) => d !== '')) void submitOtp(next.join(''));
  };

  const send = async () => {
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setEmailError(t('auth.emailInvalid'));
      return;
    }
    setBusy(true);
    setEmailError('');
    try {
      const state = await requestOtp(value);
      try {
        localStorage.setItem(AUTH_EMAIL_KEY, value);
      } catch {
        // localStorage tắt — vẫn cho phép đăng nhập (chỉ mất phục hồi bước 2)
      }
      setEmail(value);
      goStep2(state.resendAfter);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'RESEND_TOO_SOON') {
        // Còn OTP hiệu lực (reload/re-mở): vào bước 2 với bộ đếm đúng, không gửi mã mới.
        setEmail(value);
        const detail = (err.detail ?? {}) as { resendAfter?: number };
        goStep2(detail.resendAfter ?? 60_000);
      } else {
        setEmailError(t('auth.requestFailed'));
      }
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    try {
      const state = await requestOtp(email);
      setDigits(Array(OTP_LENGTH).fill(''));
      setOtpError('');
      setResendAt(Date.now() + state.resendAfter);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'RESEND_TOO_SOON') {
        const detail = (err.detail ?? {}) as { resendAfter?: number };
        setResendAt(Date.now() + (detail.resendAfter ?? 60_000));
      } else {
        notify(t('auth.requestFailed'), { tone: 'error' });
      }
    } finally {
      setBusy(false);
    }
  };

  const demo = async () => {
    setBusy(true);
    try {
      const { user } = await loginDemo();
      notify(t('auth.loggedInDemo'));
      finishLogin(user);
    } catch {
      notify(t('auth.verifyFailed'), { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const contextTitle = loginContext ? t(`auth.gating.${loginContext}` as const) : '';
  const canSend = !busy && EMAIL_RE.test(email.trim());
  const canConfirm = !busy && digits.every((d) => d !== '');

  return (
    <div
      className="login-overlay"
      data-testid="login-popup"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeLogin();
      }}
    >
      <div
        className="login-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-dialog-title"
        tabIndex={-1}
        data-step={step}
        ref={dialogRef}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            closeLogin();
            return;
          }
          if (e.key !== 'Tab') return;
          const list = Array.from(
            dialogRef.current?.querySelectorAll<HTMLElement>(
              'button:not([disabled]), input:not([disabled]), a[href]',
            ) ?? [],
          ).filter((el) => !el.hasAttribute('aria-hidden'));
          if (!list.length) return;
          const first = list[0];
          const last = list[list.length - 1];
          const active = document.activeElement as HTMLElement | null;
          if (e.shiftKey) {
            if (active === first || !dialogRef.current?.contains(active)) {
              e.preventDefault();
              last.focus();
            }
          } else if (active === last) {
            e.preventDefault();
            first.focus();
          }
        }}
      >
        <button
          type="button"
          className="login-dialog__close"
          aria-label={t('auth.close')}
          data-testid="login-close"
          onClick={closeLogin}
        >
          <Icon name="close" size={18} />
        </button>

        <h2 id="login-dialog-title" className="login-dialog__title">
          {contextTitle || t('auth.title')}
        </h2>

        {restoring ? (
          <p className="login-dialog__restoring" role="status">
            {t('auth.restoring')}
          </p>
        ) : step === 1 ? (
          <div className="login-step" data-testid="login-step-email">
            <p className="login-dialog__hint">{t('auth.otpHint')}</p>

            <label className="login-field">
              <span className="login-field__label">{t('auth.emailLabel')}</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                className="login-field__input"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                data-autofocus
                aria-invalid={!!emailError}
                aria-describedby="login-email-error"
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canSend) void send();
                }}
              />
            </label>
            {emailError && (
              <p className="login-dialog__error" id="login-email-error" role="alert">
                {emailError}
              </p>
            )}

            <button
              type="button"
              className="btn btn--primary login-dialog__primary"
              disabled={!canSend}
              data-testid="login-send"
              onClick={() => void send()}
            >
              {t('auth.sendCode')}
            </button>

            {import.meta.env.DEV && (
              <button
                type="button"
                className="login-dialog__demo"
                data-testid="login-demo"
                disabled={busy}
                onClick={() => void demo()}
              >
                ← {t('auth.demoLink')}
              </button>
            )}
          </div>
        ) : (
          <div className="login-step" data-testid="login-step-otp">
            <p className="login-dialog__hint login-dialog__hint--code">
              {t('auth.codeLabel', { email: maskEmail(email) })}{' '}
              <span className="login-dialog__expiry">{t('auth.codeExpiry')}</span>
            </p>

            <div className="login-otp" role="group" aria-label={t('auth.codeInputLabel')}>
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    boxesRef.current[i] = el;
                  }}
                  className={`login-otp__box${otpError ? ' is-invalid' : ''}`}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  aria-label={`${t('auth.codeInputLabel')} — ${i + 1}`}
                  value={digit}
                  data-autofocus={i === 0}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleBoxKeyDown(i, e)}
                  onPaste={(e) => handlePaste(i, e)}
                />
              ))}
            </div>

            {otpError && (
              <p className="login-dialog__error" role="alert" data-testid="login-otp-error">
                {otpError}
              </p>
            )}

            <button
              type="button"
              className="btn btn--primary login-dialog__primary"
              disabled={!canConfirm}
              data-testid="login-confirm"
              onClick={() => void submitOtp(digits.join(''))}
            >
              {t('auth.confirm')}
            </button>

            <div className="login-resend">
              <span>{t('auth.resendLine')}</span>
              {resendSeconds > 0 ? (
                <span className="login-resend__soon" data-testid="login-resend-soon">
                  {t('auth.resendSoon', { seconds: resendSeconds })}
                </span>
              ) : (
                <button
                  type="button"
                  className="login-resend__link"
                  data-testid="login-resend"
                  disabled={busy}
                  onClick={() => void resend()}
                >
                  {t('auth.resendNow')}
                </button>
              )}
            </div>

            <button
              type="button"
              className="login-dialog__back"
              onClick={() => setStep(1)}
            >
              <Icon name="back" size={14} />
              {t('auth.back')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
