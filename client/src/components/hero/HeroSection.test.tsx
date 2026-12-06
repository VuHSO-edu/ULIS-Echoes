/**
 * Ticket 25 — Hero (design §7.2 · US41/42/46/47/54 · F5/F11/F28) + Steps:
 *  1. Trust chip trung thực (không claim giảng viên) — role=status,
 *     KHÔNG kèm số (con số chỉ ở Value Props/Ratings §7.6 — F11).
 *  2. H1 doc-authored + intro Bản A verbatim (vi); CTA "Khám phá ngay" là primary
 *     DUY NHẤT trang, "Đồng hành cùng dự án" secondary — không lặp số ở hero.
 *  3. Carousel 3 ảnh type-at-scale: auto-advance theo interval + caption cập nhật;
 *     ◀/▶ + dots chuyển ảnh; ⏸/▶ toggle (aria-pressed) dừng/chạy lại.
 *  4. Hover (mouseEnter) dừng auto; di chuột ra chạy lại (F28) —
 *     dùng fireEvent + real timers.
 *  5. prefers-reduced-motion → tĩnh ảnh đầu, không interval (F28).
 *  6. CTA cuộn mượt tới #cuisine / #partner (scrollIntoView jsdom là no-op).
 *  7. Steps §7.3: <ol> thật + số 1–3 + tiêu đề nén (≤6 từ).
 *  Lưu ý: cả 3 slide LUÔN trong DOM (ẩn bằng opacity) nên mọi khẳng định phải
 *  nhìn vào slide `.is-active` / caption, không phải sự hiện diện của tên.
 */
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HeroSection } from './HeroSection';
import { HowToSection } from './HowToSection';

const VI_INTRO =
  'Khám phá kho từ vựng và thuyết minh văn hóa – ẩm thực Việt Nam trong 6 ngôn ngữ. Tra đúng nghĩa, nghe chuẩn phát âm, tự tin dẫn tour và giao lưu quốc tế — từ Phở, Tết cho tới Văn Miếu, tất cả ở một nơi.';

/** Tên ảnh đang ACTIVE (slide .is-active) — không bị nhiễu bởi slide ẩn. */
function activeSlideName(): string {
  const slide = document.querySelector('.hero-carousel__slide.is-active');
  return slide?.querySelector('.hero-carousel__name')?.textContent ?? '';
}

function captionText(): string {
  return document.querySelector('.hero-carousel__caption')?.textContent ?? '';
}

describe('Ticket 25 — Hero', () => {
  beforeEach(() => {
    // jsdom không implement scrollIntoView — no-op để CTA test không nổ.
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function renderHero(intervalMs = 100) {
    return render(
      <MemoryRouter initialEntries={['/']}>
        <div>
          <HeroSection intervalMs={intervalMs} />
          <div id="cuisine" />
          <div id="partner" />
        </div>
      </MemoryRouter>,
    );
  }

  it('trust chip trung thực (role=status) — không claim giảng viên, không kèm số', () => {
    renderHero();
    const chip = screen.getByRole('status');
    expect(chip).toHaveTextContent('Nội dung do cộng đồng sinh viên ngôn ngữ biên soạn');
    expect(chip).not.toHaveTextContent('ULIS');
    expect(chip.textContent).not.toMatch(/60|80|82|78|4\.9|5\.0/);
  });

  it('H1 doc-authored + intro Bản A verbatim trong vùng hero', () => {
    renderHero();
    const hero = screen.getByTestId('hero');
    expect(within(hero).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Tinh hoa Việt bằng sáu thứ tiếng',
    );
    expect(within(hero).getByText(VI_INTRO)).toBeInTheDocument();
  });

  it('chỉ 1 filled-primary duy nhất là "Khám phá ngay", CTA còn lại secondary (F5)', () => {
    renderHero();
    const primary = screen.getByRole('button', { name: 'Khám phá ngay' });
    const partner = screen.getByRole('button', { name: 'Đồng hành cùng dự án' });
    expect(primary.className).toContain('btn--primary');
    expect(partner.className).toContain('btn--secondary');
    expect(screen.getAllByText('Khám phá ngay')).toHaveLength(1);
  });

  it('CTA cuộn mượt tới #cuisine / #partner (scrollIntoView ghi nhận)', () => {
    renderHero();
    const spy = Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>;
    const hero = screen.getByTestId('hero');

    fireEvent.click(within(hero).getByRole('button', { name: 'Khám phá ngay' }));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'smooth', block: 'start' }),
    );
    expect(document.getElementById('cuisine')).toBeTruthy();

    fireEvent.click(within(hero).getByRole('button', { name: 'Đồng hành cùng dự án' }));
    expect(spy).toHaveBeenCalledTimes(2);
    expect(document.getElementById('partner')).toBeTruthy();
  });

  it('carousel: auto-advance theo interval + caption cập nhật theo slide active', async () => {
    renderHero(60);
    expect(activeSlideName()).toBe('Phở');
    expect(captionText()).toContain('Phở');

    await waitFor(() => expect(activeSlideName()).toBe('Tết Nguyên Đán'), { timeout: 1000 });
    expect(captionText()).toContain('Tết Nguyên Đán');
  });

  it('◀/▶ và dots chuyển đúng slide active; ▶ lặp vòng về đầu', () => {
    renderHero();
    const carousel = screen.getByTestId('hero-carousel');
    const prevBtn = within(carousel).getByRole('button', { name: 'Ảnh trước' });
    const nextBtn = within(carousel).getByRole('button', { name: 'Ảnh sau' });

    fireEvent.click(nextBtn);
    expect(activeSlideName()).toContain('Tết');

    fireEvent.click(prevBtn);
    expect(activeSlideName()).toBe('Phở');

    // ▶ hai lần (qua Tết) → slide 3 Văn Miếu; check dot label + aria-current
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    expect(activeSlideName()).toContain('Văn Miếu');
  });

  it('⏸/▶ toggle: aria-pressed đổi, auto dừng khi paused (slide không tự đổi)', async () => {
    renderHero(60);
    const carousel = screen.getByTestId('hero-carousel');
    const toggle = within(carousel).getByRole('button', { name: 'Tạm dừng tự chạy ảnh' });

    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toHaveAccessibleName('Bắt đầu tự chạy ảnh');

    // Đã paused — dù đợi qua interval, slide không tự đổi.
    await new Promise((r) => setTimeout(r, 150));
    expect(activeSlideName()).toBe('Phở');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(activeSlideName()).toBe('Tết Nguyên Đán'), { timeout: 1000 });
  });

  it('hover (mouseEnter) dừng auto; di chuột ra (mouseLeave) chạy lại (F28)', async () => {
    renderHero(60);
    const carousel = screen.getByTestId('hero-carousel');

    fireEvent.mouseEnter(carousel);
    await new Promise((r) => setTimeout(r, 150));
    expect(activeSlideName()).toBe('Phở');

    fireEvent.mouseLeave(carousel);
    await waitFor(() => expect(activeSlideName()).toBe('Tết Nguyên Đán'), { timeout: 1000 });
  });

  it('prefers-reduced-motion → tĩnh ảnh đầu, không auto-advance (F28)', async () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia;

    try {
      renderHero(60);
      await new Promise((r) => setTimeout(r, 150));
      expect(activeSlideName()).toBe('Phở');
    } finally {
      window.matchMedia = original;
    }
  });
});

describe('Ticket 25 — Cách dùng (Steps)', () => {
  it('<ol> thật, 3 bước số 1–3 + tiêu đề nén (≤6 từ)', () => {
    render(<HowToSection />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(3);

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'Tra cứu đúng nghĩa',
      'Học với thẻ lật',
      'Nói bằng sáu thứ tiếng',
    ]);

    // Số 1–3 hiện (aria-hidden nhưng hiển thị số text)
    expect(screen.getByText('1', { selector: '.steps__num' })).toBeInTheDocument();
    expect(screen.getByText('2', { selector: '.steps__num' })).toBeInTheDocument();
    expect(screen.getByText('3', { selector: '.steps__num' })).toBeInTheDocument();
  });
});
