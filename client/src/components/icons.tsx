/**
 * Icon set SVG nội bộ (design §5.1) — stroke 1.5px, currentColor, 24px.
 * KHÔNG dùng emoji làm icon. Icon trong nút luôn kèm label hoặc aria-label.
 */
export type IconName =
  | 'search'
  | 'camera'
  | 'heart'
  | 'note'
  | 'bookmark'
  | 'download'
  | 'play'
  | 'pause'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-up'
  | 'globe'
  | 'sun'
  | 'moon'
  | 'system'
  | 'speaker'
  | 'check'
  | 'star'
  | 'upvote'
  | 'comment'
  | 'quote'
  | 'close'
  | 'menu'
  | 'external'
  | 'trash'
  | 'edit'
  | 'back'
  | 'rotate'
  | 'map-pin'
  | 'user'
  | 'mail'
  | 'phone';

const PATHS: Record<IconName, React.ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.4-3.4" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  heart: <path d="M12 20.5 4.6 13a4.4 4.4 0 0 1 0-6.2 4.4 4.4 0 0 1 6.2 0l1.2 1.2 1.2-1.2a4.4 4.4 0 0 1 6.2 6.2l-7.4 7.4-.5.5Z" />,
  note: (
    <>
      <path d="M5 3.5h14v17H5z" />
      <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5" />
    </>
  ),
  bookmark: <path d="M6.5 3.5h11V21l-5.5-3.4L6.5 21Z" />,
  download: (
    <>
      <path d="M12 3.5v11" />
      <path d="m8 10.5 4 4 4-4" />
      <path d="M4.5 17v2a1.5 1.5 0 0 0 1.5 1.5h12A1.5 1.5 0 0 0 19.5 19v-2" />
    </>
  ),
  play: <path d="M8 5.5v13l10-6.5z" />,
  pause: (
    <>
      <rect x="6.5" y="5" width="4" height="14" rx="1" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" />
    </>
  ),
  'chevron-down': <path d="m6 9.5 6 6 6-6" />,
  'chevron-left': <path d="m14.5 6-6 6 6 6" />,
  'chevron-right': <path d="m9.5 6 6 6-6 6" />,
  'chevron-up': <path d="m6 14.5 6-6 6 6" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.3 3.5 5.2 3.5 8.5s-1 6.2-3.5 8.5c-2.5-2.3-3.5-5.2-3.5-8.5s1-6.2 3.5-8.5Z" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
    </>
  ),
  moon: <path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5Z" />,
  system: (
    <>
      <rect x="3.5" y="4.5" width="17" height="12.5" rx="1.5" />
      <path d="M9 20h6M12 17v3" />
      <path d="M7 8h5.5v5H7z" />
    </>
  ),
  speaker: (
    <>
      <path d="M11 4.5 6.5 8H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.5L11 19.5Z" />
      <path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  star: <path d="m12 3 2.7 5.7 6.3.8-4.6 4.4 1.2 6.1L12 17l-5.6 3 1.2-6.1L3 9.5l6.3-.8Z" />,
  upvote: <path d="M12 4.5v15M6.5 10 12 4.5 17.5 10M19.5 20.5H4.5" />,
  comment: (
    <>
      <path d="M12 3.5c4.7 0 8.5 3.3 8.5 7.5s-3.8 7.5-8.5 7.5c-1 0-2-.2-2.9-.5L5.5 20l1-3.2C5 15.4 3.5 13.7 3.5 11c0-4.2 3.8-7.5 8.5-7.5Z" />
    </>
  ),
  quote: <path d="M10 7.5c-.3-.1-.6 1.4-.6 2.5H5v5h4v-4.6C9 9.2 9.3 7.9 10 7.5ZM20 7.5c-.3-.1-.6 1.4-.6 2.5h-4.4v5h4v-4.6C19 9.2 19.3 7.9 20 7.5Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  external: (
    <>
      <path d="M14 4.5h5.5V10M19.5 4.5 11 13" />
      <path d="M18 13.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7.5A1.5 1.5 0 0 1 5 6h5.5" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 6.5h15M9 6.5V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M7 6.5 7.5 19a1.5 1.5 0 0 0 1.5 1.5h6A1.5 1.5 0 0 0 16.5 19l.5-12.5" />
      <path d="M10 10.5v6M14 10.5v6" />
    </>
  ),
  edit: <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17l-1 4Z M14.5 6.5l3 3" />,
  back: (
    <>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
  rotate: (
    <>
      <path d="M20 8V4l-1.5 1.5A8 8 0 0 0 4.7 8M4 16v4l1.5-1.5A8 8 0 0 0 19.3 16" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 21s-6-5.2-6-10.5a6 6 0 1 1 12 0C18 15.8 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.25" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19.5c.8-3.2 3.5-5 7-5s6.2 1.8 7 5" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7 7.5 5.5L19.5 7" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2" />
      <path d="M11 18.5h2" />
    </>
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  'aria-hidden'?: boolean;
}

/** Icon SVG stroke — mọi icon đều stroke 1.5px currentColor, viewBox 24. */
export function Icon({ name, size = 24, className, 'aria-hidden': ariaHidden = true }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={ariaHidden}
    >
      {PATHS[name]}
    </svg>
  );
}
