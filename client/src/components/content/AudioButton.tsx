import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { Icon } from '../icons';

interface AudioButtonProps {
  /** Nhãn âm thanh phát (tên item theo locale hiện tại) */
  label: string;
  className?: string;
  /** Kiểm soát focus (flipcard ẩn mặt loa khi đã lật — tránh tab vào aria-hidden) */
  tabIndex?: number;
}

/**
 * Nút loa placeholder (§6.9) — phát âm thử bằng Web Speech API (ngôn ngữ UI
 * đang chọn). jsdom/trình duyệt không hỗ trợ speechSynthesis → no-op an toàn.
 * Trạng thái: ready ↔ playing; khi có file TTS thật sẽ thay bằng state loading/error
 * + toast "Âm thanh chưa sẵn sàng" (components/Toasts — ticket sau).
 */
export function AudioButton({ label, className, tabIndex }: AudioButtonProps) {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const synth = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (!synth) return;
    const speech = window.speechSynthesis;
    if (playing) {
      speech.cancel();
      setPlaying(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(label);
    utter.lang = i18n.resolvedLanguage || 'vi';
    utter.onend = () => setPlaying(false);
    utter.onerror = () => setPlaying(false);
    speech.cancel();
    speech.speak(utter);
    setPlaying(true);
  };

  const name = playing ? t('content.audioStop', { name: label }) : t('content.audioPlay', { name: label });

  return (
    <button
      type="button"
      className={`audio-btn${playing ? ' is-playing' : ''}${className ? ` ${className}` : ''}`}
      aria-label={name}
      aria-pressed={playing}
      tabIndex={tabIndex}
      data-testid="audio-btn"
      onClick={toggle}
    >
      <Icon name={playing ? 'pause' : 'speaker'} size={18} />
    </button>
  );
}
