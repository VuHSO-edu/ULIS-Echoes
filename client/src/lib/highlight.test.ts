import { describe, expect, it } from 'vitest';
import { findHighlightRanges, foldWithOrigins, normalizeQuery } from './highlight';

describe('highlight — dấu-insensitive finder (ticket 20 · US62)', () => {
  it('fold bỏ đủ dấu: Phở -> pho, Văn Miếu -> van mieu', () => {
    const mieu = foldWithOrigins('Văn Miếu');
    expect(mieu.folded).toBe('van mieu');
    expect(mieu.origins).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);

    const pho = foldWithOrigins('Phở');
    expect(pho.folded).toBe('pho');
    expect(pho.origins).toEqual([0, 1, 2]);
  });

  it('normalizeQuery bỏ dấu + hạ chữ', () => {
    expect(normalizeQuery(' Tết Nguyên Đán ')).toBe('tet nguyen dan');
    expect(normalizeQuery('')).toBe('');
  });

  it('"pho" (thiếu dấu) highlight được "Phở" — map về đúng vị trí gốc', () => {
    expect(findHighlightRanges('Phở', 'pho')).toEqual([[0, 3]]);
    expect(findHighlightRanges('Phở', 'Phở')).toEqual([[0, 3]]);
  });

  it('"mieu" highlight Văn Miếu; "dan" highlight "Đán" trong Tết Nguyên Đán (đ→d)', () => {
    expect(findHighlightRanges('Văn Miếu', 'mieu')).toEqual([[4, 8]]);
    expect(findHighlightRanges('Tết Nguyên Đán', 'dan')).toEqual([[11, 14]]);
  });

  it('nhiều lần xuất hiện — trả đủ các khoảng, không chồng nhau', () => {
    expect(findHighlightRanges('Phở, phở ngon', 'pho')).toEqual([
      [0, 3],
      [5, 8],
    ]);
  });

  it('không khớp / query rỗng / text rỗng → []', () => {
    expect(findHighlightRanges('Phở', 'zzz')).toEqual([]);
    expect(findHighlightRanges('Phở', '')).toEqual([]);
    expect(findHighlightRanges('', 'pho')).toEqual([]);
  });

  it('chuỗi có thanh điệu: "tet" khớp "Tết" ở đầu câu', () => {
    expect(findHighlightRanges('Tết này', 'tet')).toEqual([[0, 3]]);
  });
});
