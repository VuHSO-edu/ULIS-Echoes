/**
 * Logo mark — lá sen cách điệu (SVG nội bộ, design §5.2) dùng chung cho
 * logo/header/favicon. Đặt CẠNH wordmark, không trong khung tròn màu.
 */
export function LotusLogo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 50c-1-8-9-13-14-12 2-7 11-9 14-12 3 3 12 5 14 12-5-1-13 4-14 12z" />
        <path d="M32 50V14" />
        <path d="M32 26c-4 4-6 9-6 12" />
      </g>
    </svg>
  );
}
