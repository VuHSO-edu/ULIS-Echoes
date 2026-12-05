/**
 * Ticket 15 — AudioButton tests (phát âm mẫu tiếng Việt · US17 · design §6.9).
 * Kiểm chứng checklist:
 *  1. 4 trạng thái đúng: ready · loading (spinner 200ms) · playing · error.
 *  2. Lỗi (thiếu Web Speech / onerror) → toast "Âm thanh chưa sẵn sàng", nút
 *     tự về ready sau đó (không treo).
 *  3. Phát bằng giọng tiếng Việt: speechSynthesis.speak(text, lang='vi', rate 0.95).
 *  4. Không tự chạy audio khi tải trang — chỉ phát sau click (a11y).
 *  5. Bấm lần 2 khi playing → cancel + về ready; click trùng khi loading bỏ qua.
 *
 * Dùng fireEvent (đồng bộ) + fake timers — ổn định hơn userEvent khi cần
 * advance chính xác các timer loading/error của component.
 */
import { describe, expect, it, afterEach, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { AudioButton } from './AudioButton';
import { ToastProvider } from '../../lib/toast';

/** Utterance giả — giữ handler để test kích hoạt onStart/onEnd/onError. */
interface FakeVoice {
  text: string;
  lang: string;
  rate: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
class FakeUtterance implements FakeVoice {
  text: string;
  lang = '';
  rate = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

/** Cài Web Speech API giả (speechSynthesis + speechSynthesisUtterance). */
function installMockSpeech() {
  const spoken: FakeVoice[] = [];
  const speechSynthesis = {
    speak: (u: FakeUtterance) => spoken.push(u),
    cancel: vi.fn(),
  };
  vi.stubGlobal('speechSynthesis', speechSynthesis);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  return { spoken, speechSynthesis };
}

function renderButton(props: { label?: string; lang?: string } = {}) {
  return render(
    <ToastProvider>
      <AudioButton label={props.label ?? 'Phở'} lang={props.lang} />
    </ToastProvider>,
  );
}

describe('Ticket 15 — AudioButton (phát âm mẫu · US17 · §6.9)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('ready: icon loa + aria-label đầy đủ, KHÔNG tự phát khi mount (a11y)', () => {
    renderButton();
    const btn = screen.getByRole('button', { name: 'Nghe phát âm: Phở' });
    expect(btn).toHaveAttribute('data-state', 'ready');
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(btn).not.toHaveAttribute('aria-busy', 'true');
    expect(btn.querySelector('svg')).not.toBeNull(); // icon loa, không spinner
  });

  it('không hỗ trợ speechSynthesis → click: trạng thái error + toast "Âm thanh chưa sẵn sàng" rồi tự về ready (không treo)', () => {
    vi.useFakeTimers();

    renderButton();
    const btn = screen.getByRole('button', { name: 'Nghe phát âm: Phở' });
    act(() => fireEvent.click(btn));

    // error → toast lỗi
    expect(screen.getByRole('alert')).toHaveTextContent('Âm thanh chưa sẵn sàng');
    expect(btn).toHaveAttribute('data-state', 'error');

    // Nút tự về ready sau 1.2s — có thể bấm lại (không treo)
    act(() => vi.advanceTimersByTime(1200));
    expect(btn).toHaveAttribute('data-state', 'ready');
  });

  it('hỗ trợ speechSynthesis: click → loading (spinner) → playing (pause) → onend về ready; phát giọng vi', () => {
    vi.useFakeTimers();
    const { spoken } = installMockSpeech();

    renderButton();
    const btn = screen.getByRole('button', { name: 'Nghe phát âm: Phở' });
    act(() => fireEvent.click(btn));

    // loading — spinner, chưa speak (chờ 200ms)
    expect(btn).toHaveAttribute('data-state', 'loading');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn.querySelector('.audio-btn__spinner')).not.toBeNull();
    expect(spoken).toHaveLength(0);

    // Sau 200ms → speak bằng tiếng Việt
    act(() => vi.advanceTimersByTime(200));
    expect(spoken).toHaveLength(1);
    expect(spoken[0].text).toBe('Phở');
    expect(spoken[0].lang).toBe('vi');
    expect(spoken[0].rate).toBe(0.95);

    // onStart → playing: icon pause + aria-pressed + label dừng
    act(() => spoken[0].onstart?.());
    expect(btn).toHaveAttribute('data-state', 'playing');
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Dừng phát âm: Phở' })).toBeInTheDocument();

    // onEnd → ready
    act(() => spoken[0].onend?.());
    expect(btn).toHaveAttribute('data-state', 'ready');
  });

  it('bấm lần 2 khi playing → cancel + về ready', () => {
    vi.useFakeTimers();
    const { spoken, speechSynthesis } = installMockSpeech();

    renderButton();
    const btn = screen.getByRole('button', { name: 'Nghe phát âm: Phở' });
    act(() => fireEvent.click(btn));
    act(() => vi.advanceTimersByTime(200));
    act(() => spoken[0].onstart?.());

    expect(btn).toHaveAttribute('data-state', 'playing');
    act(() => fireEvent.click(btn));
    expect(speechSynthesis.cancel).toHaveBeenCalled();
    expect(btn).toHaveAttribute('data-state', 'ready');
  });

  it('click trùng khi loading → bỏ qua, chỉ speak 1 lần', () => {
    vi.useFakeTimers();
    const { spoken } = installMockSpeech();

    renderButton();
    const btn = screen.getByRole('button', { name: 'Nghe phát âm: Phở' });
    act(() => fireEvent.click(btn));
    act(() => fireEvent.click(btn)); // vẫn loading — bỏ qua
    act(() => vi.advanceTimersByTime(200));
    expect(spoken).toHaveLength(1);
  });

  it('onerror khi phát → trạng thái error + toast rồi về ready', () => {
    vi.useFakeTimers();
    const { spoken } = installMockSpeech();

    renderButton();
    const btn = screen.getByRole('button', { name: 'Nghe phát âm: Phở' });
    act(() => fireEvent.click(btn));
    act(() => vi.advanceTimersByTime(200));
    act(() => spoken[0].onerror?.());

    expect(screen.getByRole('alert')).toHaveTextContent('Âm thanh chưa sẵn sàng');
    expect(btn).toHaveAttribute('data-state', 'error');

    act(() => vi.advanceTimersByTime(1200));
    expect(btn).toHaveAttribute('data-state', 'ready');
  });
});
