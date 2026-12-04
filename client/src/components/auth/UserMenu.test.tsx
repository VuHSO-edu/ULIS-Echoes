/**
 * Ticket 12 — UserMenu (§11.3): guest → nút [Đăng nhập]; member → avatar initial
 * + dropdown Tên hiển thị (đổi được tại chỗ — US63) · Tài khoản · Ôn tập · Đăng xuất.
 * Kiểm chứng checklist:
 *  1. Member: avatar = initial chữ cái đầu (màu theo hash — không test màu).
 *  2. Dropdown: Tên hiển thị + Tài khoản + Ôn tập (link /my-library) + Đăng xuất.
 *  3. Đổi tên tại chỗ → PATCH /me → toast "Đã lưu tên hiển thị" + cập nhật ngay (US63).
 *  4. Tên >40 ký tự → toast lỗi, không gọi API.
 *  5. Đăng xuất → API logout + quay lại nút [Đăng nhập].
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../lib/auth';
import { ToastProvider } from '../../lib/toast';
import { UserMenu } from './UserMenu';
import type { User } from '../../lib/authApi';

const api = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
  requestOtp: vi.fn(),
  fetchPending: vi.fn(),
  verifyOtp: vi.fn(),
  loginDemo: vi.fn(),
  updateDisplayName: vi.fn(),
}));

vi.mock('../../lib/authApi', async () => {
  const actual = await vi.importActual<typeof import('../../lib/authApi')>('../../lib/authApi');
  return { ...actual, ...api };
});

const meUser: User = { id: 3, email: 'minh.anh@sacviet.vn', displayName: 'minh.anh', isDemo: false };
const updatedUser: User = { ...meUser, displayName: 'Minh Anh' };

function renderMenu() {
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/']}>
          <UserMenu />
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  );
}

beforeEach(() => {
  api.fetchMe.mockReset();
  api.fetchMe.mockResolvedValue({ user: meUser }); // mặc định đã login (session cookie)
  api.logout.mockReset();
  api.logout.mockResolvedValue({ loggedOut: true });
  api.updateDisplayName.mockReset();
  api.updateDisplayName.mockResolvedValue({ user: updatedUser });
  window.localStorage.clear();
});

describe('Ticket 12 — UserMenu (§11.3)', () => {
  it('guest → nút [Đăng nhập] (không có avatar)', async () => {
    api.fetchMe.mockResolvedValue({ user: null });
    renderMenu();
    await screen.findByRole('button', { name: 'Đăng nhập' });
    expect(screen.queryByTestId('header-login')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tài khoản: minh.anh' })).not.toBeInTheDocument();
  });

  it('member → avatar 1 chữ initial + dropdown đủ mục (tên · tài khoản · ôn tập · đăng xuất)', async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = await screen.findByRole('button', { name: 'Tài khoản: minh.anh' });
    expect(trigger.querySelector('.user-menu__avatar')).toHaveTextContent('M');

    await user.click(trigger);
    expect(screen.getByTestId('user-name')).toHaveTextContent('minh.anh');
    expect(screen.getByText('Tài khoản')).toBeInTheDocument();
    // Ôn tập là link đến /my-library
    const libraryLink = screen.getByRole('menuitem', { name: 'Ôn tập' });
    expect(libraryLink.getAttribute('href')).toBe('/my-library');
    expect(screen.getByRole('menuitem', { name: 'Đăng xuất' })).toBeInTheDocument();
  });

  it('đổi tên tại chỗ (US63) → PATCH /me + toast "Đã lưu tên hiển thị" + cập nhật ngay', async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = await screen.findByRole('button', { name: 'Tài khoản: minh.anh' });
    await user.click(trigger);
    await user.click(screen.getByTestId('user-name-edit'));

    const input = screen.getByTestId('user-name-input');
    await user.clear(input);
    await user.type(input, 'Minh Anh');
    await user.click(screen.getByTestId('user-name-save'));

    expect(api.updateDisplayName).toHaveBeenCalledWith('Minh Anh');
    await screen.findByText('Đã lưu tên hiển thị');
    // Tên đổi ngay trong menu + toast
    expect(screen.getByTestId('user-name')).toHaveTextContent('Minh Anh');
  });

  it('tên quá 40 ký tự (dán đè chuỗi dài) → toast "Tên tối đa 40 ký tự.", KHÔNG gọi API', async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = await screen.findByRole('button', { name: 'Tài khoản: minh.anh' });
    await user.click(trigger);
    await user.click(screen.getByTestId('user-name-edit'));

    // fireEvent.change bỏ qua maxLength — mô phỏng paste dán đè 41 ký tự vào input.
    fireEvent.change(screen.getByTestId('user-name-input'), {
      target: { value: 'A'.repeat(41) },
    });
    await user.click(screen.getByTestId('user-name-save'));

    await screen.findByText('Tên tối đa 40 ký tự.');
    expect(api.updateDisplayName).not.toHaveBeenCalled();
  });

  it('đăng xuất → gọi API logout + thành guest (nút [Đăng nhập] xuất hiện lại)', async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = await screen.findByRole('button', { name: 'Tài khoản: minh.anh' });
    await user.click(trigger);
    await user.click(screen.getByTestId('header-logout'));

    await vi.waitFor(() => expect(api.logout).toHaveBeenCalledTimes(1));
    await screen.findByRole('button', { name: 'Đăng nhập' });
    expect(screen.queryByTestId('header-login')).toBeInTheDocument();
  });
});
