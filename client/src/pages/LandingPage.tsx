/**
 * Landing — khung sẵn, từng section được đặt vào ở ticket 06+ (Main Content),
 * 25 (Hero/How), 26 (Value/Stats), 27 (CTA)… Mỗi section là một khối có thứ tự.
 */
import { useTranslation } from 'react-i18next';
import { MainContentSection } from '../components/content/MainContentSection';
import { FlipCardDemoSection } from '../components/content/FlipCardDemoSection';
import { ScriptLibrarySection } from '../components/script/ScriptLibrarySection';
import { CommunitySection } from '../components/community/CommunitySection';

export function LandingPage() {
  const { t } = useTranslation();
  return (
    <div data-testid="landing">
      {/* Hero */}

      {/* Cách dùng */}
      {/* Nội dung chính */}
      <MainContentSection />
      {/* Flipcard demo (ticket 10) */}
      <FlipCardDemoSection />
      {/* Script Library (ticket 18) */}
      <ScriptLibrarySection />
      {/* Cộng đồng đề xuất bản dịch (ticket 24) */}
      <CommunitySection />
      {/* Value Props */}
      {/* Community */}
      {/* Ratings · Testimonial · FAQ */}
      {/* CTA đối tác */}
      <p>{t('landing.heroReveal')}</p>
    </div>
  );
}
