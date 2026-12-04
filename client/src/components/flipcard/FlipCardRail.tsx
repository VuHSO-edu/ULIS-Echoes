import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';

interface FlipCardRailProps {
  /** Nhãn nhóm (aria-label cho nút điều hướng) — ví dụ tên bậc */
  label: string;
  /** Các thẻ — phải là <li> (track là <ul> giữ semantic list, US57) */
  children: ReactNode;
  className?: string;
}

/**
 * Hàng flipcard (§6.8 · US18–19): lướt ngang (swipe) sang card kế + nút ◀▶ nếu >1.
 * Track `<ul>` cuộn ngang scroll-snap; nút prev/next `scrollBy` 1 card và vô hiệu
 * hoá ở 2 đầu. Số card ít (2–3/bậc §8.699) → flex dàn đều, không cuộn trên desktop.
 */
export function FlipCardRail({ label, children, className }: FlipCardRailProps) {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScroll, setCanScroll] = useState({ prev: false, next: false });
  const count = Children.count(children);
  const showNav = count > 1;

  const updateNav = () => {
    const track = trackRef.current;
    if (!track) {
      setCanScroll({ prev: false, next: false });
      return;
    }
    setCanScroll({
      prev: track.scrollLeft > 0,
      next: track.scrollLeft + track.clientWidth < track.scrollWidth - 1,
    });
  };

  useEffect(() => {
    updateNav();
  }, [count]);

  const scrollByCard = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.querySelector<HTMLElement>('.flipcard-rail__item');
    const step = first ? first.offsetWidth + 16 : track.clientWidth; // + gap var(--space-md)
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className={`flipcard-rail${className ? ` ${className}` : ''}`} data-testid="flipcard-rail">
      <ul className="flipcard-rail__track" ref={trackRef} onScroll={updateNav}>
        {children}
      </ul>
      {showNav && (
        <div className="flipcard-rail__nav">
          <button
            type="button"
            className="flipcard-rail__nav-btn"
            aria-label={t('flipcard.prev', { label })}
            disabled={!canScroll.prev}
            onClick={() => scrollByCard(-1)}
          >
            <Icon name="chevron-left" size={20} />
          </button>
          <button
            type="button"
            className="flipcard-rail__nav-btn"
            aria-label={t('flipcard.next', { label })}
            disabled={!canScroll.next}
            onClick={() => scrollByCard(1)}
          >
            <Icon name="chevron-right" size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
