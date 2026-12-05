/**
 * Ticket 10 — Flipcard demo trên landing (Signature §1.3 · §7.5a) tests
 * (client smoke, SPEC testing decisions). Mock `fetchItem` (không gọi backend).
 * Kiểm chứng checklist:
 *  1. Card Phở thật lật được trên landing, KHÔNG cần login (US45).
 *  2. Nghĩa mặt sau đổi theo ngôn ngữ đang chọn (useItem refetch theo locale).
 *  3. Nhãn "Dùng thử" hiển thị rõ (chip trên card).
 *  4. Dữ liệu từ mục Phở thật (fetchItem('pho', locale)) — không bịa.
 *  Thêm: loading skeleton · error + retry cục bộ (§12).
 */
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchItem, type ItemData } from '../../lib/item';
import { ApiError } from '../../lib/api';
import { i18n } from '../../i18n';
import { ToastProvider } from '../../lib/toast';
import { FlipCardDemoSection } from './FlipCardDemoSection';

vi.mock('../../lib/item', () => ({ fetchItem: vi.fn() }));

const fetchMock = vi.mocked(fetchItem);

/** Payload mục Phở (vi) — chỉ các field section demo đọc (vocab bậc 1 từ "Phở"). */
const phoVi: ItemData = {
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
  sections: [],
  vocabulary: [
    {
      tier: 1,
      tier_label: 'Tên gọi & biến thể',
      words: [
        { term: 'Phở', term_vi: 'Phở', phonetic: '/fɤː˧˩/', explanation: 'Món mì nước dùng đặc trưng của Việt Nam.' },
      ],
    },
  ],
};

const phoEn: ItemData = {
  ...phoVi,
  locale: 'en',
  phonetic: '/fəː/',
  vocabulary: [
    {
      tier: 1,
      tier_label: 'Tên gọi & biến thể',
      words: [
        { term: 'Phở', term_vi: 'Phở', phonetic: '/fəː/', explanation: "Vietnam's signature noodle soup." },
      ],
    },
  ],
};

function neverResolve() {
  return new Promise<ItemData>(() => {});
}

function renderDemo() {
  return render(
    <ToastProvider>
      <FlipCardDemoSection />
    </ToastProvider>,
  );
}

describe('Ticket 10 — Flipcard demo (Signature §1.3)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    fetchMock.mockReset();
  });

  afterEach(async () => {
    await act(async () => {
      await i18n.changeLanguage('vi');
    });
  });

  it('loading → skeleton card (role=status), chưa có card', () => {
    fetchMock.mockImplementation(neverResolve);
    renderDemo();
    const skeleton = screen.getByRole('status', { name: 'Đang tải nội dung' });
    expect(skeleton).toHaveClass('flipcard-demo__skeleton');
    expect(screen.queryByTestId('flipcard')).not.toBeInTheDocument();
  });

  it('card Phở thật lật được, nhãn "Dùng thử" rõ, KHÔNG cần login — không có 💗/📝 gating (US45)', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async () => phoVi);
    renderDemo();

    const card = await screen.findByTestId('flipcard');
    // Dữ liệu THẬT từ mục Phở qua API (không bịa)
    expect(fetchMock).toHaveBeenCalledWith('pho', 'vi', expect.anything());

    // Chip "Dùng thử" hiển thị rõ trên card
    const chip = screen.getByText('Dùng thử');
    expect(chip).toHaveClass('flipcard-demo__chip');

    // Mặt trước: tag chủ đề + tên tiếng Việt + nút loa
    expect(within(card).getByText('Tên gọi & biến thể')).toBeInTheDocument();
    expect(within(card).getByText('Phở', { selector: '.flipcard__title' })).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Nghe phát âm: Phở' })).toBeInTheDocument();

    // Lật được — không cần login
    await user.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');

    // Mặt sau: nghĩa theo tiếng Việt (bản dịch · phiên âm · giải thích)
    expect(within(card).getByText('/fɤː˧˩/')).toBeInTheDocument();
    expect(within(card).getByText('Món mì nước dùng đặc trưng của Việt Nam.')).toBeInTheDocument();

    // Demo public: KHÔNG có nút 💗/📝 gating (showActions=false)
    expect(screen.queryByRole('button', { name: 'Lưu vào Ôn tập' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ghi chú' })).not.toBeInTheDocument();
  });

  it('nghĩa mặt sau đổi theo ngôn ngữ đang chọn (vi → EN)', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (_slug: string, locale?: string) =>
      locale === 'en' ? phoEn : phoVi,
    );
    renderDemo();
    await screen.findByTestId('flipcard');

    // Đổi ngôn ngữ → useItem tự refetch mục Phở theo en
    await act(async () => {
      await i18n.changeLanguage('en');
    });
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('pho', 'en', expect.anything()));

    // Nghĩa mặt sau đổi sang en (payload en — bản dịch theo tiếng Anh)
    await screen.findByText("Vietnam's signature noodle soup.");
    const card = screen.getByTestId('flipcard');
    await user.click(card);
    expect(within(card).getByText('/fəː/')).toBeInTheDocument();
    expect(within(card).getByText("Vietnam's signature noodle soup.")).toBeInTheDocument();
  });

  it('error API → block lỗi + retry cục bộ (§12)', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockRejectedValueOnce(new ApiError(0, { code: 'NETWORK', message: 'Không kết nối được máy chủ.' }))
      .mockResolvedValueOnce(phoVi);
    renderDemo();

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('Không tải được nội dung, bạn hãy thử lại sau.')).toBeInTheDocument();

    await user.click(within(alert).getByRole('button', { name: 'Thử lại' }));
    await screen.findByTestId('flipcard');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
