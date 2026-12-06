import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { i18n, type Locale } from '../../i18n';
import { Icon } from '../icons';
import { SearchBar } from '../search/SearchBar';
import { CameraPopup } from '../search/CameraPopup';
import { CAMERA_SAMPLES } from '../../lib/cameraSamples';
import { scrollToSection } from '../../lib/scroll';

export interface HeroSectionProps {
  /** Khoảng thời gian tự chuyển ảnh (ms) — test truyền nhỏ để deterministic. */
  intervalMs?: number;
}

/** Auto-advance mặc định của carousel (§6.11 — 5s, F28: có ⏸ + hover/focus dừng). */
const SLIDE_INTERVAL_MS = 5000;

/**
 * Hero (ticket 25 · design §7.2 · US41/46/47/54) — Stage 6+6 cột:
 *  - Chữ: trust chip verbatim US46 (role=status) → H1 doc-authored (F2-H1, đã
 *    confirm) → intro Bản A verbatim → SearchBar lớn (counter action §6.3) →
 *    2 CTA (chỉ DUY NHẤT "Khám phá ngay" là filled-primary — F5-primary; "Đồng
 *    hành cùng dự án" outline).
 *  - Visual: carousel 3 ảnh (type-at-scale §5.3, tên + phiên âm thật từ
 *    CAMERA_SAMPLES) — auto 5s crossfade (opacity) + nút ⏸/▶ (SVG), hover/focus
 *    dừng, reduced-motion → tĩnh ảnh đầu (F28), dots + ◀▶, aria-live.
 *  - Reveal 1 lần/trang (.hero-reveal — base.css, stagger 60ms).
 */
export function HeroSection({ intervalMs = SLIDE_INTERVAL_MS }: HeroSectionProps) {
  const { t } = useTranslation();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase() as Locale;

  // Carousel
  const slides = CAMERA_SAMPLES;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [reduceMotion] = useState(
    () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  // Tự chạy chỉ khi: không paused (user) · không hover/focus (F28) · không reduced.
  const running = !paused && !interacting && !reduceMotion;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), intervalMs);
    return () => window.clearInterval(id);
  }, [running, intervalMs, slides.length]);

  const show = (next: number) => setIndex(((next % slides.length) + slides.length) % slides.length);
  const active = slides[index];

  return (
    <section className="hero" aria-labelledby="hero-title" data-testid="hero">
      <div className="container hero__grid">
        <div className="hero__text">
          <p className="hero__chip hero-reveal" role="status">
            <Icon name="check" size={16} />
            {t('landing.hero.trustChip')}
          </p>
          <h1 id="hero-title" className="hero__title hero-reveal">
            {t('landing.hero.title')}
          </h1>
          <p className="hero__intro hero-reveal">{t('landing.hero.intro')}</p>
          <div className="hero__search hero-reveal">
            <SearchBar onCameraClick={() => setCameraOpen(true)} />
          </div>
          <div className="hero__ctas hero-reveal">
            <button
              type="button"
              className="btn btn--primary hero__cta"
              onClick={() => scrollToSection('cuisine')}
            >
              {t('landing.hero.exploreCta')}
            </button>
            <button
              type="button"
              className="btn btn--secondary hero__cta"
              onClick={() => scrollToSection('partner')}
            >
              {t('landing.hero.partnerCta')}
            </button>
          </div>
        </div>

        <div
          className="hero__visual hero-reveal"
          data-testid="hero-carousel"
          onMouseEnter={() => setInteracting(true)}
          onMouseLeave={() => setInteracting(false)}
          onFocus={() => setInteracting(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
          }}
        >
          <div className="hero-carousel">
            <div className="hero-carousel__stage" aria-describedby="hero-carousel-caption">
              {slides.map((s, i) => (
                <div
                  key={s.slug}
                  className={`hero-carousel__slide${i === index ? ' is-active' : ''}`}
                  data-active={i === index}
                  data-slot={s.slug}
                  aria-hidden={i !== index}
                >
                  <img className="hero-carousel__img" src={s.imageUrl} alt="" />
                  <div className="hero-carousel__overlay">
                    <p className="hero-carousel__name">{s.name[locale]}</p>
                    <p className="hero-carousel__ipa" lang="vi">
                      {s.phonetic[locale]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p
              id="hero-carousel-caption"
              className="hero-carousel__caption"
              aria-live={running ? 'polite' : 'off'}
            >
              {t('landing.hero.slide', {
                index: index + 1,
                total: slides.length,
                name: active.name[locale],
              })}
            </p>

            <div className="hero-carousel__nav">
              <button
                type="button"
                className="hero-carousel__btn"
                aria-label={t('landing.hero.prev')}
                onClick={() => show(index - 1)}
              >
                <Icon name="chevron-left" size={20} />
              </button>

              <div className="hero-carousel__dots">
                {slides.map((s, i) => (
                  <button
                    key={s.slug}
                    type="button"
                    aria-label={t('landing.hero.slide', {
                      index: i + 1,
                      total: slides.length,
                      name: s.name[locale],
                    })}
                    aria-current={i === index}
                    className={`hero-carousel__dot${i === index ? ' is-active' : ''}`}
                    onClick={() => show(i)}
                  />
                ))}
              </div>

              <button
                type="button"
                className="hero-carousel__btn"
                aria-label={t('landing.hero.next')}
                onClick={() => show(index + 1)}
              >
                <Icon name="chevron-right" size={20} />
              </button>

              <button
                type="button"
                className="hero-carousel__btn hero-carousel__toggle"
                aria-pressed={paused}
                aria-label={paused ? t('landing.hero.carouselPlay') : t('landing.hero.carouselPause')}
                onClick={() => setPaused((v) => !v)}
              >
                <Icon name={paused ? 'play' : 'pause'} size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Slot camera giống Header — hero là nơi tìm bằng ảnh (ticket 22). */}
      <CameraPopup open={cameraOpen} onClose={() => setCameraOpen(false)} />
    </section>
  );
}
