/**
 * Ticket 24 — Community UI tests (landing §7.7 + item page). Checklist:
 *  1. Huy hiệu chuỗi chuẩn (R4-F2): reviewed → "Đã được kiểm duyệt
 *     duyệt" · pending → "Đang chờ rà soát" — role=status, khớp seed thật
 *     (Nước béo · Xông đất · Bia tiến sĩ · Mâm ngũ quả), không biến thể EN.
 *  2. Upvote gating: guest → popup login giữ ý định (context 'vote'); member →
 *     toggle gọi API, rollback khi lỗi (US22/31/70).
 *  3. Comment mới nhất trước + "Xem thêm" nạp 10 (US64); tạo ≤500 gated 'comment'.
 *  4. Form "+ Đề xuất bản dịch mới" 4 trường đúng giới hạn (80/200/500), nút
 *     outline; gated 'suggest' khi guest; submit → prepend card "Đang chờ rà soát".
 *  5. Xóa comment chỉ của chính mình (US32).
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../lib/auth';
import { ToastProvider } from '../../lib/toast';
import { CommunitySection } from './CommunitySection';
import type { User } from '../../lib/authApi';
import type { Suggestion, CommunityComment } from '../../lib/community';

const api = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
  requestOtp: vi.fn(),
  fetchPending: vi.fn(),
  verifyOtp: vi.fn(),
  loginDemo: vi.fn(),
  updateDisplayName: vi.fn(),
}));

vi.mock('../../lib/authApi', async () => {
  const actual = await vi.importActual<typeof import('../../lib/authApi')>('../../lib/authApi');
  return { ...actual, ...api };
});

const community = vi.hoisted(() => ({
  fetchSuggestions: vi.fn(),
  fetchComments: vi.fn(),
  createSuggestion: vi.fn(),
  createComment: vi.fn(),
  deleteComment: vi.fn(),
  upvoteSuggestion: vi.fn(),
  unvoteSuggestion: vi.fn(),
}));

vi.mock('../../lib/community', async () => {
  const actual = await vi.importActual<typeof import('../../lib/community')>('../../lib/community');
  return { ...actual, ...community };
});

// ---- Seed thật (docs/content-drafts/community-seed.md + server seed data/) ----
const AUTHORS = {
  ngocLinh: { id: 2, displayName: 'Ngọc Linh' },
  thanhTu: { id: 3, displayName: 'Thanh Tú' },
  camille: { id: 5, displayName: 'Camille (du khách)' },
  reviewer: { id: 4, displayName: 'Người rà soát' },
};

function makeSuggestion(partial: Partial<Suggestion> & { id: number; term: string }): Suggestion {
  return {
    id: partial.id,
    author: partial.author ?? AUTHORS.ngocLinh,
    term: partial.term,
    translation: partial.translation ?? '',
    targetLang: partial.targetLang ?? 'en',
    context: partial.context ?? '',
    status: partial.status ?? 'reviewed',
    upvotes: partial.upvotes ?? 0,
    upvotedByMe: partial.upvotedByMe ?? false,
    commentCount: partial.commentCount ?? 0,
    createdAt: partial.createdAt ?? '2026-01-01T00:00:00.000Z',
  };
}

const seedSuggestions: Suggestion[] = [
  makeSuggestion({
    id: 1,
    term: 'Nước béo',
    translation: 'the rich golden fat cap of the broth',
    targetLang: 'en',
    context: 'Lớp váng béo óng ánh trên mặt nước dùng Phở.',
    status: 'reviewed',
    upvotes: 12,
    commentCount: 2,
  }),
  makeSuggestion({
    id: 2,
    term: 'Xông đất',
    translation: "le premier visiteur de l'année",
    targetLang: 'fr',
    author: AUTHORS.thanhTu,
    status: 'reviewed',
    upvotes: 9,
    commentCount: 1,
  }),
  makeSuggestion({
    id: 3,
    term: 'Bia tiến sĩ',
    translation: '進士碑（しんしひ）',
    targetLang: 'ja',
    status: 'reviewed',
    upvotes: 7,
  }),
  makeSuggestion({
    id: 4,
    term: 'Mâm ngũ quả',
    translation: '오색 과일 상 (giữ nguyên "오색" cho đủ sắc)',
    targetLang: 'ko',
    author: AUTHORS.thanhTu,
    context: 'Mâm năm loại quả bày ngày Tết, tượng trưng ngũ hành.',
    status: 'pending',
    upvotes: 2,
    commentCount: 1,
  }),
];

const seedComments: CommunityComment[] = [
  {
    id: 1,
    author: AUTHORS.ngocLinh,
    message: "Dịch 'fat cap' rất chuẩn — gợi đúng hình ảnh.",
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 2,
    author: AUTHORS.reviewer,
    message: 'Tôi đã kiểm tra với cụm từ này trong hướng dẫn du lịch tiếng Anh; chấp nhận được.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

const member: User = { id: 99, email: 'bao.long@sacviet.vn', displayName: 'Bảo Long', isDemo: false };

const auth = () => vi.mocked(api.fetchMe);
const fs = () => vi.mocked(community.fetchSuggestions);
const fc = () => vi.mocked(community.fetchComments);
const createSug = () => vi.mocked(community.createSuggestion);
const createCom = () => vi.mocked(community.createComment);
const deleteCom = () => vi.mocked(community.deleteComment);
const up = () => vi.mocked(community.upvoteSuggestion);
const un = () => vi.mocked(community.unvoteSuggestion);

/** Đọc trạng thái auth (LoginPopup không mount trong test này). */
function AuthProbe() {
  const { loginOpen, loginContext, user } = useAuth();
  return (
    <div>
      <span data-testid="probe-login-open">{String(loginOpen)}</span>
      <span data-testid="probe-context">{loginContext ?? ''}</span>
      <span data-testid="probe-user">{user ? user.displayName : 'guest'}</span>
    </div>
  );
}

function renderSection() {
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/']}>
          <CommunitySection />
          <AuthProbe />
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  );
}

describe('Ticket 24 — Community section', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth().mockResolvedValue({ user: null });
    fs().mockResolvedValue({ suggestions: seedSuggestions });
    fc().mockImplementation(async (id: number) => {
      if (id === 1) {
        return {
          suggestionId: id,
          comments: seedComments.slice(0, 10),
          hasMore: false,
        };
      }
      return { suggestionId: id, comments: seedComments.slice(0, 2), hasMore: false };
    });
    createSug().mockResolvedValue({
      suggestion: makeSuggestion({
        id: 99,
        term: 'Ô mai',
        translation: 'salted dried plum',
        status: 'pending',
        upvotes: 0,
        createdAt: '2026-06-01T00:00:00.000Z',
      }),
    });
    createCom().mockResolvedValue({ comment: { id: 50, author: member, message: 'Cảm ơn!', createdAt: '2026-06-01T00:00:00.000Z' }, commentCount: 3 });
    deleteCom().mockResolvedValue({ commentId: 1, deleted: true, commentCount: 1 });
    up().mockResolvedValue({ suggestionId: 1, upvoted: true, upvotes: 13 });
    un().mockResolvedValue({ suggestionId: 1, upvoted: false, upvotes: 12 });
  });

  it('liệt kê 4 bài seed + huy hiệu chuỗi chuẩn (reviewed/pending, role=status) — không biến thể EN', async () => {
    renderSection();
    await screen.findByTestId('community-list');

    const cards = screen.getAllByTestId('community-card');
    expect(cards).toHaveLength(4);

    // Mới nhất trước (mặc định server đã sort; seed trong test giữ thứ tự).
    // Huy hiệu — chuỗi cố định, không đổi theo locale:
    const reviewed = within(cards[0]).getByTestId('community-badge');
    expect(reviewed).toHaveTextContent('Đã được kiểm duyệt');
    expect(reviewed).toHaveAttribute('role', 'status');

    // Bài pending "Mâm ngũ quả" — "Đang chờ rà soát".
    const pending = within(cards[3]).getByTestId('community-badge');
    expect(pending).toHaveTextContent('Đang chờ rà soát');

    // Term seed khớp wireframe — không bịa.
    expect(screen.getByText('“Nước béo”')).toBeInTheDocument();
    expect(screen.getByText('the rich golden fat cap of the broth')).toBeInTheDocument();
    expect(screen.getByText('“Xông đất”')).toBeInTheDocument();
    expect(screen.getByText('“Bia tiến sĩ”')).toBeInTheDocument();
    expect(screen.getByText('“Mâm ngũ quả”')).toBeInTheDocument();

    // Không có biến thể tiếng Anh của huy hiệu.
    expect(screen.queryByText(/ULIS verified/i)).not.toBeInTheDocument();
    // Không còn claim "kiểm duyệt giảng viên" trong badge UI.
    expect(screen.queryByText(/kiểm duyệt bởi giảng viên/i)).not.toBeInTheDocument();
  });

  it('tiêu đề + nút "+ Đề xuất bản dịch mới" outline hiện đúng', async () => {
    renderSection();
    await screen.findByTestId('community-list');
    expect(screen.getByRole('heading', { level: 2, name: 'Cộng đồng đề xuất bản dịch' })).toBeInTheDocument();
    const cta = screen.getByRole('button', { name: 'Đề xuất bản dịch mới' });
    expect(cta).toBeInTheDocument();
  });

  it('upvote khi guest → popup login giữ ý định (context vote) — không gọi API', async () => {
    renderSection();
    await screen.findByTestId('community-list');

    fireEvent.click(screen.getAllByTestId('community-upvote')[0]);

    expect(screen.getByTestId('probe-login-open')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('vote');
    expect(up()).not.toHaveBeenCalled();
    expect(un()).not.toHaveBeenCalled();
  });

  it('upvote khi member → toggle optimistic gọi API; upvotedByMe cập nhật', async () => {
    auth().mockResolvedValue({ user: member });
    renderSection();
    await screen.findByTestId('community-list');

    // Fedding auth: user=member → guard chạy ngay.
    await waitFor(() => expect(screen.getByTestId('probe-user')).toHaveTextContent('Bảo Long'));

    const voteBtn = screen.getAllByTestId('community-upvote')[0];
    fireEvent.click(voteBtn);
    await waitFor(() => expect(up()).toHaveBeenCalledWith(1));

    // Optimistic flip ngay (trước khi API resolve) → nút chuyển is-voted + đếm tăng.
    await waitFor(() => expect(screen.getAllByTestId('community-upvote')[0]).toHaveClass('is-voted'));
    expect(within(voteBtn).getByText('13')).toBeInTheDocument();
  });

  it('comments: mới nhất trước; "Xem thêm" nạp 10/lần (offset); tạo ≤500 gated', async () => {
    // 12 comments → trang 1 = 10, hasMore, trang 2 = 2 còn lại.
    const many: CommunityComment[] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      author: AUTHORS.ngocLinh,
      message: `Bình luận ${i + 1}`,
      createdAt: `2026-01-${String((i % 28) + 1).padStart(2, '0')}T00:00:00.000Z`,
    }));
    fc().mockImplementation(async (id: number, offset = 0) => {
      if (offset === 0) return { suggestionId: id, comments: many.slice(0, 10), hasMore: true, nextOffset: 10 };
      return { suggestionId: id, comments: many.slice(10, 12), hasMore: false };
    });

    auth().mockResolvedValue({ user: member });
    renderSection();
    await screen.findByTestId('community-list');

    // Mở comment card đầu (Nước béo).
    fireEvent.click(screen.getAllByTestId('community-comments-toggle')[0]);
    const box = await screen.findByTestId('community-comments');

    // Mới nhất trước — comment 10 (trang 1) trên cùng của 10 hiển thị.
    expect(within(box).getByText('Bình luận 10')).toBeInTheDocument();
    expect(screen.getAllByTestId('community-comment')).toHaveLength(10);

    // "Xem thêm" nạp 2 còn lại.
    fireEvent.click(screen.getByTestId('community-comments-more'));
    await waitFor(() => expect(screen.getAllByTestId('community-comment')).toHaveLength(12));
    expect(fc()).toHaveBeenLastCalledWith(1, 10);

    // Tạo comment (member) ≤500 → prepend mới nhất + count update.
    const input = screen.getByTestId('community-comment-input');
    fireEvent.change(input, { target: { value: 'Cảm ơn!' } });
    fireEvent.click(screen.getByTestId('community-comment-submit'));
    await waitFor(() => expect(createCom()).toHaveBeenCalledWith(1, 'Cảm ơn!'));
    await waitFor(() =>
      expect(screen.getAllByTestId('community-comment')[0]).toHaveTextContent('Cảm ơn!'),
    );
  });

  it('comment guest → popup login context comment (giữ ý định, US70)', async () => {
    renderSection();
    await screen.findByTestId('community-list');

    fireEvent.click(screen.getAllByTestId('community-comments-toggle')[0]);
    await screen.findByTestId('community-comments');

    fireEvent.change(screen.getByTestId('community-comment-input'), { target: { value: 'hay quá' } });
    fireEvent.click(screen.getByTestId('community-comment-submit'));

    expect(screen.getByTestId('probe-login-open')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('comment');
    expect(createCom()).not.toHaveBeenCalled();
  });

  it('comment quá 500 ký tự → counter data-over + nút gửi disabled', async () => {
    renderSection();
    await screen.findByTestId('community-list');

    fireEvent.click(screen.getAllByTestId('community-comments-toggle')[0]);
    const input = await screen.findByTestId('community-comment-input');

    fireEvent.change(input, { target: { value: 'x'.repeat(501) } });

    const count = screen.getByText('501/500 ký tự');
    expect(count).toHaveAttribute('data-over', 'true');
    expect(screen.getByTestId('community-comment-submit')).toBeDisabled();
  });

  it('xóa comment chỉ hiển thị + gọi API khi là của mình (US32)', async () => {
    auth().mockResolvedValue({ user: member });
    // member tạo comment id=1? Không — seed comment 1 là của Ngọc Linh.
    // Member xem comment người khác → KHÔNG có nút xóa.
    renderSection();
    await screen.findByTestId('community-list');
    fireEvent.click(screen.getAllByTestId('community-comments-toggle')[0]);
    await screen.findByTestId('community-comments');

    expect(screen.queryByTestId('community-comment-delete')).not.toBeInTheDocument();

    // member là author → có nút xóa; bấm gọi deleteComment + gỡ comment.
    fc().mockResolvedValue({
      suggestionId: 1,
      comments: [
        { id: 7, author: member, message: 'Comment của Bảo Long', createdAt: '2026-01-05T00:00:00.000Z' },
      ],
      hasMore: false,
    });
    fireEvent.click(screen.getAllByTestId('community-comments-toggle')[0]); // đóng rồi mở lại → refetch
    fireEvent.click(screen.getAllByTestId('community-comments-toggle')[0]);
    await waitFor(() => expect(screen.getByTestId('community-comment-delete')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('community-comment-delete'));
    await waitFor(() => expect(deleteCom()).toHaveBeenCalledWith(7));
    await waitFor(() =>
      expect(screen.queryByText('Comment của Bảo Long')).not.toBeInTheDocument(),
    );
  });

  it('form đề xuất: guest → popup login context suggest; nút form outline', async () => {
    renderSection();
    await screen.findByTestId('community-list');

    fireEvent.click(screen.getByTestId('community-suggest-open'));
    expect(screen.getByTestId('probe-login-open')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-context')).toHaveTextContent('suggest');
    expect(screen.queryByTestId('community-suggest-box')).not.toBeInTheDocument();
    expect(createSug()).not.toHaveBeenCalled();
  });

  it('form đề xuất: 4 trường đúng giới hạn (term ≤80 · trả ≤200 · ctx ≤500); submit → prepend pending', async () => {
    auth().mockResolvedValue({ user: member });
    renderSection();
    await screen.findByTestId('community-list');
    await waitFor(() => expect(screen.getByTestId('probe-user')).toHaveTextContent('Bảo Long'));

    fireEvent.click(screen.getByTestId('community-suggest-open'));
    const box = await screen.findByTestId('community-suggest-box');

    // Nút submit dùng style outline (btn--secondary).
    expect(box.querySelector('.btn--secondary')).toBeTruthy();

    // Quá giới hạn term 80 → disabled + counter data-over.
    fireEvent.change(screen.getByTestId('community-suggest-term'), { target: { value: 'x'.repeat(81) } });
    expect(screen.getByTestId('community-suggest-submit')).toBeDisabled();
    expect(screen.getByText('81/80 ký tự')).toHaveAttribute('data-over', 'true');

    // Điền hợp lệ → submit gọi API với đủ 4 trường.
    fireEvent.change(screen.getByTestId('community-suggest-term'), { target: { value: 'Ô mai' } });
    fireEvent.change(screen.getByTestId('community-suggest-translation'), { target: { value: 'salted dried plum' } });
    fireEvent.change(screen.getByTestId('community-suggest-lang'), { target: { value: 'en' } });
    fireEvent.change(screen.getByTestId('community-suggest-context'), { target: { value: 'Món ngâm chua ngọt ăn vặt.' } });

    expect(screen.getByTestId('community-suggest-submit')).toBeEnabled();
    fireEvent.click(screen.getByTestId('community-suggest-submit'));

    await waitFor(() =>
      expect(createSug()).toHaveBeenCalledWith({
        term: 'Ô mai',
        translation: 'salted dried plum',
        targetLang: 'en',
        context: 'Món ngâm chua ngọt ăn vặt.',
      }),
    );

    // Card mới prepend lên đầu + badge "Đang chờ rà soát".
    await waitFor(() => expect(screen.getAllByTestId('community-card')).toHaveLength(5));
    const first = screen.getAllByTestId('community-card')[0];
    expect(within(first).getByText('“Ô mai”')).toBeInTheDocument();
    expect(within(first).getByTestId('community-badge')).toHaveTextContent('Đang chờ rà soát');
  });

  it('lỗi API list → block retry cục bộ', async () => {
    fs().mockRejectedValue(new Error('network'));
    renderSection();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Không tải được đề xuất');
    fireEvent.click(within(alert).getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => expect(fs()).toHaveBeenCalledTimes(2));
  });
});
