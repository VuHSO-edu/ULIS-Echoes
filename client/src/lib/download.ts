/**
 * Tải kịch bản PDF/Word (ticket 16 · US28 · design §7.5b).
 *
 * SINH FILE THẬT client-side — không đường dẫn giả, không dịch vụ giả:
 * - PDF: jsPDF + font tiếng Việt nhúng (BeVietnamPro, xem lib/pdfFont).
 * - Word: thư viện docx (Unicode gốc).
 * Nội dung từ chính kịch bản đang xem (song ngữ: cột vi + cột ngôn ngữ đang
 * chọn) — `scriptExportContent` là phần thuần (test trực tiếp).
 *
 * jsPDF (kéo theo html2canvas) và docx CHỈ nạp khi bấm tải — dynamic import
 * để code-split, không phình bundle khi mở trang (bundle chính giữ gọn).
 */
import type { jsPDF } from 'jspdf';
import type { Paragraph as ParagraphClass } from 'docx';
import { loadViFontBase64, PDF_FONT_FILE, PDF_FONT_NAME } from './pdfFont';
import type { ScriptData } from './scripts';

export type DownloadFormat = 'pdf' | 'docx';

/** Tên file tải về: sac-viet-<tình huống>-vi-<lang>.<ext> (lang = mã cột phải). */
export function scriptDownloadName(
  script: Pick<ScriptData, 'scenario'>,
  lang: string,
  format: DownloadFormat,
): string {
  const ext = format === 'pdf' ? 'pdf' : 'docx';
  return `sac-viet-${script.scenario}-vi-${lang}.${ext}`;
}

/** Nội dung chuẩn hoá để xuất file — phần thuần (tách test không cần jsPDF/docx). */
export interface ScriptExportContent {
  /** Tiêu đề kịch bản theo ngôn ngữ đang chọn */
  title: string;
  /** Tiêu đề tiếng Việt gốc */
  titleVi: string;
  /** Nhãn cột tiếng Việt (i18n — "Tiếng Việt") */
  viLabel: string;
  /** Nhãn cột ngôn ngữ đang chọn (tên native) */
  langLabel: string;
  viParagraphs: string[];
  langParagraphs: string[];
}

/** Tách nội dung script thành cấu trúc đoạn (2 cột song ngữ) — test thuần. */
export function scriptExportContent(
  script: ScriptData,
  viLabel: string,
  langLabel: string,
): ScriptExportContent {
  const split = (text: string) =>
    String(text)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  return {
    title: script.title,
    titleVi: script.title_vi || script.vi_title,
    viLabel,
    langLabel,
    viParagraphs: split(script.body_vi),
    langParagraphs: split(script.body),
  };
}

/* --------------------------- PDF (jsPDF) --------------------------- */

const PDF_MARGIN = 52;
const PDF_W = 595.28; // A4 pt
const PDF_H = 841.89;

function wrapLines(doc: jsPDF, text: string, size: number): string[] {
  doc.setFontSize(size);
  return doc.splitTextToSize(text, PDF_W - PDF_MARGIN * 2) as string[];
}

function drawLines(doc: jsPDF, lines: string[], y: number, size: number): number {
  doc.setFontSize(size);
  const lineH = Math.round(size * 1.5);
  const leading = lineH + 2;
  for (const line of lines) {
    if (y > PDF_H - PDF_MARGIN) {
      doc.addPage();
      y = PDF_MARGIN + 12;
    }
    doc.text(line, PDF_MARGIN, y);
    y += leading;
  }
  return y;
}

/** Sinh tài liệu PDF (font tiếng Việt đã nhúng) từ nội dung song ngữ. */
export async function renderPdfDocument(content: ScriptExportContent): Promise<jsPDF> {
  const { jsPDF } = await import('jspdf'); // nạp chậm — chỉ khi bấm Tải PDF
  const fontB64 = await loadViFontBase64();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.addFileToVFS(PDF_FONT_FILE, fontB64);
  doc.addFont(PDF_FONT_FILE, PDF_FONT_NAME, 'normal');
  doc.setFont(PDF_FONT_NAME, 'normal');

  let y = PDF_MARGIN + 8;
  doc.setTextColor(43, 33, 28); // ink-900
  const titleLines = wrapLines(doc, content.title, 20);
  y = drawLines(doc, titleLines, y + 6, 20);
  doc.setTextColor(108, 94, 85); // ink-500 — tiêu đề vi phụ
  const subLines = wrapLines(doc, content.titleVi, 12);
  y = drawLines(doc, subLines, y + 6, 12);

  const section = (label: string, paragraphs: string[], first: boolean) => {
    if (!first) y += 8;
    if (y > PDF_H - PDF_MARGIN) {
      doc.addPage();
      y = PDF_MARGIN + 12;
    }
    doc.setTextColor(190, 31, 69); // accent-strong — nhãn cột
    y = drawLines(doc, [label], y + 6, 11);
    doc.setTextColor(43, 33, 28);
    for (const paragraph of paragraphs) {
      // Đoạn gồm nhiều dòng, giữ khoảng giữa đoạn rỗng.
      const lines = wrapLines(doc, paragraph, 11);
      y = drawLines(doc, lines, y + 10, 11);
      // Khoảng trống giữa 2 đoạn (dòng trống).
      if (y > PDF_H - PDF_MARGIN) {
        doc.addPage();
        y = PDF_MARGIN + 12;
      }
      y += 8;
    }
  };

  section(content.viLabel, content.viParagraphs, true);
  section(content.langLabel, content.langParagraphs, false);

  return doc;
}

/* --------------------------- Word (docx) --------------------------- */

/** Sinh Blob .docx (Unicode gốc) từ nội dung song ngữ. */
export async function renderDocxBlob(content: ScriptExportContent): Promise<Blob> {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx'); // nạp chậm
  const children: ParagraphClass[] = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: content.title, bold: true })],
    }),
    new Paragraph({ children: [new TextRun({ text: content.titleVi, italics: true })] }),
  ];

  const addSection = (label: string, paragraphs: string[]) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
        children: [new TextRun({ text: label, bold: true })],
      }),
    );
    for (const paragraph of paragraphs) {
      children.push(
        new Paragraph({
          children: [new TextRun(paragraph)],
          spacing: { after: 120 },
        }),
      );
    }
  };

  addSection(content.viLabel, content.viParagraphs);
  addSection(content.langLabel, content.langParagraphs);

  const document = new Document({
    sections: [{ properties: {}, children }],
  });
  return Packer.toBlob(document);
}

/** Tải blob xuống qua <a download>. */
async function triggerBlobDownload(blob: Blob, name: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Trả lại URL sau khi trình duyệt xử lý xong nhấp.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Tải kịch bản đang xem về định dạng đã chọn — gated ở component (guard).
 * PDF: doc.save() tự mở tải; Word: blob → <a download>.
 */
export async function downloadScript(
  script: ScriptData,
  langCode: string,
  format: DownloadFormat,
  labels: { viLabel: string; langLabel: string },
): Promise<void> {
  const content = scriptExportContent(script, labels.viLabel, labels.langLabel);
  const name = scriptDownloadName(script, langCode, format);

  if (format === 'pdf') {
    const doc = await renderPdfDocument(content);
    doc.save(name);
    return;
  }
  const blob = await renderDocxBlob(content);
  await triggerBlobDownload(blob, name);
}
