import { describe, expect, it } from 'vitest';
import { buildSearchHints, SEARCH_HINT_LIMIT, type SearchData } from './search';

/** Fixture payload search API (ticket 19 shape). */
const payload: SearchData = {
  locale: 'vi',
  query: 'pho',
  has_exact: true,
  suggestion: null,
  results: {
    items: [
      {
        slug: 'pho', name: 'Phở', name_vi: 'Phở', phonetic: '/fɤː/', subgroup_label: 'Món truyền thống',
        category_label: 'Ẩm thực', matched_locale: 'vi', exact: true, match_in: 'name', excerpt: null,
      },
      {
        slug: 'tet', name: 'Tết Nguyên Đán', name_vi: 'Tết Nguyên Đán', phonetic: '', subgroup_label: 'Lễ hội',
        category_label: 'Văn hóa', matched_locale: 'en', exact: false, match_in: 'article', excerpt: '…',
      },
    ],
    vocabulary: [
      {
        id: 1, term: 'Bánh phở', term_vi: 'Bánh phở', term_matched: 'Bánh phở', phonetic: '/ʔɓajŋ̟/',
        explanation: 'Sợi bánh dẹt.', item_slug: 'pho', item_name: 'Phở', item_name_vi: 'Phở',
        matched_locale: 'vi', exact: true,
      },
      {
        id: 2, term: 'Cành đào', term_vi: 'Cành đào', term_matched: 'Cành đào', phonetic: '',
        explanation: 'Biểu tượng Tết.', item_slug: 'tet', item_name: 'Tết Nguyên Đán', item_name_vi: 'Tết Nguyên Đán',
        matched_locale: 'vi', exact: true,
      },
    ],
    scripts: [
      {
        id: 1, slug: 'tour_guide', scenario: 'tour_guide', scenario_label_vi: 'Dẫn tour thực tế',
        title: 'Dẫn tour thực tế', title_vi: 'Dẫn tour thực tế', matched_locale: 'vi', exact: false,
        match_in: 'body', excerpt: '…',
      },
    ],
  },
};

describe('buildSearchHints — autocomplete flatten (ticket 21 · §6.3 · US38–39)', () => {
  it("sắp MỤC → TỪ VỰNG → KỊCH BẢN, giữ thứ tự trong nhóm (server exact-first + locale)", () => {
    const hints = buildSearchHints(payload);
    expect(hints.map((h) => h.kind)).toEqual(['item', 'item', 'vocabulary', 'vocabulary', 'script']);
    expect(hints[0].label).toBe('Phở');
    expect(hints[2].label).toBe('Bánh phở');
    expect(hints[4].label).toBe('Dẫn tour thực tế');
  });

  it('mỗi hint có target + matchedLocale + exact đúng nhóm', () => {
    const hints = buildSearchHints(payload);
    expect(hints[0]).toMatchObject({ kind: 'item', target: '/item/pho', matchedLocale: 'vi', exact: true });
    expect(hints[1]).toMatchObject({ kind: 'item', target: '/item/tet', matchedLocale: 'en', exact: false });
    // Từ vựng mở MỤC CHỨA nó
    expect(hints[3]).toMatchObject({ kind: 'vocabulary', target: '/item/tet', label: 'Cành đào' });
    // Script mở Script Library
    expect(hints[4]).toMatchObject({ kind: 'script', target: '/#script-library', label: 'Dẫn tour thực tế' });
  });

  it('giới hạn mặc định ≤6 (SEARCH_HINT_LIMIT)', () => {
    const big: SearchData = {
      ...payload,
      results: {
        items: Array.from({ length: 4 }, (_, i) => ({ ...payload.results.items[0], slug: `i${i}`, name: `Món ${i}` })),
        vocabulary: Array.from({ length: 4 }, (_, i) => ({ ...payload.results.vocabulary[0], id: i, term: `Từ ${i}`, item_slug: 'pho', item_name: 'Phở' })),
        scripts: Array.from({ length: 4 }, (_, i) => ({ ...payload.results.scripts[0], id: i, title: `Kịch ${i}` })),
      },
    };
    const hints = buildSearchHints(big);
    expect(hints).toHaveLength(SEARCH_HINT_LIMIT);
    expect(hints.slice(0, 4).every((h) => h.kind === 'item')).toBe(true);
  });

  it('limit nhỏ hơn → cắt đúng; payload rỗng → []', () => {
    expect(buildSearchHints(payload, 3).map((h) => h.label)).toEqual(['Phở', 'Tết Nguyên Đán', 'Bánh phở']);
    expect(
      buildSearchHints({ ...payload, results: { items: [], vocabulary: [], scripts: [] } }),
    ).toEqual([]);
  });
});
