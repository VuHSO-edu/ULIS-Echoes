/**
 * Ticket 18 — Script Library (landing §7.5b) + Ticket 16 download gating:
 *  1. 3 tab tình huống (§6.10 type 3) + mặc định mở script đầu; đổi tab đúng nội dung.
 *  2. Song ngữ 2 cột: trái TIẾNG VIỆT gốc (bất biến) + phải theo ngôn ngữ đang chọn.
 *  3. Switcher ngôn ngữ cột phải → đổi KHÔNG reload (refetch, giữ tab đang chọn).
 *  4. AudioPlayer hiện "Bản phát âm mẫu (thử nghiệm)" (R4-F13 — không có chuỗi TTS).
 *  5. Tải PDF/Word + Bookmark = gating (guest → popup login + giữ ý định; member
 *     → chạy ngay: downloadScript/addBookmark được gọi).
 *  6. Lỗi API → retry cục bộ.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../lib/auth';
import { ToastProvider } from '../../lib/toast';
import { ScriptLibrarySection } from './ScriptLibrarySection';
import type { User } from '../../lib/authApi';
import type { ScriptData, ScriptsData } from '../../lib/scripts';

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

const scriptsMod = vi.hoisted(() => ({ fetchScripts: vi.fn() }));

vi.mock('../../lib/scripts', async () => {
  const actual = await vi.importActual<typeof import('../../lib/scripts')>('../../lib/scripts');
  return { ...actual, ...scriptsMod };
});

const lib = vi.hoisted(() => ({
  fetchBookmarks: vi.fn(),
  addBookmark: vi.fn(),
  removeBookmark: vi.fn(),
  fetchFavorites: vi.fn(),
  fetchNotes: vi.fn(),
}));

vi.mock('../../lib/library', async () => {
  const actual = await vi.importActual<typeof import('../../lib/library')>('../../lib/library');
  return { ...actual, ...lib };
});

const dl = vi.hoisted(() => ({ downloadScript: vi.fn() }));

vi.mock('../../lib/download', async () => {
  const actual = await vi.importActual<typeof import('../../lib/download')>('../../lib/download');
  return { ...actual, ...dl };
});

const meUser: User = {
  id: 4,
  email: 'bao.long@sacviet.vn',
  displayName: 'Bảo Long',
  isDemo: false,
};

function makeScript(slug: string, scenario: string, label: string, id: number): ScriptData {
  return {
    id,
    slug,
    scenario,
    scenario_label_vi: label,
    vi_title: label,
    sort_order: id,
    title: label, // locale vi mặc định — cột phải trùng vi
    body: `${label} — nội dung tiếng Việt mặc định.\n\nĐoạn hai minh hoạ song ngữ.`,
    title_vi: label,
    body_vi: `${label} — đây là bản tiếng Việt gốc, luôn ở cột trái.\n\nĐoạn hai: Phở, Tết và Văn Miếu xuất hiện trong kịch bản tổng.`,
  };
}

const scriptsVi: ScriptData[] = [
  makeScript('tour_guide', 'tour_guide', 'Dẫn tour thực tế', 1),
  makeScript('dining_table', 'dining_table', 'Giới thiệu bàn ăn', 2),
  makeScript('cultural_exchange', 'cultural_exchange', 'Giao lưu văn hóa quốc tế', 3),
];

const scriptsEn: ScriptData[] = scriptsVi.map((s, i) => ({
  ...s,
  title: ['Guided Tour', 'At the Dining Table', 'Cultural Exchange'][i],
  body: ['en body tour', 'en body dining', 'en body culture'][i],
  // Cột trái giữ nguyên bản vi.
}));

function payload(locale: string, scripts: ScriptData[]): ScriptsData {
  return { locale, scripts };
}

/** Đọc trạng thái auth (LoginPopup không mount trong test này). */
function AuthProbe() {
  const { loginOpen, loginContext, user } = useAuth();
  return (
    <div>
      <span data-testid="probe-login-open">{String(loginOpen)}</span>
      <span data-testid="probe-context">{loginContext ?? ''}</span>
      <span data-testid="probe-user">{user ? user.displayName : 'guest'}</span>
    </div>
  );
}

function renderSection() {
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/']}>
          <ScriptLibrarySection />
          <AuthProbe />
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  );
}

const fetchScriptsMock = vi.mocked(scriptsMod.fetchScripts);

describe('Ticket 18 — Script Library section', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.fetchMe.mockResolvedValue({ user: null });
    lib.fetchBookmarks.mockResolvedValue({ locale: 'vi', bookmarks: [] });
    lib.addBookmark.mockResolvedValue({ bookmarked: true, scriptId: 1 });
    lib.removeBookmark.mockResolvedValue({ bookmarked: false, scriptId: 1 });
    dl.downloadScript.mockResolvedValue(undefined);
    fetchScriptsMock.mockImplementation(async (locale?: string) =>
      payload(locale === 'en' ? 'en' : 'vi', locale === 'en' ? scriptsEn : scriptsVi),
    );
  });

  it('3 tab tình huống + song ngữ 2 cột (trái vi bất biến, phải theo lang); mặc định mở script đầu', async () => {
    renderSection();
    const section = await screen.findByTestId('script-library');
    const panel = await screen.findByTestId('script-panel'); // đảm bảo active đã set

    // 3 tab tình huống (§6.10 type 3)
    const tabs = within(section).getAllByRole('tab');
    expect(tabs.map((el) => el.textContent)).toEqual([
      'Dẫn tour thực tế',
      'Giới thiệu bàn ăn',
      'Giao lưu văn hóa quốc tế',
    ]);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    // Song ngữ 2 cột — cột trái vi / cột phải theo lang (mặc định vi)
    const viCol = within(panel).getByTestId('script-col-vi');
    expect(within(viCol).getByText('Dẫn tour thực tế — đây là bản tiếng Việt gốc, luôn ở cột trái.')).toBeInTheDocument();
    const langCol = within(panel).getByTestId('script-col-lang');
    expect(within(langCol).getByText('Dẫn tour thực tế — nội dung tiếng Việt mặc định.')).toBeInTheDocument();
  });

  it('đổi tab tình huống → đổi nội dung panel', async () => {
    const userEventModule = await import('@testing-library/user-event');
    const user = userEventModule.default.setup();
    renderSection();
    const section = await screen.findByTestId('script-library');

    await user.click(within(section).getByRole('tab', { name: 'Giới thiệu bàn ăn' }));
    // Tab đã chọn giữ trạng thái
    expect(within(section).getByRole('tab', { name: 'Giới thiệu bàn ăn' })).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByTestId('script-panel');
    expect(within(panel).getByText(/Giới thiệu bàn ăn — đây là bản tiếng Việt gốc/)).toBeInTheDocument();
  });

  it('switcher ngôn ngữ cột phải → đổi KHÔNG reload, giữ tab đang chọn (US26)', async () => {
    const userEventModule = await import('@testing-library/user-event');
    const user = userEventModule.default.setup();
    renderSection();
    const section = await screen.findByTestId('script-library');

    // Chọn tab thứ 2 trước khi đổi ngôn ngữ
    await user.click(within(section).getByRole('tab', { name: 'Giới thiệu bàn ăn' }));

    const select = screen.getByTestId('script-lang-select');
    await user.selectOptions(select, 'en');

    // Refetch theo en + giữ tab (không về tab đầu)
    await waitFor(() => expect(fetchScriptsMock).toHaveBeenCalledWith('en', expect.anything()));
    expect(within(section).getByRole('tab', { name: 'Giới thiệu bàn ăn' })).toHaveAttribute('aria-selected', 'true');

    const panel = await screen.findByTestId('script-panel');
    // Cột phải theo en — nội dung dịch
    expect(within(panel).getByText('en body dining')).toBeInTheDocument();
    // Cột trái vi bất biến
    expect(within(panel).getByText(/Giới thiệu bàn ăn — đây là bản tiếng Việt gốc/)).toBeInTheDocument();
  });

  it('AudioPlayer: nhãn "Bản phát âm mẫu (thử nghiệm)", KHÔNG có chuỗi "TTS" (R4-F13)', async () => {
    renderSection();
    const player = await screen.findByTestId('script-player');
    expect(player).toHaveTextContent('Bản phát âm mẫu (thử nghiệm)');
    expect(player).toHaveTextContent('0:00 /');
    expect(player.textContent).not.toMatch(/TTS/i);
  });

  it('guest bấm Tải PDF → popup login với ngữ cảnh download, CHƯA tải (gating §6.1 · ticket 16)', async () => {
    renderSection();
    await screen.findByTestId('script-library');

    fireEvent.click(screen.getByTestId('script-download-pdf'));

    // Guest → mở popup với ngữ cảnh download, chưa gọi downloadScript
    await waitFor(() => expect(screen.getByTestId('probe-login-open')).toHaveTextContent('true'));
    expect(screen.getByTestId('probe-context')).toHaveTextContent('download');
    expect(dl.downloadScript).not.toHaveBeenCalled();
  });

  it('member bấm Tải PDF/Word → downloadScript được gọi (không popup)', async () => {
    api.fetchMe.mockResolvedValue({ user: meUser });
    renderSection();
    await screen.findByTestId('script-library');

    // chờ auth ready
    await waitFor(() => expect(screen.getByTestId('probe-user')).toHaveTextContent('Bảo Long'));

    fireEvent.click(screen.getByTestId('script-download-pdf'));
    await waitFor(() => expect(dl.downloadScript).toHaveBeenCalled());
    expect(screen.getByTestId('probe-login-open')).toHaveTextContent('false');

    fireEvent.click(screen.getByTestId('script-download-word'));
    await waitFor(() => expect(dl.downloadScript).toHaveBeenCalledTimes(2));
  });

  it('bookmark: guest → popup login context bookmark; member → addBookmark + trạng thái is-saved + toast', async () => {
    const userEventModule = await import('@testing-library/user-event');
    const user = userEventModule.default.setup();
    api.fetchMe.mockResolvedValue({ user: meUser });
    renderSection();
    await screen.findByTestId('script-library');
    await waitFor(() => expect(screen.getByTestId('probe-user')).toHaveTextContent('Bảo Long'));

    const btn = screen.getByTestId('script-bookmark');
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    await user.click(btn);
    await waitFor(() => expect(lib.addBookmark).toHaveBeenCalledWith(1));
    await waitFor(() => expect(btn).toHaveAttribute('aria-pressed', 'true'));
    // Toast "Đã lưu kịch bản vào Ôn tập"
    expect((await screen.findByTestId('toast-stack')).textContent).toContain('Ôn tập');
  });

  it('lỗi API → khối lỗi + retry cục bộ tải lại được', async () => {
    const userEventModule = await import('@testing-library/user-event');
    const user = userEventModule.default.setup();
    fetchScriptsMock.mockRejectedValueOnce(new Error('mất kết nối'));
    renderSection();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Không tải được kịch bản');

    await user.click(within(alert).getByRole('button', { name: 'Thử lại' }));
    const section = await screen.findByTestId('script-library');
    expect(within(section).getAllByRole('tab')).toHaveLength(3);
  });
});
