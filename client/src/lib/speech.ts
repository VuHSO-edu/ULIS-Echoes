/**
 * Lớp phát âm mẫu placeholder (ticket 15 · design §6.9) — "Bản phát âm mẫu
 * (thử nghiệm)" dùng Web Speech API giọng `vi` (không dùng từ "TTS" trong UI,
 * R4-F13). Nút loa tên mục + từ vựng gọi qua đây.
 *
 * ĐIỂM MỞ: khi có nguồn audio thật (file mp3 / TTS dịch vụ) chỉ cần viết lại
 * `speakLabel` + `speechSupported` ở module này — các chỗ dùng (AudioButton,
 * AudioPlayer ticket 18) không đổi. Giao diện giữ `lang='vi'` vì phát âm mẫu
 * là tiếng Việt.
 */

export interface SpeechCallbacks {
  /** Bắt đầu phát — chuyển trạng thái playing */
  onStart?: () => void;
  /** Phát xong — trở về ready */
  onEnd?: () => void;
  /** Lỗi phát (không có giọng/hỗ trợ) → toast "Âm thanh chưa sẵn sàng" */
  onError?: () => void;
}

/** Trình duyệt hiện tại có Web Speech API không? */
export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Chọn giọng đọc phù hợp nhất theo mã ngôn ngữ (ưu tiên vi-VN). */
function pickVoice(synth: SpeechSynthesis, lang: string): SpeechSynthesisVoice | null {
  if (typeof synth.getVoices !== 'function') return null;
  const voices = synth.getVoices();
  if (!voices.length) return null;
  const prefix = lang.toLowerCase().split('-')[0];
  const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (!matches.length) return null;
  return (
    matches.find((v) => v.lang.toLowerCase() === 'vi-vn' && /google|microsoft|hoaimy|namminh/i.test(v.name)) ||
    matches.find((v) => v.lang.toLowerCase() === 'vi-vn') ||
    matches[0]
  );
}

/**
 * Đọc to `text` bằng giọng `lang` (mặc định 'vi-VN' — phát âm mẫu tiếng Việt).
 * @returns false khi trình duyệt không hỗ trợ (caller xử lý trạng thái lỗi).
 */
export function speakLabel(
  text: string,
  callbacks: SpeechCallbacks = {},
  lang = 'vi-VN',
): boolean {
  if (!speechSupported()) return false;
  const synth = window.speechSynthesis;
  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(synth, lang);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || lang;
  // Tốc độ hơi chậm — dễ nghe cho người học phát âm.
  utter.rate = 0.9;
  utter.pitch = 1;
  if (callbacks.onStart) utter.onstart = callbacks.onStart;
  if (callbacks.onEnd) utter.onend = callbacks.onEnd;
  if (callbacks.onError) utter.onerror = callbacks.onError;

  synth.cancel(); // dừng lời thoại trước đó rồi phát mới
  synth.speak(utter);
  return true;
}

/** Dừng mọi lời thoại đang phát (bấm loa lần 2). */
export function cancelSpeech(): void {
  if (speechSupported()) window.speechSynthesis.cancel();
}
