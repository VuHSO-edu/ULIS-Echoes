/**
 * Ticket 12 — LoginPopup (design §11.1): modal 2 bước OTP.
 * Kiểm chứng checklist:
 *  1. Bước 1 email → Gửi mã → bước 2 (6 ô + nút Xác nhận + resend inline).
 *  2. PASTE cả 6 só → chia ô, auto-submit; lỗi inline "Mã không đúng, hãy thử lại".
 *  3. Hết hạn → toast "Mã hết hạn, gửi lại" + cho gửi lại (US68).
 *  4. Reload/đóng mở lại → /pending → vào thẳng bước 2, không nhập lại (US68).
 *  5. Esc đóng; demo link (dev) → toast "Đã đăng nhập tài khoản dùng thử".
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../../lib/auth';
import { ToastProvider } from '../../lib/toast';
import { AUTH_EMAIL_KEY, LoginPopup } from './LoginPopup';
import { ApiError, type User } from '../../lib/authApi';

const api = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
  requestOtp: vi.fn(),
  fetchPending: vi.fn(),
  verifyOtp: vi.fn(),
  loginDemo: vi.fn(),
  updateDisplayName: vi.fn(),
}));

// Giữ class ApiError THẬT (instanceof trong LoginPopup) — chỉ override hàm gọi API.
vi.mock('../../lib/authApi', async () => {
  const actual = await vi.importActual<typeof import('../../lib/authApi')>('../../lib/authApi');
  return { ...actual, ...api };
});

const EMAIL = 'nguoi.hoc@sacviet.vn';
const meUser: User = { id: 5, email: EMAIL, displayName: 'nguoi.hoc', isDemo: false };
const demoUser: User = { id: 1, email: 'demo@sacviet.vn', displayName: 'Khách demo', isDemo: true };

function Harness() {
  const { openLogin } = useAuth();
  void openLogin;
  return (
    <>
      <button type="button" data-testid="open-login" onClick={() => openLogin()}>
        Mở đăng nhập
      </button>
      <LoginPopup />
    </>
  );
}

function renderPopup() {
  return render(
    <AuthProvider>
      <ToastProvider>
        <Harness />
      </ToastProvider>
    </AuthProvider>,
  );
}

async function openAndSend(email: string = EMAIL) {
  const user = userEvent.setup();
  renderPopup();
  await user.click(screen.getByTestId('open-login'));
  const step1 = await screen.findByTestId('login-step-email');
  await user.type(within(step1).getByRole('textbox'), email);
  await user.click(screen.getByTestId('login-send'));
  await screen.findByTestId('login-step-otp');
  return user;
}

beforeEach(() => {
  api.fetchMe.mockReset();
  api.fetchMe.mockResolvedValue({ user: null });
  api.logout.mockReset();
  api.logout.mockResolvedValue({ loggedOut: true });
  api.requestOtp.mockReset();
  api.requestOtp.mockResolvedValue({
    email: EMAIL,
    pending: true,
    otpExpiresIn: 600000,
    resendAfter: 60000,
  });
  api.fetchPending.mockReset();
  api.fetchPending.mockResolvedValue({ pending: false });
  api.verifyOtp.mockReset();
  api.verifyOtp.mockResolvedValue({ user: meUser });
  api.loginDemo.mockReset();
  api.loginDemo.mockResolvedValue({ user: demoUser });
  window.localStorage.clear();
});

describe('Ticket 12 — LoginPopup: 2 bước OTP (§11.1)', () => {
  it('bước 1 → Gửi mã → bước 2: email được ẩn + nút Xác nhận + resend "Gửi lại sau 60s"', async () => {
    await openAndSend();

    expect(api.requestOtp).toHaveBeenCalledWith(EMAIL);
    // Email lưu để reload phục hồi bước 2 (US68)
    expect(localStorage.getItem(AUTH_EMAIL_KEY)).toBe(EMAIL);

    const step2 = screen.getByTestId('login-step-otp');
    expect(within(step2).getByText('Nhập mã 6 số gửi tới n***@sacviet.vn')).toBeInTheDocument();
    // 6 ô + nút Xác nhận (auto-submit nhưng VẪN có confirm — F13-otp)
    const boxes = within(step2).getAllByRole('textbox');
    expect(boxes).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Xác nhận' })).toBeDisabled();
    // Resend inline đếm ngược (R6-F6)
    expect(screen.getByTestId('login-resend-soon')).toHaveTextContent('Gửi lại sau 60s');
  });

  it('PASTE cả 6 só → chia 6 ô + auto-submit → verify đúng → đóng + toast "Đã đăng nhập"', async () => {
    const user = await openAndSend();
    const step2 = screen.getByTestId('login-step-otp');
    const firstBox = within(step2).getAllByRole('textbox')[0];

    await user.click(firstBox);
    await user.paste('123456');

    await vi.waitFor(() => expect(api.verifyOtp).toHaveBeenCalledWith(EMAIL, '123456'));
    await screen.findByText('Đã đăng nhập');
    // Popup tự đóng sau login
    await vi.waitFor(() => expect(screen.queryByTestId('login-popup')).not.toBeInTheDocument());
  });

  it('mã sai → inline "Mã không đúng, hãy thử lại", giữ 6 ô để sửa (1 chuỗi §15)', async () => {
    api.verifyOtp.mockRejectedValue(
      new ApiError(400, { code: 'OTP_INVALID', message: 'Mã không đúng, hãy thử lại' }),
    );
    const user = await openAndSend();
    const step2 = screen.getByTestId('login-step-otp');

    await user.click(within(step2).getAllByRole('textbox')[0]);
    await user.paste('111111');

    await screen.findByTestId('login-otp-error');
    expect(screen.getByTestId('login-otp-error')).toHaveTextContent('Mã không đúng, hãy thử lại');
    // Vẫn ở bước 2, input giữ nguyên
    expect(screen.getByTestId('login-step-otp')).toBeInTheDocument();
    const kept = within(step2).getAllByRole('textbox').map((b) => (b as HTMLInputElement).value);
    expect(kept.join('')).toBe('111111');
  });

  it('mã hết hạn (OTP_EXPIRED) → toast "Mã hết hạn, gửi lại" + xóa ô + cho gửi lại ngay', async () => {
    api.verifyOtp.mockRejectedValue(
      new ApiError(410, { code: 'OTP_EXPIRED', message: 'Mã hết hạn, gửi lại' }),
    );
    const user = await openAndSend();
    const step2 = screen.getByTestId('login-step-otp');

    await user.click(within(step2).getAllByRole('textbox')[0]);
    await user.paste('222222');

    await screen.findByText('Mã hết hạn, gửi lại');
    const cleared = within(step2).getAllByRole('textbox').map((b) => (b as HTMLInputElement).value);
    expect(cleared.every((v) => v === '')).toBe(true);
    // resend khả dụng ngay (không đếm ngược)
    expect(screen.queryByTestId('login-resend-soon')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-resend')).toBeInTheDocument();
  });

  it('reload-recovery (US68): email đã lưu + /pending=true → mở lại BƯỚC 2, không nhập lại email', async () => {
    localStorage.setItem(AUTH_EMAIL_KEY, EMAIL);
    api.fetchPending.mockResolvedValue({ pending: true, otpExpiresIn: 300000, resendAfter: 15000 });

    const user = userEvent.setup();
    renderPopup();
    await user.click(screen.getByTestId('open-login'));

    await screen.findByTestId('login-step-otp');
    expect(api.fetchPending).toHaveBeenCalledWith(EMAIL);
    // Không đi qua bước 1
    expect(screen.queryByTestId('login-step-email')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-resend-soon')).toHaveTextContent('Gửi lại sau 15s');
  });

  it('pending=false (email cũ hết hạn) → về bước 1 nhập lại email', async () => {
    localStorage.setItem(AUTH_EMAIL_KEY, EMAIL);
    api.fetchPending.mockResolvedValue({ pending: false });

    const user = userEvent.setup();
    renderPopup();
    await user.click(screen.getByTestId('open-login'));

    await screen.findByTestId('login-step-email');
    expect(screen.queryByTestId('login-step-otp')).not.toBeInTheDocument();
  });

  it('Esc đóng popup (không nhập gì → guest)', async () => {
    const user = userEvent.setup();
    renderPopup();
    await user.click(screen.getByTestId('open-login'));
    await screen.findByTestId('login-popup');

    await user.keyboard('{Escape}');
    await vi.waitFor(() => expect(screen.queryByTestId('login-popup')).not.toBeInTheDocument());
  });

  it('demo link (dev) → login-demo → toast "Đã đăng nhập tài khoản dùng thử" + đóng', async () => {
    const user = userEvent.setup();
    renderPopup();
    await user.click(screen.getByTestId('open-login'));
    await screen.findByTestId('login-step-email');

    await user.click(screen.getByTestId('login-demo'));

    await screen.findByText('Đã đăng nhập tài khoản dùng thử');
    await vi.waitFor(() => expect(screen.queryByTestId('login-popup')).not.toBeInTheDocument());
    expect(api.loginDemo).toHaveBeenCalledTimes(1);
  });
});
