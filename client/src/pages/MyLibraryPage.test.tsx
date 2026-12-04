/**
 * Ticket 12 — /my-library gating (§7.7 · US70):
 *  1. Guest (fetchMe null) + status ready → tự động mở popup login kèm ngữ cảnh library,
 *     nội dung giữ bị chặn (không hiện trang).
 *  2. Member (cookie HTTP-only / phục hồi session) → vào thẳng trang, KHÔNG mở popup.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../lib/auth';
import { MyLibraryPage } from './MyLibraryPage';
import type { User } from '../lib/authApi';

const api = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
  requestOtp: vi.fn(),
  fetchPending: vi.fn(),
  verifyOtp: vi.fn(),
  loginDemo: vi.fn(),
  updateDisplayName: vi.fn(),
}));

vi.mock('../lib/authApi', async () => {
  const actual = await vi.importActual<typeof import('../lib/authApi')>('../lib/authApi');
  return { ...actual, ...api };
});

const meUser: User = { id: 4, email: 'bao.long@sacviet.vn', displayName: 'bao.long', isDemo: false };

/** Probe đọc auth state để assert gating (LoginPopup không mount trong test này). */
function AuthProbe() {
  const { loginOpen, loginContext, user, status } = useAuth();
  return (
    <div>
      <span data-testid="probe-login-open">{String(loginOpen)}</span>
      <span data-testid="probe-context">{loginContext ?? ''}</span>
      <span data-testid="probe-user">{user ? user.displayName : 'guest'}</span>
      <span data-testid="probe-status">{status}</span>
    </div>
  );
}

function renderLibrary() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/my-library']}>
        <AuthProbe />
        <MyLibraryPage />
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  api.fetchMe.mockReset();
  api.logout.mockReset();
  api.logout.mockResolvedValue({ loggedOut: true });
  window.localStorage.clear();
});

describe('Ticket 12 — /my-library gating (US70)', () => {
  it('guest + ready → mở popup login kèm ngữ cảnh "library", nội dung chặn', async () => {
    api.fetchMe.mockResolvedValue({ user: null }); // guest
    renderLibrary();

    // Chờ session ready rồi mới gating
    await screen.findByText('guest');
    expect(await screen.findByTestId('probe-login-open')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('library');
    // Nội dung bị chặn: không hiện header trang Ôn tập
    expect(screen.queryByRole('heading', { name: 'Ôn tập' })).not.toBeInTheDocument();
  });

  it('member (phục hồi session) → vào trang, KHÔNG mở popup', async () => {
    api.fetchMe.mockResolvedValue({ user: meUser });
    renderLibrary();

    expect(await screen.findByRole('heading', { name: 'Ôn tập' })).toBeInTheDocument();
    expect(screen.getByTestId('probe-login-open')).toHaveTextContent('false');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('');
  });
});
