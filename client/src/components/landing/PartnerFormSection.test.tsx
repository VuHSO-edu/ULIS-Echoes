/**
 * Ticket 27 — CTA "Đồng hành cùng dự án" tests (§6.17/§7.9 · US35/36 · F5-nút).
 * Checklist:
 *  1. Section id="partner" + tiêu đề; 4 trường (họ tên · email · vai trò · lời
 *     nhắn); dropdown đúng 5 vai trò spec; nút "Gửi" OUTLINE (btn--secondary —
 *     filled-primary của trang thuộc hero).
 *  2. Validation inline lỗi ĐẦU field (US35): trống name → lỗi name; trống/sai
 *     email → lỗi email theo thứ tự — không gọi API cũng không hiện lỗi dồn dập.
 *  3. Lời nhắn ≤500 + counter data-over; nút disabled khi quá.
 *  4. Submit hợp lệ → gọi POST /partners (trim) → toast xác nhận + reset + focus
 *     tiêu đề (US36, a11y). Lỗi API → toast lỗi, giữ nội dung, bấm lại được.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider } from '../../lib/toast';
import { PartnerFormSection } from './PartnerFormSection';

const partners = vi.hoisted(() => ({
  submitPartner: vi.fn(),
}));

vi.mock('../../lib/partners', async () => {
  const actual = await vi.importActual<typeof import('../../lib/partners')>('../../lib/partners');
  return { ...actual, ...partners };
});

const submit = () => vi.mocked(partners.submitPartner);

function renderSection() {
  return render(
    <ToastProvider>
      <PartnerFormSection />
    </ToastProvider>,
  );
}

const heading = () => screen.getByRole('heading', { level: 2, name: 'Đồng hành cùng dự án' });

describe('Ticket 27 — CTA "Đồng hành cùng dự án"', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    submit().mockResolvedValue({
      partner: {
        id: 1,
        fullName: 'Minh Anh',
        email: 'minh.anh@email.com',
        role: 'dong-gop-noi-dung',
        message: 'Góp nội dung ẩm thực miền Trung.',
        createdAt: '2026-06-01T00:00:00.000Z',
      },
    });
  });

  it('render: id=partner + tiêu đề + 4 trường, dropdown 5 vai trò đúng spec + nút outline', () => {
    renderSection();
    const section = screen.getByTestId('partner');
    expect(section).toHaveAttribute('id', 'partner');
    expect(heading()).toBeInTheDocument();
    expect(screen.getByText('Một hành động: đăng ký tham gia phát triển nội dung.')).toBeInTheDocument();

    // 4 trường: họ tên · email · vai trò · lời nhắn.
    expect(screen.getByLabelText(/Họ và tên/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email liên hệ/)).toBeInTheDocument();
    expect(screen.getByLabelText('Vai trò tham gia')).toBeInTheDocument();
    expect(screen.getByLabelText(/Lời nhắn \/ Đề xuất/)).toBeInTheDocument();

    // 5 vai trò — đúng thứ tự spec (US35).
    const options = screen.getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual([
      'Người dùng thử',
      'Đóng góp nội dung',
      'Kiểm tra bản dịch',
      'Hướng dẫn viên du lịch',
      'Khác',
    ]);

    // 3 fact bên cạnh (head+facts 5 cột).
    expect(screen.getByText('Miễn phí truy cập')).toBeInTheDocument();
    expect(screen.getByText('Nội dung do cộng đồng rà soát')).toBeInTheDocument();
    expect(screen.getByText('Đa ngôn ngữ, chọn tình huống thật')).toBeInTheDocument();

    // Nút "Gửi" = outline/secondary (F5-nút — primary duy nhất đã ở hero).
    const send = screen.getByTestId('partner-submit');
    expect(send).toHaveTextContent('Gửi');
    expect(send).toHaveClass('btn--secondary');
  });

  it('validation: submit trống → lỗi inline field ĐẦU (name), không gọi API', () => {
    renderSection();
    fireEvent.click(screen.getByTestId('partner-submit'));

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Vui lòng nhập họ và tên');
    expect(screen.getByTestId('partner-name')).toHaveAttribute('aria-invalid', 'true');
    expect(submit()).not.toHaveBeenCalled();
    // Chỉ 1 lỗi inline (đầu field), không dồn lỗi cả form.
    expect(screen.getAllByRole('alert')).toHaveLength(1);
  });

  it('validation: email trống → lỗi bắt buộc; email sai định dạng → lỗi định dạng', () => {
    renderSection();
    // Điền name hợp lệ + submit với email trống → lỗi email bắt buộc.
    fireEvent.change(screen.getByTestId('partner-name'), { target: { value: 'Minh Anh' } });
    fireEvent.click(screen.getByTestId('partner-submit'));
    expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng nhập email liên hệ');
    expect(screen.getByTestId('partner-email')).toHaveAttribute('aria-invalid', 'true');
    expect(submit()).not.toHaveBeenCalled();

    // Nhập email sai định dạng (vẫn chưa rỗng) → chuyển sang lỗi "định dạng".
    fireEvent.change(screen.getByTestId('partner-email'), { target: { value: 'minh.anh@' } });
    fireEvent.click(screen.getByTestId('partner-submit'));
    expect(screen.getByRole('alert')).toHaveTextContent('Email chưa đúng định dạng');
    expect(submit()).not.toHaveBeenCalled();
  });

  it('submit hợp lệ → gọi POST /partners (giá trị trim) + toast + reset + focus tiêu đề (US36)', async () => {
    renderSection();
    fireEvent.change(screen.getByTestId('partner-name'), { target: { value: '  Minh Anh  ' } });
    fireEvent.change(screen.getByTestId('partner-email'), { target: { value: 'minh.anh@email.com' } });
    fireEvent.change(screen.getByTestId('partner-role'), { target: { value: 'dong-gop-noi-dung' } });
    fireEvent.change(screen.getByTestId('partner-message'), {
      target: { value: '  Góp nội dung ẩm thực miền Trung.  ' },
    });

    fireEvent.click(screen.getByTestId('partner-submit'));
    await waitFor(() =>
      expect(submit()).toHaveBeenCalledWith({
        fullName: 'Minh Anh',
        email: 'minh.anh@email.com',
        role: 'dong-gop-noi-dung',
        message: 'Góp nội dung ẩm thực miền Trung.',
      }),
    );

    // Toast xác nhận (role=status).
    expect(await screen.findByRole('status')).toHaveTextContent('Đã gửi đăng ký đồng hành, cảm ơn bạn!');

    // Reset form + focus tiêu đề (a11y).
    await waitFor(() => expect(screen.getByTestId('partner-name')).toHaveValue(''));
    expect(screen.getByTestId('partner-email')).toHaveValue('');
    expect(screen.getByTestId('partner-message')).toHaveValue('');
    expect(document.activeElement).toBe(heading());
  });

  it('lời nhắn > 500 → counter data-over + nút Gửi disabled', () => {
    renderSection();
    fireEvent.change(screen.getByTestId('partner-message'), { target: { value: 'x'.repeat(501) } });
    expect(screen.getByText('501/500 ký tự')).toHaveAttribute('data-over', 'true');
    expect(screen.getByTestId('partner-submit')).toBeDisabled();
  });

  it('lỗi API → toast lỗi, giữ nội dung, bấm lại được', async () => {
    submit().mockRejectedValue(new Error('network'));
    renderSection();
    fireEvent.change(screen.getByTestId('partner-name'), { target: { value: 'Minh Anh' } });
    fireEvent.change(screen.getByTestId('partner-email'), { target: { value: 'minh.anh@email.com' } });
    fireEvent.click(screen.getByTestId('partner-submit'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Không gửi được, hãy thử lại sau.');
    // Giữ nội dung + nút trở lại enabled để thử lại.
    expect(screen.getByTestId('partner-name')).toHaveValue('Minh Anh');
    await waitFor(() => expect(screen.getByTestId('partner-submit')).toBeEnabled());
  });
});
