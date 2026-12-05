/**
 * Ticket 21 — SearchBar + autocomplete (§6.3 · US3/38–39/67):
 *  1. Debounce 300 → fetch với locale + limit=6 (ưu tiên locale, dấu-insensitive server).
 *  2. ≤6 gợi ý: highlight mark · tag nhóm · Enter chưa chọn → /search?q=; chọn hint → /item/:slug.
 *  3. ↑↓ + Enter chọn; Esc đóng; blur đóng.
 *  4. Không khớp chính xác → dòng «Có thể bạn muốn tìm «…»?» trong dropdown → /search?q=Phở.
 *  5. Không có gợi ý → trạng thái rỗng rõ; loading → role=status.
 *  6. Icon camera: có onCameraClick → nút + click gọi; không truyền → không nút (slot ticket 22).
 *  Dùng debounceDelay=0 + fireEvent (real timers) — tránh quirk fake timers của dự án.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { SearchBar, type SearchBarProps } from './SearchBar';
import { fetchSearch, type SearchData } from '../../lib/search';

const searchApi = vi.hoisted(() => ({ fetchSearch: vi.fn() }));
vi.mock('../../lib/search', async () => {
  const actual = await vi.importActual<typeof import('../../lib/search')>('../../lib/search');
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
        slug: 'pho', name: 'Phở', name_vi: 'Phở', phonetic: '/fɤː/', subgroup_label: 'Món truyền thống',
        category_label: 'Ẩm thực', matched_locale: 'vi', exact: true, match_in: 'name', excerpt: null,
      },
      {
        slug: 'tet', name: 'Tết Nguyên Đán', name_vi: 'Tết Nguyên Đán', phonetic: '', subgroup_label: 'Lễ hội',
        category_label: 'Văn hóa', matched_locale: 'en', exact: false, match_in: 'article', excerpt: '…',
      },
    ],
    vocabulary: [
      {
        id: 1, term: 'Bánh phở', term_vi: 'Bánh phở', term_matched: 'Bánh phở', phonetic: '',
        explanation: 'Sợi bánh dẹt.', item_slug: 'pho', item_name: 'Phở', item_name_vi: 'Phở',
        matched_locale: 'vi', exact: true,
      },
    ],
    scripts: [
      {
        id: 1, slug: 'tour_guide', scenario: 'tour_guide', scenario_label_vi: 'Dẫn tour thực tế',
        title: 'Dẫn tour thực tế', title_vi: 'Dẫn tour thực tế', matched_locale: 'vi', exact: false,
        match_in: 'body', excerpt: '…',
      },
    ],
  },
};

/** Probe vị trí hiện tại để kiểm tra điều hướng sau chọn hint / Enter. */
function Probe() {
  const loc = useLocation();
  return <div data-testid="loc">{loc.pathname}{loc.search}</div>;
}

function renderBar(props: Partial<SearchBarProps> = {}) {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Probe />
      <SearchBar debounceDelay={0} {...props} />
    </MemoryRouter>,
  );
}

/** Gõ từ khóa rồi chờ gợi ý xuất hiện. */
async function typeAndWait(value: string) {
  const input = screen.getByRole('combobox');
  fireEvent.change(input, { target: { value } });
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  const options = await screen.findAllByRole('option');
  return { input, options };
}

describe('Ticket 21 — SearchBar autocomplete', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock.mockReset();
  });

  it('gõ "pho" → debounce fetch (locale + limit 6) + dropdown gợi ý 3 nhóm + tag', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();

    const { options } = await typeAndWait('pho');

    expect(fetchMock).toHaveBeenCalledWith('pho', 'vi', { limit: 6, signal: expect.anything() });
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveTextContent('Phở');
    expect(options[1]).toHaveTextContent('Tết Nguyên Đán');
    expect(options[2]).toHaveTextContent('Bánh phở');
    expect(within(options[2]).getByText('Từ vựng')).toBeInTheDocument();
    expect(options[3]).toHaveTextContent('Dẫn tour thực tế');
    expect(within(options[3]).getByText('Kịch bản')).toBeInTheDocument();
  });

  it('highlight từ khớp trong hint (mark) — gõ pho bôi sáng Phở', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();
    await typeAndWait('pho');
    const mark = screen.getAllByText('Phở', { selector: 'mark' });
    expect(mark.length).toBeGreaterThan(0);
  });

  it('chọn hint MỤC → /item/pho; từ vựng → /item/:slug mục chứa', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();
    const { options } = await typeAndWait('pho');

    fireEvent.click(options[0]);
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/item/pho'));
  });

  it('chọn hint TỪ VỰNG → mở mục chứa (/item/pho)', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();
    const { options } = await typeAndWait('pho');
    fireEvent.click(options[2]);
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/item/pho'));
  });

  it('Enter khi CHƯA chọn gợi ý → /search?q=pho (US38–39)', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();
    const { input } = await typeAndWait('pho');
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/search?q=pho'));
  });

  it('ArrowDown chọn hint đầu + Enter → đi đúng /item/pho', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();
    const { input } = await typeAndWait('pho');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Phở');

    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/item/pho'));
  });

  it('không khớp chính xác → dòng «Có thể bạn muốn tìm «Phở»?» → /search?q=Phở (US67)', async () => {
    fetchMock.mockResolvedValue({
      ...viPayload,
      has_exact: false,
      suggestion: { term: 'Phở' },
    });
    renderBar();
    const { options } = await typeAndWait('pho');

    const suggestion = options.at(-1);
    expect(suggestion).toHaveTextContent('Có thể bạn muốn tìm «Phở»?');
    expect(suggestion).toHaveAttribute('data-kind', 'suggestion');

    fireEvent.click(suggestion!);
    await waitFor(() =>
      expect(screen.getByTestId('loc')).toHaveTextContent('/search?q=Ph%E1%BB%9F'),
    );
  });

  it('không có gợi ý → trạng thái rỗng rõ (noHints)', async () => {
    fetchMock.mockResolvedValue({
      locale: 'vi', query: 'zzz', has_exact: false, suggestion: null,
      results: { items: [], vocabulary: [], scripts: [] },
    });
    renderBar();
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'zzz' } });
    const empty = await screen.findByTestId('searchbar-empty');
    expect(empty).toHaveTextContent('Chưa có gợi ý phù hợp.');
  });

  it('đang tải → role=status "Đang tìm gợi ý…"', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderBar();
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'pho' } });
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('Đang tìm gợi ý…');
  });

  it('Esc đóng dropdown (gợi ý biến mất), giữ từ khóa', async () => {
    fetchMock.mockResolvedValue(viPayload);
    renderBar();
    const { input } = await typeAndWait('pho');
    expect(screen.getAllByRole('option').length).toBeGreaterThan(0);

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(input).toHaveValue('pho');
  });

  it('camera slot: có onCameraClick → nút + click gọi; không truyền → không nút', () => {
    const onCameraClick = vi.fn();
    const { unmount } = renderBar({ onCameraClick });

    fireEvent.click(screen.getByRole('button', { name: 'Tìm bằng ảnh' }));
    expect(onCameraClick).toHaveBeenCalledTimes(1);

    unmount();
    renderBar();
    expect(screen.queryByRole('button', { name: 'Tìm bằng ảnh' })).not.toBeInTheDocument();
  });
});
