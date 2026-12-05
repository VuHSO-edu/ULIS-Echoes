import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';
import { useToast } from '../../lib/toast';
import { cancelSpeech, speakLabel, speechSupported } from '../../lib/speech';

/**
 * AudioPlayer (§6.9 · ticket 18 · US28) — thanh phát cho kịch bản:
 * `[▶ 0:00 / 1:24]  Bản phát âm mẫu (thử nghiệm)`.
 * - Chưa có file audio thật → placeholder Web Speech API đọc BẢN TIẾNG VIỆT
 *   (`label`, mặc định `body_vi`). UI hiện "Bản phát âm mẫu (thử nghiệm)"
 *   (R4-F13 — KHÔNG dùng từ "TTS").
 * - Tổng thời lượng là ƯỚC LƯỢNG từ số từ (tốc độ nói ~2.4 từ/giây) — minh hoạ
 *   shape `0:00 / 1:24`; không ghi thời gian thật vì chưa có source (điểm mở:
 *   thay mp3/TTS dịch vụ ở lib/speech).
 * - Không tự chạy khi tải trang — chỉ phát sau click (a11y, không motion bất ngờ).
 */
const PREPARE_MS = 200;
const ERROR_RESET_MS = 1200;
const WORDS_PER_SEC = 2.4;

function countWords(text: string): number {
  return String(text).split(/\s+/).filter(Boolean).length;
}

/** `75` → `1:15` (m:ss — cùng chuẩn timeline §6.9). */
function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const rest = String(s % 60).padStart(2, '0');
  return `${m}:${rest}`;
}

export function AudioPlayer({ label }: { label: string }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [state, setState] = useState<'ready' | 'loading' | 'playing' | 'error'>('ready');
  const timers = useRef<number[]>([]);

  const total = useMemo(
    () => formatDuration(Math.max(1, countWords(label) / WORDS_PER_SEC)),
    [label],
  );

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
        'vi', // bản phát âm mẫu luôn tiếng Việt
      );
      if (!started) fail();
    }, PREPARE_MS);
    timers.current.push(id);
  };

  const name = state === 'playing' ? t('script.playerStop') : t('script.playerPlay');

  return (
    <div
      className={`script-player is-${state}`}
      role="group"
      aria-label={t('content.audioSample')}
      data-testid="script-player"
    >
      <button
        type="button"
        className="script-player__toggle"
        aria-label={name}
        aria-pressed={state === 'playing'}
        aria-busy={state === 'loading'}
        data-state={state}
        onClick={toggle}
      >
        {state === 'loading' ? (
          <span className="script-player__spinner" aria-hidden="true" />
        ) : (
          <Icon name={state === 'playing' ? 'pause' : 'play'} size={16} />
        )}
      </button>
      <span className="script-player__time" aria-hidden="true">
        0:00 / {total}
      </span>
      <span className="script-player__label">{t('content.audioSample')}</span>
    </div>
  );
}
