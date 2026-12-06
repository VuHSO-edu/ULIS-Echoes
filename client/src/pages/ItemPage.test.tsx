/**
 * Ticket 08 — Item page `/item/:slug` tests (client smoke, SPEC testing decisions).
 * Mock `fetchItem`/`fetchCatalog` (không gọi backend). Kiểm chứng các mục checklist:
 *  1. Tabs 6 ngôn ngữ đổi đồng bộ nội dung, giữ cuộn (không navigate) (US15)
 *  2. Bài viết 4 đoạn đúng cấu trúc, đúng ngôn ngữ (US56)
 *  3. Từ vựng 4 bậc kèm tiêu đề phụ (US57)
 *  4. Ảnh placeholder type-at-scale hiển thị đúng chỗ (§5.3)
 *  5. Slug không tồn tại → trang 404 riêng giữ header/footer (US69)
 *  Thêm: error API → block lỗi + retry cục bộ (§12.3) · skeleton khi loading (§12.1)
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, Link, useParams } from 'react-router-dom';
import { ItemPage } from './ItemPage';
import { App } from '../App';
import { ThemeProvider } from '../lib/theme';
import { fetchItem, type ItemData } from '../lib/item';
import { fetchCatalog } from '../lib/catalog';
import { fetchSuggestions as fetchCommunity } from '../lib/community';
import { ApiError } from '../lib/api';
import { AuthProvider } from '../lib/auth';
import { ToastProvider } from '../lib/toast';
import { fetchMe, logout } from '../lib/authApi';
import { i18n } from '../i18n';

vi.mock('../lib/item', () => ({ fetchItem: vi.fn() }));
// App-level test mount Landing → MainContentSection → catalog. Mock để không gọi backend.
vi.mock('../lib/catalog', () => ({ fetchCatalog: vi.fn() }));
// ItemPage (ticket 24) mount CommunitySection → mock community để không gọi backend.
vi.mock('../lib/community', () => ({
  fetchSuggestions: vi.fn(),
  fetchComments: vi.fn(),
  createSuggestion: vi.fn(),
  createComment: vi.fn(),
  deleteComment: vi.fn(),
  upvoteSuggestion: vi.fn(),
  unvoteSuggestion: vi.fn(),
}));
// Auth (ticket 12): fetchMe treo (status=loading) — khỏi gọi backend khi mount.
vi.mock('../lib/authApi', () => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
}));

const fetchMock = vi.mocked(fetchItem);
const catalogMock = vi.mocked(fetchCatalog);

function neverResolveCatalog() {
  return new Promise<import('../lib/catalog').CatalogData>(() => {});
}

const viItem: ItemData = {
  slug: 'pho',
  locale: 'vi',
  name: 'Phở',
  name_vi: 'Phở',
  phonetic: '/fɤː˧˩/',
  category: 'cuisine',
  category_label: 'Ẩm thực',
  subgroup_key: 'traditional_dish',
  subgroup_label: 'Món truyền thống',
  tags: 'món truyền thống · ăn sáng · nước dùng',
  image_url: null,
  sections: [
    'Phở là món ăn truyền thống nổi tiếng nhất của Việt Nam.',
    'Nguồn gốc của Phở gắn với làng Vân Cù và Hà Nội.',
    'Đặc trưng của Phở nằm ở nồi nước dùng.',
    'Hãy mô tả thứ tự thưởng thức: trộn đều bánh phở.',
  ],
  vocabulary: [
    { tier: 1, tier_label: 'Tên gọi & biến thể', words: [
      { term: 'Phở', term_vi: 'Phở', phonetic: '/fɤː˧˩/', explanation: 'Món mì nước dùng đặc trưng của Việt Nam.' },
      { term: 'Phở bò', term_vi: 'Phở bò', phonetic: '/fɤː˧˩ ʔɓɔ˨˩/', explanation: 'Biến thể dùng thịt bò.' },
    ] },
    { tier: 2, tier_label: 'Nguyên liệu / thành phần', words: [
      { term: 'Bánh phở', term_vi: 'Bánh phở', phonetic: '/ʔɓajŋ̟˧˥ fɤː˧˩/', explanation: 'Sợi bánh dẹt từ bột gạo.' },
    ] },
    { tier: 3, tier_label: 'Động từ / đặc tính chế biến', words: [
      { term: 'Ninh (hầm)', term_vi: 'Ninh (hầm)', phonetic: '/niŋ˧˧/', explanation: 'Nấu xương ở lửa nhỏ lâu giờ.' },
    ] },
    { tier: 4, tier_label: 'Thuật ngữ văn hóa', words: [
      { term: 'Quán phở bình dân', term_vi: 'Quán phở bình dân', phonetic: '/kʷaːŋ˧˥ fɤː˧˩ ʔɓiɲ˨˩ z̞ən˧˧/', explanation: 'Hàng quán giản dị trên vỉa hè.' },
    ] },
  ],
};

const enItem: ItemData = {
  ...viItem,
  locale: 'en',
  name: 'Phở',
  phonetic: '/fəː/',
  category_label: 'Cuisine',
  subgroup_label: 'Traditional dishes',
  tags: 'traditional dish · breakfast · broth',
  sections: [
    "Phở is Vietnam's most famous traditional dish.",
    'Its origin is linked to Vân Cù village and the streets of Hanoi.',
    'The soul of Phở lies in its broth.',
    'When introducing Phở, walk guests through the ritual.',
  ],
  vocabulary: [
    { tier: 1, tier_label: 'Tên gọi & biến thể', words: [
      { term: 'Phở', term_vi: 'Phở', phonetic: '/fəː/', explanation: "Vietnam's signature noodle soup." },
      { term: 'Beef phở', term_vi: 'Phở bò', phonetic: '/biːf fəː/', explanation: 'The beef version.' },
    ] },
    { tier: 2, tier_label: 'Nguyên liệu / thành phần', words: [
      { term: 'Rice noodle', term_vi: 'Bánh phở', phonetic: 'raɪs ˈnuːdəl', explanation: 'Flat noodles made from rice flour.' },
    ] },
    { tier: 3, tier_label: 'Động từ / đặc tính chế biến', words: [
      { term: 'to simmer', term_vi: 'Ninh (hầm)', phonetic: 'tə ˈsɪmə', explanation: 'Cooking bones over low heat for hours.' },
    ] },
    { tier: 4, tier_label: 'Thuật ngữ văn hóa', words: [
      { term: 'humble phở stall', term_vi: 'Quán phở bình dân', phonetic: 'ˈhʌmbəl fəː stɔːl', explanation: 'A simple street stall.' },
    ] },
  ],
};

function renderItemPath(path = '/item/pho') {
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/item/:slug" element={<ItemPage />} />
            <Route path="/" element={<div data-testid="home-stub" />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  );
}

describe('Ticket 08 — Item page /item/:slug', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (_slug: string, locale?: string) =>
      locale === 'en' ? enItem : viItem,
    );
    catalogMock.mockReset();
    catalogMock.mockImplementation(neverResolveCatalog);
    vi.mocked(fetchCommunity).mockReset();
    vi.mocked(fetchCommunity).mockImplementation(
      () => new Promise<{ suggestions: never[] }>(() => {}),
    );
    vi.mocked(fetchMe).mockReset();
    vi.mocked(fetchMe).mockImplementation(
      () => new Promise<{ user: null }>(() => {}),
    );
    vi.mocked(logout).mockReset();
    vi.mocked(logout).mockResolvedValue({ loggedOut: true });
  });

  it('hiện breadcrumb "Trang chủ / Ẩm thực / Phở" + 6 tabs + tên/phiên âm + bài + từ vựng (vi)', async () => {
    const { container } = renderItemPath();
    expect(await screen.findByRole('heading', { level: 1, name: 'Phở' })).toBeInTheDocument();

    // Breadcrumb §8: Trang chủ / Ẩm thực / Phở theo lang
    const crumb = screen.getByRole('navigation', { name: 'Đường dẫn trang' });
    expect(within(crumb).getByText('Trang chủ')).toHaveAttribute('href', '/');
    expect(within(crumb).getByText('Ẩm thực')).toBeInTheDocument();
    expect(within(crumb).getByText('Phở')).toBeInTheDocument();

    // 6 language tabs, active = VI (aria-selected)
    const tabs = within(screen.getByTestId('item-tabs')).getAllByRole('tab');
    expect(tabs).toHaveLength(6);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs.map((t) => t.textContent)).toEqual(['VI', 'EN', '中文', '한국어', '日本語', 'FR']);

    // Tên + phiên âm + nút loa cạnh tên (phiên âm lặp giữa title và word-card → getAllByText;
    // loa mục + loa từng flipcard cùng tên → getAllByRole)
    expect(screen.getAllByText('/fɤː˧˩/').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Nghe phát âm: Phở' }).length).toBeGreaterThan(0);
    // Nhãn "Bản phát âm mẫu (thử nghiệm)" gần nút loa tên mục (ticket 15 · R4-F13)
    expect(screen.getByText('Bản phát âm mẫu (thử nghiệm)')).toBeInTheDocument();

    // Ảnh slot placeholder type-at-scale (§5.3) hiện tên mục
    const media = container.querySelector<HTMLElement>('.item-media[data-slot="placeholder"]');
    expect(media).not.toBeNull();
    expect(within(media!).getByText('Phở')).toBeInTheDocument();
    expect(within(media!).getByText('Ảnh minh họa — chờ cập nhật')).toBeInTheDocument();
  });

  it('tabs: đổi sang EN → nội dung đồng bộ đổi (fetchItem en), không navigate (US15)', async () => {
    const user = userEvent.setup();
    renderItemPath();
    await screen.findByRole('heading', { level: 1, name: 'Phở' });

    const tabs = within(screen.getByTestId('item-tabs')).getAllByRole('tab');
    await user.click(tabs[1]); // EN
    await vi.waitFor(() => expect(i18n.resolvedLanguage).toBe('en'));
    expect(fetchMock).toHaveBeenCalledWith('pho', 'en', expect.anything());

    // Nội dung đổi đồng bộ: breadcrumb, phiên âm, bài viết, từ vựng theo en
    await screen.findByText('Cuisine');
    expect(screen.getByText('Home')).toBeInTheDocument(); // chrome breadcrumb đổi theo
    expect(screen.getAllByText('/fəː/').length).toBeGreaterThan(0);
    expect(screen.getByText("Phở is Vietnam's most famous traditional dish.")).toBeInTheDocument();
    expect(screen.getByText('Beef phở')).toBeInTheDocument();
    // Nút loa TÊN MỤC vẫn đọc tiếng Việt (name_vi) + nhãn experimental theo en
    expect(screen.getByText('Sample pronunciation (experimental)')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Play pronunciation: Phở' }).length).toBeGreaterThan(0);

    const tabsEn = within(screen.getByTestId('item-tabs')).getAllByRole('tab');
    expect(tabsEn[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabsEn[0]).toHaveAttribute('aria-selected', 'false');
  });

  it('bài viết đúng 4 đoạn cấu trúc theo ngôn ngữ đang chọn (US56)', async () => {
    const { container } = renderItemPath();
    await screen.findByText(viItem.sections[0]);

    const paragraphs = Array.from(container.querySelectorAll<HTMLElement>('.item-article__p'));
    expect(paragraphs).toHaveLength(4);
    paragraphs.forEach((p) => expect(p.textContent!.trim().length).toBeGreaterThan(0));
    expect(paragraphs[0].textContent).toContain(viItem.sections[0]);
    expect(paragraphs[3].textContent).toContain(viItem.sections[3]);
  });

  it('từ vựng 4 bậc kèm tiêu đề phụ, từ theo ngôn ngữ đang chọn (US57)', async () => {
    renderItemPath();
    await screen.findByRole('heading', { level: 1, name: 'Phở' });

    const tierHeadings = screen.getAllByRole('heading', { level: 3 });
    expect(tierHeadings).toHaveLength(4);
    // Tiêu đề phụ theo accessible name (số bậc aria-hidden không tính vào)
    for (const label of ['Tên gọi & biến thể', 'Nguyên liệu / thành phần', 'Động từ / đặc tính chế biến', 'Thuật ngữ văn hóa']) {
      expect(screen.getByRole('heading', { level: 3, name: label })).toBeInTheDocument();
    }

    const vocab = screen.getByTestId('item-vocab');
    const words = within(vocab).getAllByRole('listitem');
    expect(words).toHaveLength(5); // 2 + 1 + 1 + 1
    // Mặt trước flipcard §6.8: tên tiếng Việt là tiêu đề (ảnh placeholder aria-hidden không tính)
    const firstWord = words[0];
    expect(within(firstWord).getByText('Phở', { selector: '.flipcard__title' })).toBeInTheDocument();
    // Phiên âm + giải thích theo tiếng Việt (mặt sau — aria-hidden tới khi lật)
    expect(within(firstWord).getByText('/fɤː˧˩/')).toBeInTheDocument();
    expect(within(firstWord).getByText('Món mì nước dùng đặc trưng của Việt Nam.')).toBeInTheDocument();
  });

  it('loading: skeleton item hiện khi chưa có dữ liệu (không spinner chính, §12.1)', async () => {
    fetchMock.mockImplementation(() => new Promise<ItemData>(() => {})); // treo
    renderItemPath();
    expect(screen.getByTestId('item-skeleton')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Đang tải mục');
    expect(screen.getByTestId('item-tabs')).toBeInTheDocument(); // tabs vẫn dùng được khi load
  });

  it('slug sai → trang 404 riêng GIỮ header/footer + nút "Về trang chủ" (US69)', async () => {
    fetchMock.mockRejectedValue(new ApiError(404, { code: 'NOT_FOUND', message: 'Không tìm thấy mục' }));
    render(
      <ThemeProvider>
        <App initialEntries={['/item/khong-ton-tai']} />
      </ThemeProvider>,
    );

    expect(await screen.findByTestId('not-found')).toBeInTheDocument();
    // Layout giữ nguyên header/footer
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về trang chủ' })).toHaveAttribute('href', '/');
    expect(fetchMock).toHaveBeenCalledWith('khong-ton-tai', 'vi', expect.anything());
  });

  it('lỗi API khác 404 → block lỗi giữ layout + retry cục bộ tải lại được (§12.3)', async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new ApiError(500, { code: 'INTERNAL', message: 'lỗi máy chủ' }));
    renderItemPath();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Không tải được mục này, bạn hãy thử lại sau.');

    await user.click(within(alert).getByRole('button', { name: 'Thử lại' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Phở' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('đổi slug → refetch theo slug mới (item khác hiện skeleton rồi nội dung mới)', async () => {
    const user = userEvent.setup();
    function SwapPage() {
      const { slug = '' } = useParams();
      return (
        <>
          <Link to={slug === 'pho' ? '/item/tet' : '/item/pho'}>đổi mục</Link>
          <ItemPage />
        </>
      );
    }
    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/item/pho']}>
            <Routes>
              <Route path="/item/:slug" element={<SwapPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>,
    );
    await screen.findByRole('heading', { level: 1, name: 'Phở' });
    expect(fetchMock).toHaveBeenCalledWith('pho', 'vi', expect.anything());

    fetchMock.mockImplementation(async (slug: string) => ({
      ...viItem,
      slug,
      name: slug === 'tet' ? 'Tết Nguyên Đán' : 'Phở',
    }));

    await user.click(screen.getByRole('link', { name: 'đổi mục' }));

    await screen.findByRole('heading', { level: 1, name: 'Tết Nguyên Đán' });
    expect(fetchMock).toHaveBeenCalledWith('tet', 'vi', expect.anything());
  });
});
