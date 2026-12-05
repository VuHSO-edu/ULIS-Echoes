import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';
import { useToast } from '../../lib/toast';
import { cancelSpeech, speakLabel, speechSupported } from '../../lib/speech';

/**
 * Độ loading cố định trong khung 150–300ms (design §6.9) trước khi phát thật.
 */
const PREPARE_MS = 200;
/**
 * Sau lỗi nút tự về ready (không treo — §6.9); feedback bền là toast
 * "Âm thanh chưa sẵn sàng" (4s).
 */
const ERROR_RESET_MS = 1200;

/**
 * Nút loa placeholder (§6.9 · ticket 15 · US17) — phát âm mẫu TIẾNG VIỆT bằng
 * Web Speech API (nhãn UI "Bản phát âm mẫu (thử nghiệm)" — không dùng từ "TTS",
 * R4-F13). 4 trạng thái:
 *   ready   — icon loa, bấm phát
 *   loading — spinner ngắn 200ms rồi sang playing
 *   playing — icon pause, nền accent-tint, bấm lần 2 để dừng
 *   error   — trình duyệt không hỗ trợ / phát lỗi → toast "Âm thanh chưa sẵn
 *             sàng" rồi tự về ready sau 1.2s (nút không treo).
 * Không tự chạy audio khi tải trang — chỉ phát sau click (a11y, không gây
 * motion bất ngờ). Lớp phát nằm ở lib/speech — điểm mở thay mp3/TTS dịch vụ.
 */
export function AudioButton({
  label,
  lang = 'vi',
  className,
  tabIndex,
}: {
  /** Văn bản cần đọc — nên là tiếng Việt (tên mục / từ vựng) */
  label: string;
  /** Mã ngôn ngữ phát âm mẫu — mặc định 'vi' (US17) */
  lang?: string;
  /** Kiểm soát focus (flipcard ẩn mặt loa khi đã lật — tránh tab vào aria-hidden) */
  tabIndex?: number;
  className?: string;
}) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [state, setState] = useState<'ready' | 'loading' | 'playing' | 'error'>('ready');
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const fail = () => {
    setState('error');
    notify(t('content.audioNotReady'), { tone: 'error' });
    const id = window.setTimeout(() => setState('ready'), ERROR_RESET_MS);
    timers.current.push(id);
  };

  const toggle = () => {
    if (state === 'loading') return; // đang chuẩn bị — bỏ click trùng
    if (state === 'playing') {
      cancelSpeech();
      clearTimers();
      setState('ready');
      return;
    }
    if (!speechSupported()) {
      fail();
      return;
    }
    clearTimers();
    setState('loading');
    const id = window.setTimeout(() => {
      const started = speakLabel(
        label,
        {
          onStart: () => setState('playing'),
          onEnd: () => setState('ready'),
          onError: () => fail(),
        },
        lang,
      );
      if (!started) fail();
    }, PREPARE_MS);
    timers.current.push(id);
  };

  const name =
    state === 'playing'
      ? t('content.audioStop', { name: label })
      : t('content.audioPlay', { name: label });

  return (
    <button
      type="button"
      className={`audio-btn is-${state}${className ? ` ${className}` : ''}`}
      aria-label={name}
      aria-pressed={state === 'playing'}
      aria-busy={state === 'loading'}
      tabIndex={tabIndex}
      data-testid="audio-btn"
      data-state={state}
      onClick={toggle}
    >
      {state === 'loading' ? (
        <span className="audio-btn__spinner" aria-hidden="true" />
      ) : (
        <Icon name={state === 'playing' ? 'pause' : 'speaker'} size={18} />
      )}
    </button>
  );
}
