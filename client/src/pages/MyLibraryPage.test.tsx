/**
 * Ticket 14 — /my-library UI:
 *  1. Gating (§7.7 · US70): guest → popup login "library", nội dung chặn, KHÔNG
 *     fetch library; member (phục hồi session) → vào trang, không popup, fetch 3 list.
 *  2. 3 tab (Favorites · Notes · Bookmarks) đúng nhãn + keyboard rô ving.
 *  3. Favorites: từ + IPA + tên item (link /item/:slug) + tháo tim cập nhật ngay.
 *  4. Notes: sửa inline (≤1000) lưu/xóa; validate trống + quá 1000 (đúng message
 *     server) — bộ đếm ký tự đỏ khi quá.
 *  5. Bookmarks: script + tình huống + bỏ bookmark.
 *  6. Empty state TỪNG tab khác nhau (không lặp câu).
 *  7. Đổi ngôn ngữ → refetch 3 list theo locale new.
 *  8. Loading skeleton + lỗi (retry cục bộ).
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../lib/auth';
import { ToastProvider } from '../lib/toast';
import { ApiError } from '../lib/api';
import { MyLibraryPage } from './MyLibraryPage';
import type { User } from '../lib/authApi';
import {
  fetchFavorites,
  fetchNotes,
  fetchBookmarks,
  removeFavorite,
  saveNote,
  deleteNote,
  removeBookmark,
  type FavoriteItem,
  type NoteItem,
  type BookmarkItem,
} from '../lib/library';
import { i18n } from '../i18n';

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

const lib = vi.hoisted(() => ({
  fetchFavorites: vi.fn(),
  fetchNotes: vi.fn(),
  fetchBookmarks: vi.fn(),
  removeFavorite: vi.fn(),
  saveNote: vi.fn(),
  deleteNote: vi.fn(),
  removeBookmark: vi.fn(),
  addFavorite: vi.fn(),
  addBookmark: vi.fn(),
}));

vi.mock('../lib/library', async () => {
  const actual = await vi.importActual<typeof import('../lib/library')>('../lib/library');
  return { ...actual, ...lib };
});

const meUser: User = { id: 4, email: 'bao.long@sacviet.vn', displayName: 'Bảo Long', isDemo: false };

const favPhở: FavoriteItem = {
  vocabularyId: 1,
  createdAt: '2026-12-05 10:00:00',
  tier: 1,
  tierLabel: 'Tên gọi & biến thể',
  term: 'Phở',
  termVi: 'Phở',
  phonetic: '/fɤː˧˩/',
  explanation: 'Món mì nước dùng đặc trưng của Việt Nam.',
  itemId: 1,
  itemSlug: 'pho',
  itemName: 'Phở',
  itemCategory: 'cuisine',
};

const favPhởEn: FavoriteItem = {
  ...favPhở,
  termVi: 'Phở',
  term: 'Phở',
  phonetic: '/fəː/',
};

const favBánhMì: FavoriteItem = {
  vocabularyId: 2,
  createdAt: '2026-12-05 09:00:00',
  tier: 1,
  tierLabel: 'Tên gọi & biến thể',
  term: 'Bánh mì',
  termVi: 'Bánh mì',
  phonetic: '/ʔɓajŋ̟˧˥ mi˨˩/',
  explanation: 'Món bánh mì kẹp thịt.',
  itemId: 2,
  itemSlug: 'banh-mi',
  itemName: 'Bánh mì',
  itemCategory: 'cuisine',
};

const notePhở: NoteItem = {
  vocabularyId: 1,
  note: 'Nhấn mạnh nước dùng ninh từ xương bò.',
  updatedAt: '2026-12-05 10:00:00',
  term: 'Phở',
  termVi: 'Phở',
  phonetic: '/fɤː˧˩/',
  explanation: 'Món mì nước dùng đặc trưng của Việt Nam.',
  itemId: 1,
  itemSlug: 'pho',
  itemName: 'Phở',
  itemCategory: 'cuisine',
};

const bmBànTiệc: BookmarkItem = {
  scriptId: 1,
  createdAt: '2026-12-05 10:00:00',
  scriptSlug: 'dining-table',
  scenario: 'dining_table',
  scenarioLabelVi: 'Bàn tiệc',
  viTitle: 'Bàn tiệc ấm cúng',
  title: 'Bàn tiệc ấm cúng',
  body: 'Chào mừng quý khách…',
};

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
      <ToastProvider>
        <MemoryRouter initialEntries={['/my-library']}>
          <AuthProbe />
          <MyLibraryPage />
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  );
}

/** Cài sẵn resolved payload cho session member (mặc định 3 list có dữ liệu). */
function setMember(data?: {
  favorites?: FavoriteItem[];
  notes?: NoteItem[];
  bookmarks?: BookmarkItem[];
}) {
  const d = {
    favorites: [favPhở, favBánhMì],
    notes: [notePhở],
    bookmarks: [bmBànTiệc],
    ...data,
  };
  api.fetchMe.mockResolvedValue({ user: meUser });
  lib.fetchFavorites.mockResolvedValue({ locale: 'vi', favorites: d.favorites });
  lib.fetchNotes.mockResolvedValue({ locale: 'vi', notes: d.notes });
  lib.fetchBookmarks.mockResolvedValue({ locale: 'vi', bookmarks: d.bookmarks });
  lib.removeFavorite.mockResolvedValue({ vocabularyId: 1, favorited: false });
  // Echo nội dung nhập để row hiển thị chính xác text vừa lưu (như server upsert thật).
  lib.saveNote.mockImplementation(async (vocabularyId: number, note: string) => ({
    vocabularyId,
    note,
    updatedAt: '2026-12-05 11:00:00',
  }));
  lib.deleteNote.mockResolvedValue({ vocabularyId: 1, note: null });
  lib.removeBookmark.mockResolvedValue({ scriptId: 1, bookmarked: false });
}

const favoriteMock = vi.mocked(fetchFavorites);
const notesMock = vi.mocked(fetchNotes);
const bookmarksMock = vi.mocked(fetchBookmarks);

beforeEach(() => {
  Object.values(api).forEach((fn) => fn.mockReset());
  Object.values(lib).forEach((fn) => fn.mockReset());
  api.logout.mockResolvedValue({ loggedOut: true });
  window.localStorage.clear();
});

describe('Ticket 14 — /my-library UI', () => {
  it('guest + ready → popup login "library", nội dung chặn, KHÔNG fetch library', async () => {
    api.fetchMe.mockResolvedValue({ user: null });
    renderLibrary();

    await screen.findByText('guest');
    expect(await screen.findByTestId('probe-login-open')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('library');
    expect(screen.queryByRole('heading', { name: 'Ôn tập' })).not.toBeInTheDocument();
    expect(favoriteMock).not.toHaveBeenCalled();
    expect(notesMock).not.toHaveBeenCalled();
    expect(bookmarksMock).not.toHaveBeenCalled();
  });

  it('member (phục hồi session) → vào trang, không popup, fetch 3 list theo locale', async () => {
    setMember();
    renderLibrary();

    expect(await screen.findByRole('heading', { name: 'Ôn tập' })).toBeInTheDocument();
    expect(screen.getByTestId('probe-login-open')).toHaveTextContent('false');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('');
    expect(favoriteMock).toHaveBeenCalledWith('vi', expect.anything());
    expect(notesMock).toHaveBeenCalledWith('vi', expect.anything());
    expect(bookmarksMock).toHaveBeenCalledWith('vi', expect.anything());
  });

  it('đổi ngôn ngữ → refetch 3 list theo locale mới + nội dung đổi theo', async () => {
    setMember();
    lib.fetchFavorites.mockImplementation(async (locale: string) => ({
      locale,
      favorites: locale === 'en' ? [favPhởEn] : [favPhở],
    }));
    renderLibrary();
    await screen.findByTestId('library-favorites');

    expect(screen.getByText('/fɤː˧˩/')).toBeInTheDocument(); // phiên âm vi

    await i18n.changeLanguage('en');
    await waitFor(() => expect(favoriteMock).toHaveBeenCalledWith('en', expect.anything()));
    expect(notesMock).toHaveBeenCalledWith('en', expect.anything());
    expect(bookmarksMock).toHaveBeenCalledWith('en', expect.anything());
    // Nội dung đổi theo locale mới (phiên âm en thay thế vi)
    expect(await screen.findByText('/fəː/')).toBeInTheDocument();
  });

  it('3 tab đúng nhãn; bấm chuyển tab hiện panel tương ứng', async () => {
    const user = userEvent.setup();
    setMember();
    renderLibrary();
    await screen.findByTestId('library-favorites');

    const tabs = within(screen.getByTestId('library-tabs')).getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs.map((x) => x.textContent)).toEqual([
      'Danh sách yêu thích',
      'Ghi chú',
      'Kịch bản đã lưu',
    ]);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    await user.click(screen.getByRole('tab', { name: 'Ghi chú' }));
    expect(await screen.findByTestId('library-notes')).toBeInTheDocument();
    expect(screen.queryByTestId('library-favorites')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Kịch bản đã lưu' }));
    expect(await screen.findByTestId('library-bookmarks')).toBeInTheDocument();
  });

  describe('Favorites tab', () => {
    it('row: tên tiếng Việt + từ theo locale + IPA + tên item (link /item/:slug)', async () => {
      setMember();
      renderLibrary();
      const list = await screen.findByTestId('library-favorites');

      const rows = within(list).getAllByRole('listitem');
      expect(rows).toHaveLength(2);
      const row0 = rows[0];
      expect(within(row0).getByText('Phở', { selector: '.library-row__title' })).toBeInTheDocument();
      expect(within(row0).getByText('/fɤː˧˩/')).toBeInTheDocument();
      const itemLink = within(row0).getByRole('link');
      expect(itemLink).toHaveTextContent('Phở');
      expect(itemLink).toHaveAttribute('href', '/item/pho');
    });

    it('bỏ yêu thích → gọi API + gỡ row khỏi list ngay', async () => {
      const user = userEvent.setup();
      setMember();
      renderLibrary();
      const list = await screen.findByTestId('library-favorites');

      const row0 = within(list).getAllByRole('listitem')[0];
      await user.click(within(row0).getByTestId('unsave-favorite'));
      await waitFor(() => expect(removeFavorite).toHaveBeenCalledWith(1));

      // Row Phở biến mất — chỉ còn Bánh mì
      await waitFor(() => {
        expect(within(screen.getByTestId('library-favorites')).getAllByRole('listitem')).toHaveLength(1);
      });
      expect(
        screen.queryByText('Phở', { selector: '.library-row__title' }),
      ).not.toBeInTheDocument();
      expect(
        within(screen.getByTestId('library-favorites')).getByText('Bánh mì', {
          selector: '.library-row__title',
        }),
      ).toBeInTheDocument();
    });

    it('empty state riêng cho Favorites', async () => {
      setMember({ favorites: [] });
      renderLibrary();
      const empty = await screen.findByTestId('library-empty-favorites');
      expect(within(empty).getByText('Chưa lưu từ nào.')).toBeInTheDocument();
      expect(
        within(empty).getByRole('link', { name: 'Khám phá từ vựng' }),
      ).toHaveAttribute('href', '/');
    });
  });

  describe('Notes tab', () => {
    async function openNotes() {
      const user = userEvent.setup();
      setMember();
      renderLibrary();
      await screen.findByTestId('library-favorites');
      await user.click(screen.getByRole('tab', { name: 'Ghi chú' }));
      return screen.findByTestId('library-notes');
    }

    it('row hiện note + item nguồn; sửa inline lưu → API + cập nhật ngay', async () => {
      const user = userEvent.setup();
      const list = await openNotes();
      expect(within(list).getByText(notePhở.note)).toBeInTheDocument();
      expect(within(list).getByText('Phở')).toBeInTheDocument(); // item nguồn

      await user.click(within(list).getByTestId('note-edit'));
      const input = await within(list).findByTestId('note-input');
      expect(input).toHaveValue(notePhở.note);
      await user.clear(input);
      await user.type(input, 'Chú ý nhấn nước dùng.');

      await user.click(within(list).getByTestId('note-save'));
      await waitFor(() => expect(saveNote).toHaveBeenCalledWith(1, 'Chú ý nhấn nước dùng.'));
      // Row cập nhật ngay, editor đóng
      await waitFor(() => {
        expect(screen.queryByTestId('note-input')).not.toBeInTheDocument();
      });
      expect(screen.getByText('Chú ý nhấn nước dùng.')).toBeInTheDocument();
    });

    it('note trống → lỗi inline "Ghi chú không được để trống", không gọi API', async () => {
      const user = userEvent.setup();
      const list = await openNotes();
      await user.click(within(list).getByTestId('note-edit'));
      const input = await within(list).findByTestId('note-input');
      await user.clear(input);
      await user.click(within(list).getByTestId('note-save'));

      expect(await within(list).findByText('Ghi chú không được để trống')).toBeInTheDocument();
      expect(saveNote).not.toHaveBeenCalled();
    });

    it('note quá 1000 ký tự → bộ đếm đỏ + lỗi "Ghi chú tối đa 1000 ký tự", không gọi API', async () => {
      const user = userEvent.setup();
      const list = await openNotes();
      await user.click(within(list).getByTestId('note-edit'));
      const input = await within(list).findByTestId('note-input');
      const tooLong = 'a'.repeat(1001);
      await user.clear(input);
      fireEvent.change(input, { target: { value: tooLong } });

      const count = within(list).getByText('1001/1000 ký tự');
      expect(count).toHaveAttribute('data-over', 'true');

      await user.click(within(list).getByTestId('note-save'));
      expect(await within(list).findByText('Ghi chú tối đa 1000 ký tự')).toBeInTheDocument();
      expect(saveNote).not.toHaveBeenCalled();
    });

    it('xóa note → gọi API + gỡ row ngay (panel chuyển empty-state)', async () => {
      const user = userEvent.setup();
      const list = await openNotes();
      await user.click(within(list).getByTestId('note-delete'));

      await waitFor(() => expect(deleteNote).toHaveBeenCalledWith(1));
      // Xóa note duy nhất → list rỗng → EmptyState riêng của tab Notes thay thế rows.
      await waitFor(() => {
        expect(screen.queryByTestId('library-notes')).not.toBeInTheDocument();
      });
      expect(await screen.findByTestId('library-empty-notes')).toBeInTheDocument();
    });

    it('empty state riêng cho Notes', async () => {
      const user = userEvent.setup();
      setMember({ notes: [] });
      renderLibrary();
      await screen.findByTestId('library-favorites');
      await user.click(screen.getByRole('tab', { name: 'Ghi chú' }));

      const empty = await screen.findByTestId('library-empty-notes');
      expect(within(empty).getByText('Chưa có ghi chú nào.')).toBeInTheDocument();
    });
  });

  describe('Bookmarks tab', () => {
    it('row: script (title theo locale) + tình huống + bỏ bookmark cập nhật ngay', async () => {
      const user = userEvent.setup();
      setMember();
      renderLibrary();
      await screen.findByTestId('library-favorites');
      await user.click(screen.getByRole('tab', { name: 'Kịch bản đã lưu' }));

      const list = await screen.findByTestId('library-bookmarks');
      expect(within(list).getByText('Bàn tiệc ấm cúng')).toBeInTheDocument();
      expect(within(list).getByText('Bàn tiệc')).toBeInTheDocument(); // nhãn tình huống

      await user.click(within(list).getByTestId('remove-bookmark'));
      await waitFor(() => expect(removeBookmark).toHaveBeenCalledWith(1));
      // Bỏ bookmark duy nhất → list rỗng → EmptyState riêng của tab Bookmarks.
      await waitFor(() => {
        expect(screen.queryByTestId('library-bookmarks')).not.toBeInTheDocument();
      });
      expect(await screen.findByTestId('library-empty-bookmarks')).toBeInTheDocument();
    });

    it('empty state riêng cho Bookmarks', async () => {
      const user = userEvent.setup();
      setMember({ bookmarks: [] });
      renderLibrary();
      await screen.findByTestId('library-favorites');
      await user.click(screen.getByRole('tab', { name: 'Kịch bản đã lưu' }));

      const empty = await screen.findByTestId('library-empty-bookmarks');
      expect(within(empty).getByText('Chưa lưu kịch bản nào.')).toBeInTheDocument();
      expect(
        within(empty).getByRole('link', { name: 'Khám phá nội dung' }),
      ).toHaveAttribute('href', '/');
    });
  });

  it('loading: skeleton hiện tới khi có dữ liệu', async () => {
    setMember();
    favoriteMock.mockImplementation(() => new Promise<{ locale: string; favorites: FavoriteItem[] }>(() => {}));
    notesMock.mockImplementation(() => new Promise<{ locale: string; notes: NoteItem[] }>(() => {}));
    bookmarksMock.mockImplementation(() => new Promise<{ locale: string; bookmarks: BookmarkItem[] }>(() => {}));
    renderLibrary();

    await screen.findByRole('heading', { name: 'Ôn tập' });
    expect(screen.getByTestId('library-skeleton')).toBeInTheDocument();
    expect(document.querySelector('.library-skeleton')).toBeTruthy();
  });

  it('lỗi tải list → block lỗi + retry cục bộ tải lại được', async () => {
    const user = userEvent.setup();
    setMember();
    favoriteMock.mockRejectedValueOnce(new ApiError(500, { code: 'INTERNAL', message: 'lỗi máy chủ' }));
    renderLibrary();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Không tải được thư viện, hãy thử lại sau.');

    await user.click(within(alert).getByRole('button', { name: 'Thử lại' }));
    expect(await screen.findByTestId('library-favorites')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
