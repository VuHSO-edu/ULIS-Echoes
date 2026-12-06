/**
 * Ticket 26 — Value Props + Ratings + Testimonial + FAQ (design §7.6/§7.8,
 * US30/43/44/49–52 · F1/F4/F9/F11 · 46a):
 *  1. Value Props: Bento 4 card (lead to hơn trước), H3 đúng nội dung 4 lý do +
 *     con số khóa 60–80%/82%/78% — số chỉ có ở đây, không lặp hero (F11).
 *  2. Ratings: band giấy ấm (class ratings__band, không fill đỏ), figure
 *     "4.9/5.0" + 5 sao SVG + 3 thẻ 4.8/4.9/4.9 + chú thích minh họa.
 *  3. Testimonial: 3 quote verbatim từ content-drafts, avatar = initial chữ
 *     (không stock-face), chú thích NHÁP hiển thị rõ (46a).
 *  4. FAQ: accordion 6 câu — 1 mở một lúc, aria-expanded/aria-hidden đúng,
 *     bấm lại đóng, chevron xoay (class is-open), chú thích nháp.
 */
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { ValuePropsSection } from './ValuePropsSection';
import { RatingsSection } from './RatingsSection';
import { TestimonialSection } from './TestimonialSection';
import { FaqSection } from './FaqSection';

describe('Ticket 26 — Value Props (§7.6)', () => {
  it('4 card bento, lead trước (class lead + span 8), đủ tiêu đề H3', () => {
    render(<ValuePropsSection />);
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(4);

    const h3 = screen.getAllByRole('heading', { level: 3 });
    expect(h3.map((h) => h.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      'Tiết kiệm 60–80% thời gian tra cứu',
      'Truyền tải đúng cái hồn văn hóa',
      'Tự tin dẫn tour & giao lưu quốc tế',
      'An tâm về độ chuẩn học thuật',
    ]);

    expect(cards[0].className).toContain('value__card--lead');
    expect(cards[0].className).toContain('value__card--span8');
  });

  it('con số khóa 60–80% · 82% · 78% chỉ xuất hiện ở Value Props', () => {
    render(<ValuePropsSection />);
    const section = screen.getByTestId('value-props');
    expect(within(section).getByText('60–80%')).toBeInTheDocument();
    expect(within(section).getByText('82%')).toBeInTheDocument();
    expect(within(section).getByText('78%')).toBeInTheDocument();
  });

  it('card2 có cặp dòng 82%/78% + body giải thích', () => {
    render(<ValuePropsSection />);
    expect(screen.getByText('82%')).toHaveClass('value__num');
    expect(screen.getByText('khó dịch đúng tên món')).toBeInTheDocument();
    expect(screen.getByText('78%')).toHaveClass('value__num');
    expect(screen.getByText('khó giới thiệu di tích')).toBeInTheDocument();
  });
});

describe('Ticket 26 — Ratings (§7.8a)', () => {
  it('band giấy ấm + figure 4.9/5.0 với aria-label + 5 sao gold', () => {
    render(<RatingsSection />);
    const band = screen.getByTestId('ratings').querySelector('.ratings__band');
    expect(band).toBeTruthy();

    const score = document.querySelector('.ratings__score');
    expect(score).toHaveTextContent('4.9/5.0');
    expect(score).toHaveAttribute('aria-label', 'Mức hài lòng tổng thể: 4.9/5.0');
    expect(screen.getByText('5.0', { selector: '.ratings__den' })).toBeInTheDocument();

    const stars = screen.getByRole('img', { name: '5 sao trên 5' });
    expect(stars.querySelectorAll('svg')).toHaveLength(5);
    expect(screen.getByText('Mức hài lòng tổng thể', { selector: '.ratings__caption' })).toBeInTheDocument();
  });

  it('3 thẻ số 4.8 / 4.9 / 4.9 đúng nhãn + chú thích minh họa', () => {
    render(<RatingsSection />);
    expect(screen.getByText('4.8', { selector: '.ratings__sub-value' })).toBeInTheDocument();
    expect(screen.getAllByText('4.9', { selector: '.ratings__sub-value' })).toHaveLength(2);
    expect(screen.getByText('Giao diện dễ dùng')).toBeInTheDocument();
    expect(screen.getByText('Nội dung hữu ích')).toBeInTheDocument();
    expect(screen.getByText('Hỗ trợ đa ngôn ngữ')).toBeInTheDocument();
    expect(screen.getByText('Điểm minh họa từ bản đánh giá nháp — chờ dữ liệu thật.')).toBeInTheDocument();
  });
});

describe('Ticket 26 — Testimonial (§7.8b)', () => {
  it('3 quote verbatim từ content-drafts + avatar initial chữ', () => {
    render(<TestimonialSection />);
    const quotes = screen.getAllByRole('blockquote');
    expect(quotes).toHaveLength(3);

    // Quote đầu tiên — nguyên văn từ docs/content-drafts/testimonials.md.
    expect(within(quotes[0]).getByText(/Trước đây tôi dịch tên món ăn toàn tra Google Dịch/)).toBeInTheDocument();

    const avatars = screen.getAllByText(/./, { selector: '.testimonial__avatar' });
    expect(avatars.map((a) => a.textContent)).toEqual(['M', 'T', 'Y']);
    expect(screen.getByText('Sinh viên Ngôn ngữ Anh, ULIS')).toBeInTheDocument();
  });

  it('chú thích NHÁP hiển thị rõ (46a) — không phô "lời người thật"', () => {
    render(<TestimonialSection />);
    expect(
      screen.getByText(/Nội dung minh họa \(bản nháp\)/),
    ).toBeInTheDocument();
  });
});

describe('Ticket 26 — FAQ (§7.8c)', () => {
  it('6 câu hỏi, câu 1 mở sẵn — chỉ 1 mở một lúc, bấm lại đóng', () => {
    render(<FaqSection />);
    const toggles = screen.getAllByRole('button');
    expect(toggles).toHaveLength(6);

    // Câu 1 mở sẵn (default), 5 câu còn lại đóng.
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'true');
    toggles.slice(1).forEach((b) => expect(b).toHaveAttribute('aria-expanded', 'false'));
    expect(screen.getByText('Bản dịch trên Sắc Việt có chuẩn không?')).toBeInTheDocument();

    // Bấm câu 2 → câu 2 mở, câu 1 đóng (aria-hidden + is-open).
    fireEvent.click(toggles[1]);
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'true');
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'false');
    const panel2 = toggles[1].getAttribute('aria-controls')!;
    expect(document.getElementById(panel2)).toHaveAttribute('aria-hidden', 'false');
    expect(document.getElementById(panel2)!.closest('.faq__item')!.className).toContain('is-open');

    // Bấm lại câu 2 → đóng (0 mở).
    fireEvent.click(toggles[1]);
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(panel2)).toHaveAttribute('aria-hidden', 'true');
  });

  it('chevron xoay khi mở (is-open) + aria-label đổi Mở/Đóng', () => {
    render(<FaqSection />);
    const item1 = document.querySelector('.faq__item.is-open');
    expect(item1).not.toBeNull();
    const btn1 = within(item1 as HTMLElement).getByRole('button');
    expect(btn1).toHaveAccessibleName('Đóng câu hỏi 1');

    fireEvent.click(screen.getAllByRole('button')[2]);
    const btn3 = screen.getAllByRole('button')[2];
    expect(btn3).toHaveAccessibleName('Đóng câu hỏi 3');
    expect(btn3.closest('.faq__item')?.className).toContain('is-open');
  });

  it('chú thích nháp FAQ hiển thị', () => {
    render(<FaqSection />);
    expect(screen.getByText('Bản nháp — chờ review.')).toBeInTheDocument();
  });
});
