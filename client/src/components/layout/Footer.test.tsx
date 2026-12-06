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
    expect(within(footer).getByText('Sắc Việt')).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Khám phá' })).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Dự án' })).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Liên hệ' })).toBeInTheDocument();

    // Khám phá — 3 link tới anchor mục trên landing.
    expect(screen.getByRole('link', { name: 'Ẩm thực' })).toHaveAttribute('href', '/#cuisine');
    expect(screen.getByRole('link', { name: 'Văn hóa' })).toHaveAttribute('href', '/#culture');
    expect(screen.getByRole('link', { name: 'Kiến trúc' })).toHaveAttribute('href', '/#architecture');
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

  it('Liên hệ: email/phone placeholder + 3 kênh xã hội là link placeholder (đang chờ, không giả kênh thật)', () => {
    renderFooter();
    // Email/phone hiển thị trạng thái chờ rõ ràng.
    expect(screen.getByText('Email · (chờ cập nhật)')).toBeInTheDocument();
    expect(screen.getByText('Điện thoại · (chờ cập nhật)')).toBeInTheDocument();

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
    // Không có URL thật nào lọt vào footer.
    expect(screen.queryByText(/facebook\.com|zalo\.me|instagram\.com|mailto:/i)).not.toBeInTheDocument();
  });

  it('Legal: bản quyền + credit ảnh library + chú thích nháp (76-credit)', () => {
    renderFooter();
    expect(screen.getByText('© 2026 Sắc Việt')).toBeInTheDocument();
    expect(screen.getByText('Ảnh thư viện: chờ thay ảnh thật để ghi credit')).toBeInTheDocument();
    expect(screen.getByText('Nội dung là bản nháp chờ cộng đồng rà soát')).toBeInTheDocument();
  });
});
