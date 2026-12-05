/**
 * Font tiếng Việt nhúng PDF (ticket 16 · US28) — client/public/fonts.
 *
 * jsPDF chỉ kèm font chuẩn WinAnsi — KHÔNG đủ glyph tiếng Việt (đơ/ứ/ệ…).
 * Nhúng BeVietnamPro-Regular (cùng family body của app/tokens, giấy phép OFL)
 * để file PDF tải về hiện đúng dấu tiếng Việt. Đường dẫn qua fetch (Vite phục
 * vụ public/), base64 bộ nhớ đệm — sinh nhiều lần không phải tải lại.
 */
const FONT_URL = '/fonts/BeVietnamPro-Regular.ttf';

/** Tên file trong VFS jsPDF (`addFileToVFS`) — phải trùng tên font thật. */
export const PDF_FONT_FILE = 'BeVietnamPro-Regular.ttf';
/** Tên font đăng ký (`addFont`) + `setFont` dùng. */
export const PDF_FONT_NAME = 'BeVietnamPro-Regular';

let cached: string | null = null;
let customLoader: (() => Promise<string>) | null = null;

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

async function defaultLoader(): Promise<string> {
  const res = await fetch(FONT_URL);
  if (!res.ok) throw new Error('Font tiếng Việt chưa sẵn sàng');
  return toBase64(await res.arrayBuffer());
}

/**
 * Base64 của font (có đệm). Lỗi (mạng/thiếu file) → ném — caller toast.
 * Test ghi đè loader để đọc font thật từ đĩa (không cần fetch/public).
 */
export async function loadViFontBase64(): Promise<string> {
  if (cached) return cached;
  const b64 = await (customLoader ?? defaultLoader)();
  cached = b64;
  return b64;
}

/** Test hook — dùng loader khác (vd: đọc file TTF thật từ đĩa). */
export function setViFontLoader(loader: (() => Promise<string>) | null): void {
  customLoader = loader;
}
