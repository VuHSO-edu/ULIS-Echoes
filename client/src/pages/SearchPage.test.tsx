/**
 * Ticket 20 — trang /search:
 *  1. 3 nhóm Mục · Từ vựng · Kịch bản + điều hướng (Mục/từ vựng → /item/:slug;
 *     script → /#script-library).
 *  2. Highlight từ khớp dấu-insensitive (mark) + chip ngôn ngữ khớp [VI] tooltip.
 *  3. Gợi ý «phở» khi không khớp chính xác; không gợi ý khi has_exact.
 *  4. Empty state rõ + gợi ý từ khóa; thiếu q → trạng thái rỗng, không crash (US69).
 *  5. Loading skeleton · error retry · error giữ kết quả cũ + toast (§9).
 *  6. Đổi ngôn ngữ → refetch theo locale mới (không reload).
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SearchPage } from './SearchPage';
import { ToastProvider } from '../lib/toast';
import { ApiError } from '../lib/api';
import { fetchSearch, type SearchData } from '../lib/search';
import { i18n } from '../i18n';

const searchApi = vi.hoisted(() => ({ fetchSearch: vi.fn() }));
vi.mock('../lib/search', async () => {
  const actual = await vi.importActual<typeof import('../lib/search')>('../lib/search');
  return { ...actual, ...searchApi };
});

const fetchMock = vi.mocked(fetchSearch);

const viPayload: SearchData = {
  locale: 'vi',
  query: 'pho',
  has_exact: true,
  suggestion: null,
  results: {
    items: [
      {
        slug: 'pho',
        name: 'Phở',
        name_vi: 'Phở',
        phonetic: '/fɤː˧˩/',
        subgroup_label: 'Món truyền thống',
        category_label: 'Ẩm thực',
        matched_locale: 'vi',
        exact: true,
        match_in: 'name',
        excerpt: null,
      },
      {
        slug: 'tet',
        name: 'Tết Nguyên Đán',
        name_vi: 'Tết Nguyên Đán',
        phonetic: '',
        subgroup_label: 'Lễ hội',
        category_label: 'Văn hóa',
        matched_locale: 'en',
        exact: false,
        match_in: 'article',
        excerpt: '…đoạn nhắc phở trong bài viết…',
      },
    ],
    vocabulary: [
      {
        id: 1,
        term: 'Bánh phở',
        term_vi: 'Bánh phở',
        term_matched: 'Rice noodle',
        phonetic: '/ʔɓajŋ̟˧˥ fɤː˧˩/',
        explanation: 'Sợi bánh dẹt từ bột gạo.',
        item_slug: 'pho',
        item_name: 'Phở',
        item_name_vi: 'Phở',
        matched_locale: 'en',
        exact: true,
      },
    ],
    scripts: [
      {
        id: 1,
        slug: 'tour_guide',
        scenario: 'tour_guide',
        scenario_label_vi: 'Dẫn tour thực tế',
        title: 'Dẫn tour thực tế',
        title_vi: 'Dẫn tour thực tế',
        matched_locale: 'vi',
        exact: false,
        match_in: 'body',
        excerpt: '…Bắt đầu từ chuyện ăn — Phở…',
      },
    ],
  },
};

function renderSearch(entry = '/search?q=pho') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <ToastProvider>
        <SearchPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('Ticket 20 — /search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock.mockReset();
  });

  it('3 nhóm Mục · Từ vựng · Kịch bản + điều hướng đúng từng loại kết quả', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderSearch();

    expect(await screen.findByText('Mục')).toBeInTheDocument();
    expect(screen.getByText('Từ vựng')).toBeInTheDocument();
    expect(screen.getByText('Kịch bản')).toBeInTheDocument();

    // Mục → /item/pho
    const items = within(screen.getByTestId('group-items'));
    expect(items.getByRole('link', { name: /Phở/ })).toHaveAttribute('href', '/item/pho');
    // Từ vựng → mục chứa (/item/pho)
    const vocab = within(screen.getByTestId('group-vocabulary'));
    expect(vocab.getByRole('link')).toHaveAttribute('href', '/item/pho');
    // Script → Script Library trên landing
    const scripts = within(screen.getByTestId('group-scripts'));
    expect(scripts.getByRole('link')).toHaveAttribute('href', '/#script-library');

    expect(fetchMock).toHaveBeenCalledWith('pho', 'vi', expect.anything());
  });

  it('highlight từ khớp dấu-insensitive (mark) — gõ "pho" bôi sáng "Phở", giữ chữ', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderSearch();
    await screen.findByTestId('group-items');
    // Cụ thể: name Phở được bọc mark (query "pho", dấu-insensitive)
    const nameMark = screen.getAllByText('Phở', { selector: 'mark' });
    expect(nameMark.length).toBeGreaterThan(0);
    // Excerpt khớp bài viết cũng được bọc mark
    expect(screen.getAllByText('phở', { selector: 'mark' }).length).toBeGreaterThan(0);
  });

  it('chip ngôn ngữ khớp [VI]/[EN] có tooltip "ngôn ngữ khớp" (US62·F9-lang)', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderSearch();
    await screen.findByTestId('group-items');

    const chips = screen.getAllByTestId('lang-chip');
    const viChip = chips.find((c) => c.getAttribute('data-locale') === 'vi');
    const enChip = chips.find((c) => c.getAttribute('data-locale') === 'en');
    expect(viChip).toHaveTextContent('[VI]');
    expect(viChip).toHaveAttribute('title', 'Ngôn ngữ khớp — VI');
    expect(enChip).toHaveTextContent('[EN]');
    expect(enChip).toHaveAttribute('title', 'Ngôn ngữ khớp — EN');
  });

  it('từ vựng song ngữ: term (vi) + term_matched (EN) + "trong «Phở»"', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderSearch();
    const vocab = within(await screen.findByTestId('group-vocabulary'));
    const row = vocab.getByRole<HTMLAnchorElement>('link');
    expect(row).toHaveTextContent('Bánh phở');
    expect(row).toHaveTextContent('Rice noodle');
    expect(row).toHaveTextContent(/trong «Phở»/);
  });

  it('không khớp chính xác → dòng gợi ý «Phở» điều hướng /search?q=Phở (US67)', async () => {
    fetchMock.mockResolvedValue({
      ...viPayload,
      has_exact: false,
      suggestion: { term: 'Phở' },
    });
    renderSearch();
    const suggestion = await screen.findByTestId('search-suggestion');
    const link = within(suggestion).getByRole('link');
    expect(link).toHaveTextContent('Có thể bạn muốn tìm «Phở»?');
    expect(link).toHaveAttribute('href', '/search?q=Ph%E1%BB%9F');
  });

  it('khớp chính xác → KHÔNG có dòng gợi ý', async () => {
    fetchMock.mockResolvedValue({ ...viPayload, has_exact: true, suggestion: null });
    renderSearch();
    await screen.findByTestId('group-items');
    expect(screen.queryByTestId('search-suggestion')).not.toBeInTheDocument();
  });

  it('empty state rõ + 3 gợi ý từ khóa (Phở · Tết · Văn Miếu) khi không có kết quả', async () => {
    fetchMock.mockResolvedValue({
      locale: 'vi',
      query: 'xyz',
      has_exact: false,
      suggestion: null,
      results: { items: [], vocabulary: [], scripts: [] },
    });
    renderSearch('/search?q=xyz');
    const empty = await screen.findByTestId('search-empty');
    expect(empty).toHaveTextContent('Chưa tìm thấy');
    const keywords = within(empty).getAllByRole('link');
    expect(keywords.map((a) => a.textContent)).toEqual(['Phở', 'Tết', 'Văn Miếu']);
  });

  it('thiếu q → trạng thái rỗng rõ, KHÔNG fetch, không crash (US69)', async () => {
    renderSearch('/search');
    const el = await screen.findByTestId('search-empty-nq');
    expect(el).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loading lần đầu → skeleton 3 nhóm, không spinner trang', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderSearch();
    expect(screen.getByTestId('search-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('group-items')).not.toBeInTheDocument();
  });

  it('error lần đầu (chưa có kết quả) → block lỗi + retry cục bộ refetch', async () => {
    const err = new ApiError(500, { code: 'INTERNAL', message: 'x' });
    fetchMock.mockRejectedValueOnce(err).mockResolvedValue(viPayload);
    renderSearch();

    const errorBox = await screen.findByTestId('search-error');
    expect(errorBox).toBeInTheDocument();
    fireEvent.click(within(errorBox).getByRole('button'));
    expect(await screen.findByTestId('group-items')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('đổi ngôn ngữ → refetch theo locale mới; lỗi khi có kết quả cũ → toast + GIỮ kết quả (§9)', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderSearch();
    await screen.findByTestId('group-items');

    fetchMock.mockRejectedValueOnce(new ApiError(500, { code: 'INTERNAL', message: 'x' }));
    await i18n.changeLanguage('en');

    await waitFor(() => expect(fetchMock).toHaveBeenLastCalledWith('pho', 'en', expect.anything()));
    // Toast lỗi + kết quả cũ vẫn hiển thị nguyên vẹn.
    await waitFor(() =>
      expect(screen.getByTestId('toast-stack')).toHaveTextContent('Could not load search results'),
    );
    expect(screen.getByTestId('group-items')).toBeInTheDocument();
  });
});
