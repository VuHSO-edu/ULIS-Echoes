/**
 * Scroll helper — CTA của Landing (hero §7.2) cuộn mượt tới section đích.
 * - Mục tiêu: phần tử có `id` (ví dụ #cuisine của CategoryBlock, #partner của
 *   form đồng hành ticket 27). Phần bù header đã nằm ở `scroll-margin-top` CSS.
 * - Tôn trọng prefers-reduced-motion: reduced → cuộn tức thì (base.css §3.5).
 * - Miss target (chưa mount) → no-op an toàn.
 */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
