/**
 * Landing — 10 khối theo design §7. Được đặt dần theo ticket:
 * 06 (Main Content) · 10 (Flipcard demo) · 18 (Script Library) · 24 (Community) ·
 * 25 (Hero + Cách dùng) · 26 (Value Props / Ratings / Testimonial / FAQ) ·
 * 27 (CTA đối tác). Mỗi section một khối có thứ tự rõ ràng.
 */
import { MainContentSection } from '../components/content/MainContentSection';
import { FlipCardDemoSection } from '../components/content/FlipCardDemoSection';
import { ScriptLibrarySection } from '../components/script/ScriptLibrarySection';
import { CommunitySection } from '../components/community/CommunitySection';
import { HeroSection } from '../components/hero/HeroSection';
import { HowToSection } from '../components/hero/HowToSection';
import { ValuePropsSection } from '../components/landing/ValuePropsSection';
import { RatingsSection } from '../components/landing/RatingsSection';
import { TestimonialSection } from '../components/landing/TestimonialSection';
import { FaqSection } from '../components/landing/FaqSection';
import { PartnerFormSection } from '../components/landing/PartnerFormSection';

export function LandingPage() {
  return (
    <div data-testid="landing">
      {/* Hero (ticket 25) */}
      <HeroSection />
      {/* Cách dùng (ticket 25) */}
      <HowToSection />
      {/* Nội dung chính */}
      <MainContentSection />
      {/* Flipcard demo (ticket 10) */}
      <FlipCardDemoSection />
      {/* Script Library (ticket 18) */}
      <ScriptLibrarySection />
      {/* Value Props (ticket 26) */}
      <ValuePropsSection />
      {/* Cộng đồng đề xuất bản dịch (ticket 24) */}
      <CommunitySection />
      {/* Ratings · Testimonial · FAQ (ticket 26) */}
      <RatingsSection />
      <TestimonialSection />
      <FaqSection />
      {/* CTA đối tác (ticket 27) */}
      <PartnerFormSection />
      {/* Footer nằm ở Layout */}
    </div>
  );
}
