import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AudioButton } from '../content/AudioButton';
import { Icon } from '../icons';

export interface FlipCardProps {
  /** Tag chủ đề trên ảnh (ví dụ tên bậc / danh mục) — US19 */
  tag: string;
  /** Tên tiếng Việt — chữ lớn mặt trước (flipcard §6.8) */
  title: string;
  /** Nhãn nút loa placeholder — mặc định title */
  audioLabel?: string;
  /** Ảnh thật; null → placeholder type-at-scale (§5.3) */
  imageUrl?: string | null;
  /** Bản dịch theo ngôn ngữ đang chọn — chữ lớn mặt sau */
  translation: string;
  /** Phiên âm theo hệ chữ locale (font-ipa) — mặt sau */
  phonetic: string;
  /** Giải thích ngắn 2–3 dòng theo locale — mặt sau */
  explanation: string;
  /** Đã lưu tim → đặc accent + tooltip "Đã lưu vào Ôn tập" */
  saved?: boolean;
  /** Hook 💗 — guest mở popup login (ticket 12 nối popup) */
  onHeart?: () => void;
  /** Hook 📝 — guest mở popup login (ticket 12 nối popup) */
  onNote?: () => void;
  /** Bỏ bộ 💗/📝 gating — dùng cho demo public (ticket 10: lật không cần login) */
  showActions?: boolean;
  className?: string;
}

/**
 * Flipcard (§6.8 · US18–19) — thẻ lật 3D dùng chung:
 * - Mặt trước: ảnh (slot/placeholder) + tag chủ đề + tên tiếng Việt + loa + hint
 *   "Lật thẻ" CHỮ + icon xoay (không icon-only).
 * - Mặt sau: bản dịch + phiên âm + giải thích ngắn theo ngôn ngữ đang chọn + 💗/📝 (gating).
 * - Lật: click/tap hoặc Tab + Space/Enter (bàn phím khóa) — `rotateY(180deg)` 300ms
 *   `--ease-in-out`, preserve-3d + backface-visibility (CSS trong styles/flipcard.css).
 * - SR chỉ đọc 1 mặt mỗi lúc: card `role="button"` + `aria-pressed`, mặt kia `aria-hidden`;
 *   nút con (loa/tim/ghi chú) chặn tab khi mặt đang ẩn.
 * - prefers-reduced-motion → base.css toàn cục tắt transition (flip thành tĩnh, §12).
 */
export function FlipCard({
  tag,
  title,
  audioLabel,
  imageUrl = null,
  translation,
  phonetic,
  explanation,
  saved = false,
  onHeart,
  onNote,
  showActions = true,
  className,
}: FlipCardProps) {
  const { t } = useTranslation();
  const [flipped, setFlipped] = useState(false);

  const toggle = () => setFlipped((current) => !current);

  // Click nút con (loa/tim/ghi chú) không lật card.
  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    toggle();
  };

  // Tab tới card rồi Space/Enter lật; phím trên nút con do chính nút đó xử lý.
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggle();
    }
  };

  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  const heartLabel = saved ? t('flipcard.saved') : t('flipcard.save');

  return (
    <div
      className={`flipcard${flipped ? ' is-flipped' : ''}${className ? ` ${className}` : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      data-testid="flipcard"
      data-flipped={flipped}
    >
      <div className="flipcard__inner">
        <div className="flipcard__face flipcard__face--front" aria-hidden={flipped}>
          <div className="flipcard__media" data-slot={imageUrl ? 'image' : 'placeholder'}>
            {imageUrl ? (
              <img src={imageUrl} alt="" width={400} height={300} />
            ) : (
              <span className="flipcard__ph" aria-hidden="true">
                {title}
              </span>
            )}
            <span className="flipcard__tag">{tag}</span>
          </div>

          <div className="flipcard__front-body">
            <div className="flipcard__front-row">
              <span className="flipcard__title">{title}</span>
              <AudioButton
                label={audioLabel || title}
                className="flipcard__audio"
                tabIndex={flipped ? -1 : 0}
              />
            </div>
            <span className="flipcard__hint">
              <Icon name="rotate" size={14} />
              {t('flipcard.reverse')}
            </span>
          </div>
        </div>

        <div className="flipcard__face flipcard__face--back" aria-hidden={!flipped}>
          <p className="flipcard__translation">{translation}</p>
          <span className="flipcard__phonetic">{phonetic}</span>
          <p className="flipcard__gloss">{explanation}</p>
          {showActions && (
            <div className="flipcard__actions">
              <button
                type="button"
                className={`flipcard__action flipcard__heart${saved ? ' is-saved' : ''}`}
                aria-label={heartLabel}
                aria-pressed={saved}
                title={saved ? heartLabel : undefined}
                tabIndex={flipped ? 0 : -1}
                onClick={(e) => {
                  stop(e);
                  onHeart?.();
                }}
                data-testid="flipcard-heart"
              >
                <Icon name="heart" size={18} />
              </button>
              <button
                type="button"
                className="flipcard__action"
                aria-label={t('flipcard.note')}
                tabIndex={flipped ? 0 : -1}
                onClick={(e) => {
                  stop(e);
                  onNote?.();
                }}
                data-testid="flipcard-note"
              >
                <Icon name="note" size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
