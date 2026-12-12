/**
 * Ticket 28 — Footer tests (§6.6 · US37 · 16-placeholder · 76-credit).
 * Checklist:
 *  1. Mast wordmark + 3 khối (Khám phá · Dự án · Liên hệ).
 *  2. Anchor THẬT: Đồng hành → /#partner · FAQ → /#faq (nối vào CTA/FAQ landing).
 *  3. Google Forms là link `data-slot` href="#" — placeholder, không bịa URL.
 *  4. Liên hệ: email/phone placeholder '(chờ cập nhật)' + 3 kênh xã hội là link
 *     placeholder (data-slot + href="#"), muted — không trông như kênh thật.
 *  5. Legal: © rights + credit ảnh library + chú thích nháp.
 *  (Xuất hiện đồng nhất mọi route kể cả 404 — đã phủ ở App.test/ItemPage.test.)
 */
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Footer } from './Footer';

function renderFooter() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Footer />
    </MemoryRouter>,
  );
}

describe('Ticket 28 — Footer (§6.6)', () => {
  it('mast wordmark + 3 khối link (Khám phá · Dự án · Liên hệ)', () => {
    renderFooter();
    const footer = screen.getByTestId('footer');
    expect(within(footer).getByText('ULIS Echoes')).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Khám phá' })).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Dự án' })).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Liên hệ' })).toBeInTheDocument();

    // Khám phá — 2 link tới anchor mục trên landing.
    expect(screen.getByRole('link', { name: 'Ẩm thực' })).toHaveAttribute('href', '/#cuisine');
    expect(screen.getByRole('link', { name: 'Văn hóa và Phong tục' })).toHaveAttribute('href', '/#culture');
    expect(screen.queryByRole('link', { name: 'Kiến trúc' })).not.toBeInTheDocument();
  });

  it('Dự án: "Đồng hành" → /#partner · FAQ → /#faq (anchor landing thật)', () => {
    renderFooter();
    expect(screen.getByRole('link', { name: 'Đồng hành cùng dự án' })).toHaveAttribute('href', '/#partner');
    expect(screen.getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/#faq');
  });

  it('Google Forms là placeholder link data-slot href="#" — không bịa URL (US37)', () => {
    renderFooter();
    const forms = screen.getByRole('link', { name: 'Google Forms góp ý' });
    expect(forms).toHaveAttribute('data-slot', 'google-forms-url');
    expect(forms).toHaveAttribute('href', '#');
  });

  it('Liên hệ: thông tin liên hệ thật + 3 nút mạng xã hội tượng trưng', () => {
    renderFooter();
    expect(screen.getByText('Số 2, Phạm Văn Đồng, Cầu Giấy, Hà Nội.')).toBeInTheDocument();
    expect(screen.getByText('Nghiêm Đức Anh (Leader).')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ducsanh06@gmail.com' })).toHaveAttribute('href', 'mailto:ducsanh06@gmail.com');
    expect(screen.getByRole('link', { name: '0981925506' })).toHaveAttribute('href', 'tel:0981925506');

    // 3 kênh xã hội — link placeholder (href="#") + data-slot marker.
    for (const [name, slot] of [
      ['Facebook', 'social-facebook'],
      ['Zalo', 'social-zalo'],
      ['Instagram', 'social-instagram'],
    ] as const) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', '#');
      expect(link).toHaveAttribute('data-slot', slot);
    }
  });

  it('Legal: bản quyền + credit ảnh library + chú thích nháp (76-credit)', () => {
    renderFooter();
    expect(screen.getByText('©2026 ULIS Echoes - Nhóm 07 CNTT&TT')).toBeInTheDocument();
    expect(screen.getByText('Ảnh thư viện: chờ thay ảnh thật để ghi credit')).toBeInTheDocument();
    expect(screen.getByText('Nội dung là bản nháp chờ cộng đồng rà soát')).toBeInTheDocument();
  });
});
