import { Fragment, type ReactNode } from 'react';
import { findHighlightRanges } from '../../lib/highlight';

/**
 * Bọc phần văn bản khớp từ khóa bằng <mark> — nền accent-tint, GIỮ màu chữ
 * (design §9 · US62: "không đổi màu chữ — read giữ"). Dấu-insensitive: gõ
 * "pho" vẫn highlight được "Phở" (proxy server search F32, dùng lib/highlight).
 * Không có khớp → render text nguyên.
 */
export function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const ranges = findHighlightRanges(text, query);
  if (ranges.length === 0) return text;

  const parts: ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([start, end], i) => {
    if (start > cursor) parts.push(<Fragment key={`t${i}`}>{text.slice(cursor, start)}</Fragment>);
    parts.push(<mark key={`m${i}`}>{text.slice(start, end)}</mark>);
    cursor = end;
  });
  if (cursor < text.length) parts.push(<Fragment key="t-end">{text.slice(cursor)}</Fragment>);
  return parts;
}
