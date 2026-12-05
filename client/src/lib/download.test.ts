/**
 * Ticket 16 — tải kịch bản PDF/Word (US28 · design §7.5b).
 * File THẬT sinh client-side — test này xác nhận:
 *  1. Tên file tải về đúng quy ước (scenario + lang + ext).
 *  2. Nội dung xuất khớp kịch bản ĐANG XEM (song ngữ 2 cột: vi + locale).
 *  3. PDF thật không trống + đã nhúng font tiếng Việt.
 *  4. Word thật (.docx) đúng MIME + không trống.
 * Font tiếng Việt đọc thật từ đĩa (setViFontLoader) — không cần fetch.
 */
import { describe, expect, it, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  scriptDownloadName,
  scriptExportContent,
  renderPdfDocument,
  renderDocxBlob,
} from './download';
import { setViFontLoader } from './pdfFont';
import type { ScriptData } from './scripts';

const script: ScriptData = {
  id: 1,
  slug: 'dining_table',
  scenario: 'dining_table',
  scenario_label_vi: 'Giới thiệu bàn ăn',
  vi_title: 'Giới thiệu bàn ăn',
  sort_order: 2,
  title: 'At the Dining Table',
  body: 'Please, everyone, take a seat!\n\nToday is a truly Vietnamese meal.',
  title_vi: 'Giới thiệu bàn ăn',
  body_vi: 'Mời mọi người ngồi vào bàn!\n\nHôm nay là một bữa ăn thật sự Việt Nam.',
};

beforeAll(() => {
  const fontPath = resolve(process.cwd(), 'public/fonts/BeVietnamPro-Regular.ttf');
  setViFontLoader(async () => readFileSync(fontPath).toString('base64'));
});

describe('Ticket 16 — tải kịch bản PDF/Word (US28)', () => {
  it('tên file tải về đúng quy ước: scenario + lang + đuôi', () => {
    expect(scriptDownloadName(script, 'en', 'pdf')).toBe('sac-viet-dining_table-vi-en.pdf');
    expect(scriptDownloadName(script, 'zh', 'docx')).toBe('sac-viet-dining_table-vi-zh.docx');
    expect(scriptDownloadName(script, 'vi', 'docx')).toBe('sac-viet-dining_table-vi-vi.docx');
  });

  it('nội dung xuất khớp kịch bản đang xem — song ngữ 2 cột (US28: nội dung thật, không file giả)', () => {
    const c = scriptExportContent(script, 'Tiếng Việt', 'English');
    expect(c.title).toBe('At the Dining Table');
    expect(c.titleVi).toBe('Giới thiệu bàn ăn');
    expect(c.viLabel).toBe('Tiếng Việt');
    expect(c.langLabel).toBe('English');
    expect(c.viParagraphs).toEqual([
      'Mời mọi người ngồi vào bàn!',
      'Hôm nay là một bữa ăn thật sự Việt Nam.',
    ]);
    expect(c.langParagraphs).toEqual([
      'Please, everyone, take a seat!',
      'Today is a truly Vietnamese meal.',
    ]);
  });

  it('PDF thật (jsPDF) — tài liệu không trống, font BeVietnamPro đã gắn', async () => {
    const c = scriptExportContent(script, 'Tiếng Việt', 'English');
    const doc = await renderPdfDocument(c);
    const out = doc.output('arraybuffer') as ArrayBuffer;
    // Font tiếng Việt nhúng → phần tử font trong PDF không rỗng (dấu vẽ được).
    expect(out.byteLength).toBeGreaterThan(1000);
    const current = doc.getFont();
    expect(String(current?.fontName ?? '').toLowerCase()).toContain('bevietnampro');
  });

  it('Word thật (docx) — blob đúng MIME .docx và không trống', async () => {
    const c = scriptExportContent(script, 'Tiếng Việt', 'English');
    const blob = await renderDocxBlob(c);
    expect(blob.type).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    expect(blob.size).toBeGreaterThan(500);
  });
});
