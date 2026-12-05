/**
 * Ticket 09 — FlipCard / FlipCardRail tests (client smoke, SPEC testing decisions).
 * Kiểm chứng checklist:
 *  1. Lật 3D khi click/tap; bàn phím Tab + Space/Enter; SR đọc 1 mặt mỗi lúc.
 *  2. Hint "Lật thẻ" có chữ + icon xoay (không icon-only).
 *  3. Mặt sau hiển thị bản dịch + phiên âm + giải thích theo locale + 💗/📝.
 *  4. Nút 💗/📝 đúng state gating guest (hook chờ ticket 12 nối popup).
 *  5. Rail: lướt/swipe + nút ◀▶ chỉ khi >1 card.
 *  Loa (ticket 15) dùng useToast → render qua ToastProvider (như App thật).
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { FlipCard } from './FlipCard';
import { FlipCardRail } from './FlipCardRail';
import { ToastProvider } from '../../lib/toast';

const baseProps = {
  tag: 'Tên gọi & biến thể',
  title: 'Phở',
  translation: 'Phở',
  phonetic: '/fɤː˧˩/',
  explanation: 'Món mì nước dùng đặc trưng của Việt Nam.',
};

function renderWithToast(ui: ReactElement) {
  return render(<ToastProvider>{ui}</ToastProvider>);
}

describe('Ticket 09 — FlipCard (thẻ lật 3D §6.8 · US18–19)', () => {
  it('mặt trước: ảnh slot + tag + tên tiếng Việt + loa + hint chữ + icon xoay (US19)', () => {
    const { container } = renderWithToast(<FlipCard {...baseProps} />);
    const card = screen.getByTestId('flipcard');

    // Card = role=button + aria-pressed (bàn phím Tab + Space/Enter)
    expect(card).toHaveAttribute('role', 'button');
    expect(card).toHaveAttribute('aria-pressed', 'false');

    // Tag chủ đề + tên tiếng Việt (topic tag nổi trên ảnh)
    expect(within(card).getByText('Tên gọi & biến thể')).toBeInTheDocument();
    expect(within(card).getByText('Phở', { selector: '.flipcard__title' })).toBeInTheDocument();

    // Nút loa placeholder
    expect(within(card).getByRole('button', { name: 'Nghe phát âm: Phở' })).toBeInTheDocument();

    // Hint = chữ "Lật thẻ" + icon xoay bên trong (KHÔNG icon-only)
    const hint = within(card).getByText('Lật thẻ');
    expect(hint.querySelector('svg')).not.toBeNull();

    // SR: chỉ đọc 1 mặt — mặt sau aria-hidden tới khi lật
    const front = container.querySelector<HTMLElement>('.flipcard__face--front')!;
    const back = container.querySelector<HTMLElement>('.flipcard__face--back')!;
    expect(front).toHaveAttribute('aria-hidden', 'false');
    expect(back).toHaveAttribute('aria-hidden', 'true');
  });

  it('click/tap lật: is-flipped + aria-pressed true, mặt sau đọc được, mặt trước ẩn', async () => {
    const user = userEvent.setup();
    const { container } = renderWithToast(<FlipCard {...baseProps} />);
    const card = screen.getByTestId('flipcard');

    await user.click(card);

    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(card).toHaveAttribute('data-flipped', 'true');
    expect(card).toHaveClass('is-flipped');
    const front = container.querySelector<HTMLElement>('.flipcard__face--front')!;
    const back = container.querySelector<HTMLElement>('.flipcard__face--back')!;
    expect(front).toHaveAttribute('aria-hidden', 'true');
    expect(back).toHaveAttribute('aria-hidden', 'false');
  });

  it('bàn phím: Tab vào card + Space/Enter lật', async () => {
    const user = userEvent.setup();
    renderWithToast(<FlipCard {...baseProps} />);
    const card = screen.getByTestId('flipcard');

    await user.tab();
    expect(card).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(card).toHaveAttribute('aria-pressed', 'true');

    await user.keyboard(' ');
    expect(card).toHaveAttribute('aria-pressed', 'false');
  });

  it('mặt sau: bản dịch + phiên âm + giải thích theo locale + nút 💗/📝', async () => {
    const user = userEvent.setup();
    const { container } = renderWithToast(<FlipCard {...baseProps} />);
    await user.click(screen.getByTestId('flipcard'));

    const back = container.querySelector<HTMLElement>('.flipcard__face--back')!;
    expect(within(back).getByText('Phở')).toBeInTheDocument(); // bản dịch
    expect(within(back).getByText('/fɤː˧˩/')).toBeInTheDocument(); // phiên âm font-ipa
    expect(within(back).getByText('Món mì nước dùng đặc trưng của Việt Nam.')).toBeInTheDocument();
    // Gating: đủ 2 nút
    expect(within(back).getByRole('button', { name: 'Lưu vào Ôn tập' })).toBeInTheDocument();
    expect(within(back).getByRole('button', { name: 'Ghi chú' })).toBeInTheDocument();
  });

  it('click nút loa trước khi lật không lật; click 💗/📝 sau khi lật không lật lại (hook chạy)', async () => {
    const user = userEvent.setup();
    const onHeart = vi.fn();
    const onNote = vi.fn();
    renderWithToast(<FlipCard {...baseProps} onHeart={onHeart} onNote={onNote} />);
    const card = screen.getByTestId('flipcard');

    // Loa (mặt trước) — bấm không lật card
    await user.click(within(card).getByRole('button', { name: 'Nghe phát âm: Phở' }));
    expect(card).toHaveAttribute('aria-pressed', 'false');

    // Lật → bấm tim/ghi chú — không lật lại, gọi hook gating (ticket 12 nối popup)
    await user.click(card);
    await user.click(within(card).getByRole('button', { name: 'Lưu vào Ôn tập' }));
    await user.click(within(card).getByRole('button', { name: 'Ghi chú' }));
    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(onHeart).toHaveBeenCalledTimes(1);
    expect(onNote).toHaveBeenCalledTimes(1);
  });

  it('gating: guest → "Lưu vào Ôn tập"; đã lưu → tim đặc accent + "Đã lưu vào Ôn tập"', async () => {
    const user = userEvent.setup();
    const { container } = renderWithToast(<FlipCard {...baseProps} saved />);
    await user.click(screen.getByTestId('flipcard'));

    const back = container.querySelector<HTMLElement>('.flipcard__face--back')!;
    const heart = within(back).getByRole('button', { name: 'Đã lưu vào Ôn tập' });
    expect(heart).toHaveClass('is-saved');
    expect(heart).toHaveAttribute('aria-pressed', 'true');
    expect(heart).toHaveAttribute('title', 'Đã lưu vào Ôn tập');

    // Nút con không tab được khi mặt đang ẩn (aria-hidden + tabIndex -1)
    expect(within(back).getByRole('button', { name: 'Ghi chú' })).toHaveAttribute('tabindex', '0');
  });

  it('showActions=false (demo public, ticket 10) → mặt sau không có 💗/📝', async () => {
    const user = userEvent.setup();
    renderWithToast(<FlipCard {...baseProps} showActions={false} />);
    const card = screen.getByTestId('flipcard');
    await user.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'Lưu vào Ôn tập' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ghi chú' })).not.toBeInTheDocument();
  });
});

describe('Ticket 09 — FlipCardRail (hàng flipcard §6.8 · US18–19)', () => {
  it('1 card → không hiện nút ◀▶', () => {
    renderWithToast(
      <FlipCardRail label="Tên gọi & biến thể">
        <li className="flipcard-rail__item">
          <FlipCard {...baseProps} />
        </li>
      </FlipCardRail>,
    );
    expect(screen.queryByRole('button', { name: /Thẻ trước/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Thẻ kế tiếp/ })).not.toBeInTheDocument();
  });

  it('nhiều card (swipe) → có nút ◀▶; track là <ul> giữ semantic list (US57)', () => {
    const { container } = renderWithToast(
      <FlipCardRail label="Tên gọi & biến thể">
        {[0, 1].map((i) => (
          <li className="flipcard-rail__item" key={i}>
            <FlipCard {...baseProps} title={i === 1 ? 'Phở bò' : 'Phở'} />
          </li>
        ))}
      </FlipCardRail>,
    );
    expect(screen.getByRole('button', { name: /Thẻ trước/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Thẻ kế tiếp/ })).toBeInTheDocument();
    expect(container.querySelectorAll('.flipcard-rail__track li')).toHaveLength(2);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
