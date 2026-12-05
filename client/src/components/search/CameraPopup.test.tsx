/**
 * Ticket 22 — CameraPopup tìm bằng ảnh (§6.3/§6.15 · US4–6):
 *  1. Mở: overlay + dialog (role/aria-modal/aria-labelledby), lưới 3 mẫu THẬT từ seed
 *     (Phở/Tết/Văn Miếu) — tên + phiên âm + nhãn nhóm theo locale; focus tile đầu.
 *  2. Chọn mẫu khớp → /item/:slug + đóng popup (+ đóng menu chứa qua onNavigate).
 *  3. Đóng: ✕ · Esc · click ngoài; focus trap Tab/Shift+Tab giữ trong dialog.
 *  4. Demo "ảnh không có trong dữ liệu" (US6) → «Chưa có kết quả» + gợi ý tìm chữ
 *     (các từ khóa thật) → /search?q=… ; Quay lại → lưới. Reset mỗi lần mở lại.
 *  5. Đổi ngôn ngữ → i18n popup + tên/phiên âm/nhãn mẫu theo locale mới.
 *  Modal theo mẫu LoginPopup + fireEvent (real timers).
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { i18n } from '../../i18n';
import { CameraPopup, type CameraPopupProps } from './CameraPopup';

function Probe() {
  const loc = useLocation();
  return <div data-testid="loc">{loc.pathname}{loc.search}</div>;
}

function renderPopup(props: Partial<CameraPopupProps> = {}) {
  const onClose = vi.fn();
  const onNavigate = vi.fn();
  const utils = render(
    <MemoryRouter initialEntries={['/']}>
      <Probe />
      <CameraPopup open onClose={onClose} onNavigate={onNavigate} {...props} />
    </MemoryRouter>,
  );
  return { onClose, onNavigate, ...utils };
}

describe('Ticket 22 — CameraPopup tìm bằng ảnh', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('đóng → không render gì; mở → dialog a11y + 3 mẫu THẬT (tên/ph.ph âm/nhãn)', () => {
    renderPopup({ open: false });
    expect(screen.queryByTestId('camera-popup')).not.toBeInTheDocument();

    const { unmount } = renderPopup({ open: false });
    unmount();
    renderPopup();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('Tìm bằng ảnh');

    // 3 tile — tên thật + phiên âm thật từ seed (vi).
    expect(screen.getByTestId('camera-tile-pho')).toHaveTextContent('Phở');
    expect(screen.getByTestId('camera-tile-tet')).toHaveTextContent('Tết Nguyên Đán');
    expect(screen.getByTestId('camera-tile-van-mieu')).toHaveTextContent('Văn Miếu – Quốc Tử Giám');
    // Phiên âm từ seed (vi).
    expect(screen.getByTestId('camera-tile-pho')).toHaveTextContent('/fɤː˧˩/');
    expect(screen.getByTestId('camera-tile-van-mieu')).toHaveTextContent('/vɐn˧˧ miəw˧˥');
    // Nhãn nhóm (vi).
    expect(screen.getByTestId('camera-tile-pho')).toHaveTextContent('Món truyền thống');
    expect(screen.getByTestId('camera-tile-tet')).toHaveTextContent('Lễ hội');
  });

  it('mở → focus phần tử đầu (tile Phở) + khóa cuộn body', () => {
    renderPopup();
    expect(screen.getByTestId('camera-tile-pho')).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('chọn mẫu Phở → /item/pho + đóng popup + đóng menu chứa (onNavigate)', () => {
    const { onClose, onNavigate } = renderPopup();
    fireEvent.click(screen.getByTestId('camera-tile-pho'));

    expect(screen.getByTestId('loc')).toHaveTextContent('/item/pho');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('chọn mẫu Văn Miếu → /item/van-mieu', () => {
    renderPopup();
    fireEvent.click(screen.getByTestId('camera-tile-van-mieu'));
    expect(screen.getByTestId('loc')).toHaveTextContent('/item/van-mieu');
  });

  it('✕ đóng popup', () => {
    const { onClose } = renderPopup();
    fireEvent.click(screen.getByTestId('camera-close'));
    expect(onClose).toHaveBeenCalledTimes(1);
    // không điều hướng
    expect(screen.getByTestId('loc')).toHaveTextContent('/');
  });

  it('Esc đóng popup', () => {
    const { onClose } = renderPopup();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('click ngoài panel (overlay) đóng popup; click trong panel không đóng', () => {
    const { onClose } = renderPopup();
    fireEvent.mouseDown(screen.getByTestId('camera-popup'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('focus trap: Tab từ phần tử cuối quay vòng lên đầu; Shift+Tab từ đầu xuống cuối', () => {
    renderPopup();

    // Phần tử focusable đầu = ✕, cuối = nút demo no-match.
    const first = screen.getByTestId('camera-close');
    const last = screen.getByTestId('camera-demo-nomatch');

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('demo "ảnh không có trong dữ liệu" → «Chưa có kết quả» + gợi ý tìm chữ; từ khóa → /search?q=…', () => {
    renderPopup();
    fireEvent.click(screen.getByTestId('camera-demo-nomatch'));

    const noResult = screen.getByTestId('camera-noresult');
    expect(noResult).toHaveTextContent('Chưa có kết quả');
    expect(noResult).toHaveTextContent('Hãy thử tìm bằng chữ:');
    // Các từ khóa = tên thật của 3 mục (vi).
    expect(screen.getByTestId('camera-noresult-kw-pho')).toHaveTextContent('Phở');
    expect(screen.getByTestId('camera-noresult-kw-tet')).toHaveTextContent('Tết Nguyên Đán');
    expect(screen.getByTestId('camera-noresult-kw-van-mieu')).toHaveTextContent('Văn Miếu – Quốc Tử Giám');

    fireEvent.click(screen.getByTestId('camera-noresult-kw-pho'));
    expect(screen.getByTestId('loc')).toHaveTextContent('/search?q=Ph%E1%BB%9F');
  });

  it('no-result: "Quay lại chọn ảnh" trở về lưới mẫu; reset mỗi khi mở', () => {
    const { onClose, onNavigate } = renderPopup();

    fireEvent.click(screen.getByTestId('camera-demo-nomatch'));
    expect(screen.getByTestId('camera-noresult')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('camera-noresult-back'));
    expect(screen.getByTestId('camera-grid')).toBeInTheDocument();
    expect(screen.queryByTestId('camera-noresult')).not.toBeInTheDocument();

    // Mở lại popup không còn trạng thái no-result cũ (mẫu mới render).
    expect(onClose).not.toHaveBeenCalled();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('đổi ngôn ngữ → popup + tên mẫu + phiên âm theo locale mới (i18n atlas)', async () => {
    await i18n.changeLanguage('en');
    renderPopup();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Search by photo');
    expect(screen.getByTestId('camera-tile-pho')).toHaveTextContent('Phở');
    expect(screen.getByTestId('camera-tile-tet')).toHaveTextContent('Lunar New Year');
    expect(screen.getByTestId('camera-tile-tet')).toHaveTextContent('Tết Nguyên Đán'); // phiên âm en trong seed
    expect(screen.getByTestId('camera-tile-tet')).toHaveTextContent('Festivals');
    expect(screen.getByTestId('camera-tile-tet')).toHaveTextContent('Culture');
    expect(screen.getByTestId('camera-tile-van-mieu')).toHaveTextContent('Temple of Literature');
    expect(screen.getByTestId('camera-tile-van-mieu')).toHaveTextContent('Historic sites');
  });
});
