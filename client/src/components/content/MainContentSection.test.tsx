/**
 * Ticket 06 — Main Content section tests (client smoke, SPEC testing decisions).
 * Mock `fetchCatalog` (không gọi backend). Kiểm chứng các mục checklist:
 *  1. 3 danh mục + subgroup tabs, nhãn đa ngôn ngữ (US8–9)
 *  2. Nhóm trống gộp đúng 1 thẻ "Sắp cập nhật", không card trống per tab (US10)
 *  3. 3 item preview (Phở/Tết/Văn Miếu) hiển thị đầy đủ (US11)
 *  4. Click card → route /item/:slug
 *  5. Đổi ngôn ngữ → nhãn + tên item đổi, giữ tab đang chọn (không mất state)
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MainContentSection } from './MainContentSection';
import { fetchCatalog, type CatalogData, type CatalogItem } from '../../lib/catalog';
import { i18n } from '../../i18n';
import { ToastProvider } from '../../lib/toast';

vi.mock('../../lib/catalog', () => ({
  fetchCatalog: vi.fn(),
}));

const fetchMock = vi.mocked(fetchCatalog);

function makeItem(slug: string, name: string, subgroupLabel: string): CatalogItem {
  return { slug, name, tags: 'chủ đề mẫu', image_url: null, subgroup_label: subgroupLabel };
}

/** Catalog vi — 3 danh mục, mỗi danh mục 1 nhóm có dữ liệu + nhóm trống (như seed thật). */
const viCatalog: CatalogData = {
  locale: 'vi',
  categories: [
    {
      key: 'cuisine',
      label: 'Ẩm thực',
      subgroups: [
        { key: 'street_food', label: 'Món đường phố', empty: true, items: [] },
        { key: 'traditional_dish', label: 'Món truyền thống', empty: false, items: [makeItem('pho', 'Phở', 'Món truyền thống')] },
      ],
    },
    {
      key: 'culture',
      label: 'Văn hóa',
      subgroups: [
        { key: 'customs', label: 'Phong tục', empty: true, items: [] },
        { key: 'traditional_festival', label: 'Lễ hội', empty: false, items: [makeItem('tet', 'Tết Nguyên Đán', 'Lễ hội truyền thống')] },
        { key: 'traditional_costume', label: 'Trang phục', empty: true, items: [] },
      ],
    },
    {
      key: 'architecture',
      label: 'Kiến trúc',
      subgroups: [
        { key: 'traditional_building', label: 'Công trình truyền thống', empty: true, items: [] },
        { key: 'historical_site', label: 'Di tích', empty: false, items: [makeItem('van-mieu', 'Văn Miếu Quốc Tử Giám', 'Di tích lịch sử')] },
      ],
    },
  ],
};

/** Catalog en — cấu trúc y hệt, nhãn + tên theo en (như server trả khi locale=en). */
const enCatalog: CatalogData = {
  locale: 'en',
  categories: [
    {
      key: 'cuisine',
      label: 'Cuisine',
      subgroups: [
        { key: 'street_food', label: 'Street food', empty: true, items: [] },
        { key: 'traditional_dish', label: 'Traditional dishes', empty: false, items: [makeItem('pho', 'Phở', 'Traditional dishes')] },
      ],
    },
    {
      key: 'culture',
      label: 'Culture',
      subgroups: [
        { key: 'customs', label: 'Customs', empty: true, items: [] },
        { key: 'traditional_festival', label: 'Festivals', empty: false, items: [makeItem('tet', 'Lunar New Year', 'Traditional festivals')] },
        { key: 'traditional_costume', label: 'Traditional costume', empty: true, items: [] },
      ],
    },
    {
      key: 'architecture',
      label: 'Architecture',
      subgroups: [
        { key: 'traditional_building', label: 'Traditional buildings', empty: true, items: [] },
        { key: 'historical_site', label: 'Historic sites', empty: false, items: [makeItem('van-mieu', 'Temple of Literature and Imperial Academy', 'Historic sites')] },
      ],
    },
  ],
};

function renderSection() {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={['/']}>
        <MainContentSection />
      </MemoryRouter>
    </ToastProvider>,
  );
}

describe('Ticket 06 — Main Content (landing)', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (locale?: string) => (locale === 'en' ? enCatalog : viCatalog));
  });

  it('hiện đủ 3 danh mục + subgroup tabs + 3 item preview + 3 thẻ "Sắp cập nhật" gộp (vi)', async () => {
    renderSection();
    const section = await screen.findByTestId('content-section');

    // 3 danh mục — heading H3 trong từng khối
    expect(within(section).getByRole('region', { name: /Ẩm thực/ })).toBeInTheDocument();
    expect(within(section).getByRole('region', { name: /Văn hóa/ })).toBeInTheDocument();
    expect(within(section).getByRole('region', { name: /Kiến trúc/ })).toBeInTheDocument();

    // subgroup tabs: 2 + 3 + 2 = 7 (đủ dải phân loại spec)
    expect(within(section).getAllByRole('tab')).toHaveLength(7);

    // 3 item preview (US11)
    const cards = within(section).getAllByTestId('preview-card');
    expect(cards).toHaveLength(3);
    // Tên item là H3 tiêu đề card (placeholder trong ảnh aria-hidden, không đếm)
    expect(within(section).getByRole('heading', { level: 3, name: 'Phở' })).toBeInTheDocument();
    expect(within(section).getByRole('heading', { level: 3, name: 'Tết Nguyên Đán' })).toBeInTheDocument();
    expect(within(section).getByRole('heading', { level: 3, name: 'Văn Miếu Quốc Tử Giám' })).toBeInTheDocument();

    // Nhóm trống: 1 thẻ "Sắp cập nhật" gộp mỗi danh mục (US10) — 3 thẻ, không phải theo số tab
    expect(within(section).getAllByTestId('coming-soon')).toHaveLength(3);
  });

  it('card preview dẫn tới /item/:slug và có nút loa placeholder', async () => {
    renderSection();
    const section = await screen.findByTestId('content-section');

    const cards = within(section).getAllByTestId('preview-card');
    const hrefs = cards.map((c) => within(c).getByRole('link').getAttribute('href'));
    expect(hrefs).toEqual(['/item/pho', '/item/tet', '/item/van-mieu']);

    // Nút loa placeholder cho mỗi card (aria-label theo tên)
    expect(cards).toHaveLength(3);
    const firstAudio = within(cards[0]).getByRole('button', { name: 'Nghe phát âm: Phở' });
    expect(firstAudio).toBeInTheDocument();
    // jsdom không có speechSynthesis → click → trạng thái lỗi + toast, không crash (ticket 15)
    await userEvent.click(firstAudio);
  });

  it('Switcher: nhóm trống → 1 thẻ status gộp, không card trống per tab', async () => {
    const user = userEvent.setup();
    renderSection();
    const section = await screen.findByTestId('content-section');
    const cuisine = within(section).getByRole('region', { name: /Ẩm thực/ });

    // Bấm tab có dữ liệu (Món truyền thống) → chỉ Phở
    await user.click(within(cuisine).getByRole('tab', { name: 'Món truyền thống' }));
    expect(within(cuisine).getByRole('tab', { name: 'Món truyền thống' })).toHaveAttribute('aria-selected', 'true');
    expect(within(cuisine).getAllByTestId('preview-card')).toHaveLength(1);
    expect(within(cuisine).queryByTestId('coming-soon')).not.toBeInTheDocument();

    // Bấm tab trống (Món đường phố) → 0 card trống, chỉ còn 1 thẻ status gộp
    await user.click(within(cuisine).getByRole('tab', { name: 'Món đường phố' }));
    expect(within(cuisine).queryAllByTestId('preview-card')).toHaveLength(0);
    expect(within(cuisine).getAllByTestId('coming-soon')).toHaveLength(1);
  });

  it('đổi ngôn ngữ → nhãn + tên item đổi theo, giữ tab đang chọn (không mất state)', async () => {
    const user = userEvent.setup();
    renderSection();
    const section = await screen.findByTestId('content-section');

    // Chọn tab "Món truyền thống"
    await user.click(within(section).getByRole('tab', { name: 'Món truyền thống' }));

    // Đổi sang en
    await act(async () => {
      await i18n.changeLanguage('en');
    });

    const cuisineEn = await within(section).findByRole('region', { name: /Cuisine/ });
    // Nhãn nhóm con và item dịch theo en
    expect(fetchMock).toHaveBeenCalledWith('en', expect.anything());
    expect(within(cuisineEn).getByRole('tab', { name: 'Traditional dishes' })).toHaveAttribute('aria-selected', 'true');
    expect(within(cuisineEn).getByRole('heading', { level: 3, name: 'Phở' })).toBeInTheDocument();
    expect(within(section).getByRole('heading', { level: 3, name: 'Lunar New Year' })).toBeInTheDocument();
    expect(within(section).getByRole('heading', { level: 3, name: 'Temple of Literature and Imperial Academy' })).toBeInTheDocument();
  });

  it('lỗi API → khối lỗi + retry cục bộ tải lại được', async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new Error('mất kết nối'));
    renderSection();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Không tải được nội dung');

    await user.click(within(alert).getByRole('button', { name: 'Thử lại' }));

    const section = await screen.findByTestId('content-section');
    expect(within(section).getAllByTestId('preview-card')).toHaveLength(3);
    expect(within(section).queryByRole('alert')).not.toBeInTheDocument();
  });
});
