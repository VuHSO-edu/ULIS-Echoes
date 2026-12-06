/**
 * Ticket 30 — Copy khóa lock: đúng nguyên văn, 1-nguồn (test assert).
 *
 * Bản A intro · slogan ngắn · H1 · CTA "Khám phá ngay" · trust chip US46 ·
 * 404 copy — tất cả phải:
 *   1. Tồn tại NGUYÊN VĂN trong i18n vi.ts (nguồn sự thật duy nhất).
 *   2. index.html title/description dùng slogan ngắn nguyên văn (SEO bootstrap).
 *   3. Component tiêu thụ qua KEY i18n (`t('...')`) — không hardcode chuỗi
 *      tiếng Việt khác trong JSX (1-nguồn, không "đổi chữ trong code").
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');

const vi = read('src/i18n/locales/vi.ts');
const html = read('index.html');

/* -------- Canonical copy — spec khóa (vi = nguồn sự thật) -------- */
const CANON = {
  sloganShort: 'Tinh hoa ẩm thực & văn hóa Việt', // R6-F1 slogan ngắn bắt buộc
  heroTitle: 'Tinh hoa Việt bằng sáu thứ tiếng', // F2-H1 doc-authored
  exploreCta: 'Khám phá ngay', // F5-primary duy nhất
  partnerCta: 'Đồng hành cùng dự án',
  trustChip: 'Nội dung do cộng đồng sinh viên ngôn ngữ biên soạn', // trung thực, không claim giảng viên
  introBảnA:
    'Khám phá kho từ vựng và thuyết minh văn hóa – ẩm thực Việt Nam trong 6 ngôn ngữ. Tra đúng nghĩa, nghe chuẩn phát âm, tự tin dẫn tour và giao lưu quốc tế — từ Phở, Tết cho tới Văn Miếu, tất cả ở một nơi.',
} as const;

/** Vi.string('x.y.z') → chuỗi nguyên văn (không dùng i18n runtime, đọc file thô). */
function viValue(path: string): string | null {
  const segs = path.split('.');
  // Tìm dòng "intro:" (hoặc seg cuối) rồi chuỗi '…' theo sau, bỏ qua tiền tố deep.
  const keyLine = vi.match(new RegExp(`^\\s+${segs[segs.length - 1]}:\\s*'([^']*)'`, 'm'));
  const foldedLine = vi.match(
    new RegExp(`^\\s+${segs[segs.length - 1]}:\\s*$`, 'm'),
  );
  if (keyLine) return keyLine[1];
  if (foldedLine) {
    const next = vi.match(new RegExp(`^\\s+'([^']*)',\\s*$`, 'm'));
    return next ? next[1] : null;
  }
  return null;
}

describe('Ticket 30 — Copy khóa lock (verbatim · 1-nguồn)', () => {
  it('vi.ts là nguồn sự thật: slogan ngắn + H1 + intro Bản A NGUYÊN VĂN cả dấu', () => {
    // Slogan ngắn (R6-F1) — & và dấu phải khớp tuyệt đối.
    expect(viValue('app.sloganShort')).toBe(CANON.sloganShort);
    // H1 hero (F2-H1) + intro Bản A đúng nguyên văn (spec khóa — không tùy sửa).
    expect(vi).toContain(`'${CANON.heroTitle}'`);
    expect(vi).toContain(`'${CANON.introBảnA}'`);
    // Intro Bản A còn nằm 1 nguồn — không lặp bản khác trong file (F10).
    const introCount = vi.split(CANON.introBảnA).length - 1;
    expect(introCount).toBe(1);
  });

  it('CTA + trust chip trung thực (Đồng hành · Khám phá ngay · cộng đồng)', () => {
    // exploreCta / partnerCta là chuỗi riêng, so khớp cả dòng.
    expect(vi).toMatch(/exploreCta: 'Khám phá ngay'/);
    expect(vi).toMatch(/partnerCta: 'Đồng hành cùng dự án'/);
    // Trust chip — trung thực, trung tính (không claim kiểm duyệt giảng viên), giữ theo locale.
    expect(vi).toContain(`'${CANON.trustChip}'`);

    // CTA chỉ xuất hiện trong vi.ts (1-nguồn): không hardcode trong component.
    const heroSrc = read('src/components/hero/HeroSection.tsx');
    for (const key of ['exploreCta', 'partnerCta', 'trustChip'] as const) {
      expect(heroSrc).toMatch(new RegExp(`t\\('landing\\.hero\\.${key}'\\)`));
    }
    // Chính chuỗi tiếng Việt KHÔNG được xuất hiện trong HeroSection.tsx (ngoài comment) —
    // tiêu thụ qua key, không nhân bản chữ.
    const noComment = heroSrc
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    expect(noComment).not.toContain('Khám phá ngay');
    expect(noComment).not.toContain('cộng đồng sinh viên ngôn ngữ');
  });

  it('index.html: title + og:title dùng slogan ngắn nguyên văn (bootstrap SEO)', () => {
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
    expect(title).toBe(`Sắc Việt: ${CANON.sloganShort}`);
    const ogTitle = html.match(/property="og:title" content="([^"]+)"/)?.[1] ?? '';
    expect(ogTitle).toBe(`Sắc Việt: ${CANON.sloganShort}`);
  });

  it('slogan ngắn đã BỎ khỏi Header (theo yêu cầu client) — không hardcode', () => {
    // Header giờ chỉ hiện wordmark; không được tiêu thụ sloganShort hay để chuỗi
    // tiếng Việt lọt vào JSX (1-nguồn — R6-F1 deviation do client chỉ đạo).
    const header = read('src/components/layout/Header.tsx');
    const noComment = header.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    expect(noComment).not.toContain('sloganShort');
    expect(noComment).not.toContain('Tinh hoa ẩm thực');
  });

  it('404 copy (US69): title/body/home nguyên văn 6 locale', () => {
    for (const loc of ['vi', 'en', 'fr', 'ja', 'ko', 'zh']) {
      const src = read(`src/i18n/locales/${loc}.ts`);
      expect(src).toMatch(/notFound: \{/);
      expect(src).toMatch(/\btitle: '/);
      expect(src).toMatch(/\bbody: '/);
      expect(src).toMatch(/\bhome: '/);
    }
    // vi cụ thể:
    expect(vi).toMatch(/notFound: \{\s*title: 'Không tìm thấy trang'/);
  });

  it('chuỗi lỗi/status 1-nguồn: component dùng key, vi.ts giữ text', () => {
    // Không hardcode một vài status dễ đổi chữ:
    const noComment = (p: string) =>
      read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    // Search empty "Chưa tìm thấy" qua key.
    const searchPage = noComment('src/pages/SearchPage.tsx');
    expect(searchPage).not.toContain('Chưa tìm thấy');
    // Item loading "Đang tải mục" qua key.
    const itemPage = noComment('src/pages/ItemPage.tsx');
    expect(itemPage).not.toContain('Đang tải mục');
  });
});
