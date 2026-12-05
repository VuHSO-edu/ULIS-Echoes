/**
 * Highlight từ khớp — dấu-insensitive (ticket 20 · §9 · US62).
 *
 * Tìm các khoảng `[start, end)` (chỉ mục của VĂN BẢN GỐC) mà `query` khớp theo
 * cách search API của server (F32: "pho" vẫn highlight được "Phở"): fold cả hai
 * qua `stripDiacritics` (NFD + gỡ combining marks + Đ/đ→d) rồi so sánh chuỗi đã
 * fold, nhưng map chỉ mục fold VỀ đúng vị trí gốc nhờ `foldWithOrigins` ghi lại
 * vị trí bắt đầu của từng ký tự fold trong text gốc.
 *
 * Tách phần THUẦN (`findHighlightRanges`) khỏi React để test trực tiếp — giống
 * `scriptExportContent` trong download.ts.
 */

const COMBINING_MARKS = /[\u0300-\u036f]/;

function foldChar(unit: string): string {
  return unit
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

/**
 * Fold toàn text kèm map vị trí: `origins[i]` = chỉ mục text gốc nơi ký tự fold i
 * BẮT ĐẦU. GHÉP nguyên âm + dấu thành một đơn vị (đơn vị fold) để map 1:1 chính
 * xác — "ế" (e+circumflex+dot) → 1 ký tự fold 'e' trỏ về vị trí bắt đầu "ế".
 */
export function foldWithOrigins(text: string): { folded: string; origins: number[] } {
  let folded = '';
  const origins: number[] = [];
  let i = 0;
  while (i < text.length) {
    let unit = text[i];
    let j = i + 1;
    while (j < text.length && COMBINING_MARKS.test(text[j])) {
      unit += text[j];
      j += 1;
    }
    const fch = foldChar(unit);
    if (fch) {
      folded += fch;
      origins.push(i);
    }
    i = j;
  }
  return { folded, origins };
}

/** Chuẩn hóa query để dò trong text đã fold (bỏ dấu + hạ chữ). */
export function normalizeQuery(query: string): string {
  return foldChar(query).trim();
}

/**
 * Tìm các khoảng khớp dấu-insensitive.
 * @param text văn bản gốc (có dấu)
 * @param query từ khóa (chưa chuẩn hóa)
 * @returns mảng [start, end) chỉ mục text gốc, không chồng nhau, có thứ tự.
 */
export function findHighlightRanges(text: string, query: string): Array<[number, number]> {
  const q = normalizeQuery(query);
  if (!q) return [];
  const { folded, origins } = foldWithOrigins(text);
  if (!folded) return [];

  const ranges: Array<[number, number]> = [];
  let from = 0;
  while (from < folded.length) {
    const idx = folded.indexOf(q, from);
    if (idx < 0) break;
    const start = origins[idx];
    const end =
      idx + q.length < origins.length ? origins[idx + q.length] : text.length;
    if (end > start) ranges.push([start, end]);
    from = idx + q.length;
  }
  return ranges;
}
