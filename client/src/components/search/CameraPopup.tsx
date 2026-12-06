import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { Icon } from '../icons';
import { CAMERA_SAMPLES, type CameraSample } from '../../lib/cameraSamples';

/**
 * Popup tìm bằng ảnh (ticket 22 · §6.3/§6.15 · US4–6): icon máy ảnh trong
 * SearchBar mở popup chọn ảnh mẫu nhận diện. 3 mẫu = 3 mục seed THẬT (Phở/Tết/
 * Văn Miếu) — `image_url` đều null nên hiển thị placeholder cục bộ với tên thật
 * (§5/line 875), KHÔNG bịa ảnh mới. Chọn ảnh khớp → `/item/:slug` (US5). Demo
 * "ảnh không có trong dữ liệu" (US6) — nút demo rõ nhãn, không phải ảnh thật —
 * → «Chưa có kết quả» + gợi ý tìm chữ.
 *
 * Modal theo mẫu LoginPopup (§6.15): overlay click ngoài · Esc · ✕ · focus trap
 * · `role="dialog" aria-modal="true"` · body scroll lock · focus phần tử đầu.
 */
export interface CameraPopupProps {
  /** Mở popup (Header giữ state, pass xuống) */
  open: boolean;
  /** Đóng popup */
  onClose: () => void;
  /** Đóng thêm bề mặt chứa (menu overlay mobile) sau khi điều hướng */
  onNavigate?: () => void;
}

export function CameraPopup({ open, onClose, onNavigate }: CameraPopupProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const locale = ((i18n.resolvedLanguage || 'vi') as 'vi' | 'en' | 'zh' | 'ko' | 'ja' | 'fr');

  const dialogRef = useRef<HTMLDivElement>(null);
  const [noMatch, setNoMatch] = useState(false);

  // Mở popup: chặn cuộn body + focus phần tử đầu tiên (tile đầu — data-autofocus).
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Reset trạng thái demo mỗi lần mở lại (không để lại "Chưa có kết quả" cũ).
  useEffect(() => {
    if (open) setNoMatch(false);
  }, [open]);

  const close = () => {
    setNoMatch(false);
    onClose();
  };

  const openItem = (sample: CameraSample) => {
    navigate(`/item/${sample.slug}`);
    onClose();
    onNavigate?.();
  };

  const goTextSearch = (kw: string) => {
    navigate(`/search?q=${encodeURIComponent(kw)}`);
    onClose();
    onNavigate?.();
  };

  if (!open) return null;

  return createPortal(
    <div
      className="camera-overlay"
      data-testid="camera-popup"
      onMouseDown={(e) => {
        // Click ngoài panel → đóng (chỉ khi click chính overlay, không phải con)
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="camera-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="camera-dialog-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            close();
            return;
          }
          if (e.key !== 'Tab') return;
          const list = Array.from(
            dialogRef.current?.querySelectorAll<HTMLElement>(
              'button:not([disabled]), input:not([disabled]), a[href]',
            ) ?? [],
          ).filter((el) => !el.hasAttribute('aria-hidden'));
          if (!list.length) return;
          const first = list[0];
          const last = list[list.length - 1];
          const active = document.activeElement as HTMLElement | null;
          if (e.shiftKey) {
            if (active === first || !dialogRef.current?.contains(active)) {
              e.preventDefault();
              last.focus();
            }
          } else if (active === last) {
            e.preventDefault();
            first.focus();
          }
        }}
      >
        <button
          type="button"
          className="camera-dialog__close"
          aria-label={t('search.cameraClose')}
          data-testid="camera-close"
          onClick={close}
        >
          <Icon name="close" size={18} />
        </button>

        <h2 id="camera-dialog-title" className="camera-dialog__title">
          {t('search.cameraTitle')}
        </h2>
        {!noMatch && <p className="camera-dialog__hint">{t('search.cameraHint')}</p>}

        {noMatch ? (
          <div className="camera-noresult" data-testid="camera-noresult">
            <p className="camera-noresult__title" role="status">
              {t('search.cameraNoResult')}
            </p>
            <p className="camera-noresult__hint">{t('search.cameraTextSuggest')}</p>
            <ul className="camera-noresult__keywords">
              {CAMERA_SAMPLES.map((s) => (
                <li key={s.slug}>
                  <button
                    type="button"
                    className="camera-noresult__kw"
                    data-testid={`camera-noresult-kw-${s.slug}`}
                    onClick={() => goTextSearch(s.name.vi)}
                  >
                    {s.name.vi}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn btn--secondary camera-noresult__back"
              data-testid="camera-noresult-back"
              onClick={() => setNoMatch(false)}
            >
              {t('search.cameraBack')}
            </button>
          </div>
        ) : (
          <>
            <div className="camera-grid" data-testid="camera-grid">
              {CAMERA_SAMPLES.map((sample, i) => (
                <button
                  key={sample.slug}
                  type="button"
                  className="camera-tile"
                  data-testid={`camera-tile-${sample.slug}`}
                  data-autofocus={i === 0}
                  aria-label={t('content.openItem', { name: sample.name[locale] })}
                  onClick={() => openItem(sample)}
                >
                  <span className="camera-tile__ph" aria-hidden="true">
                    <img className="camera-tile__img" src={sample.imageUrl} alt="" />
                  </span>
                  <span className="camera-tile__name">{sample.name[locale]}</span>
                  {sample.phonetic[locale] && (
                    <span className="camera-tile__phonetic">{sample.phonetic[locale]}</span>
                  )}
                  <span className="camera-tile__tag">
                    {sample.subgroupLabel[locale]} · {sample.categoryLabel[locale]}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="camera-demo"
              data-testid="camera-demo-nomatch"
              onClick={() => setNoMatch(true)}
            >
              {t('search.cameraDemo')}
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
