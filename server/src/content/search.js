/**
 * Search API — tìm kiếm server-side đa ngôn ngữ (ticket 19 · US38/62/67 · design §6.3/§9).
 *
 * GET /api/content/search?q=...&locale=vi&limit=20
 *
 * Tìm trên: TÊN mục + BÀI VIẾT (nhóm Mục) · TỪ VỰNG (nhóm Từ vựng) · KỊCH BẢN
 * (nhóm Kịch bản), quét TOÀN BỘ 6 ngôn ngữ. Ưu tiên ngôn ngữ đang chọn — khi khớp
 * ở locale yêu cầu thì `matched_locale` chính là nó — nhưng VẪN trả kết quả từ ngôn
 * ngữ khác kèm `matched_locale` để client vẽ chip ngôn ngữ khớp (US62).
 *
 * Matching hai mức (F32 · US67):
 * - **exact-first**: khớp CHÍNH XÁC theo chuỗi (giữ dấu, bỏ qua hoa/thường + khoảng
 *   trắng thừa) xếp trước mọi kết quả khớp gần; mỗi kết quả có cờ `exact` cho client
 *   biết "dạng khớp" (metadata).
 * - **dấu-insensitive (near)**: gõ "pho" vẫn ra "Phở" — so sánh sau khi BỎ DẤU
 *   (normalize NFD + gỡ combining marks + đ→d). Đây là nguồn của dòng gợi ý:
 *   khi có kết quả nhưng KHÔNG có khớp chính xác → `suggestion = { term }` là thuật
 *   ngữ đúng dấu, client vẽ "Có thể bạn muốn tìm «phở»?" (F32).
 *
 * Mọi tham số sai xử lý MỀM (US69): q rỗng → payload rỗng sạch (không crash);
 * locale lạ → fallback vi; limit out-of-range → clamp.
 */
import { ok } from '../lib/envelope.js';
import { LOCALES } from '../seed/schema.js';
import { TAXONOMY_CATEGORIES } from './taxonomy.js';
import { resolveLocale } from './catalog.js';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const MIN_LIMIT = 1;

/* ------------------------- Chuẩn hóa văn bản ------------------------- */

const COMBINING_MARKS = /[\u0300-\u036f]/g;

/**
 * Bỏ dấu tiếng Việt + dấu kết hợp chung — cơ chế "pho" → "Phở" (F32 / US67).
 * NFD tách dấu thành combining marks (U+0300–036F gồm thanh điệu, dấu móc ơ/ư,
 * dấu nặng…) rồi gỡ hết; riêng Đ/đ → d (không nằm trong dải kết hợp).
 */
export function stripDiacritics(text) {
  return String(text)
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd');
}

/** Chuẩn hóa để so sánh "gần" — bỏ dấu, hạ chữ, gom khoảng trắng. */
export function normalizeFold(text) {
  return stripDiacritics(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Chuẩn hóa để so sánh "chính xác" — GIỮ dấu, chỉ hạ chữ + gom khoảng trắng. */
export function normalizeExact(text) {
  return String(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Kết quả khớp một trường: { exact, near } — ưu tiên exact nếu khớp cả hai. */
function matchField(field, queryFold, queryExact) {
  const exact = queryExact.length > 0 && normalizeExact(field) === queryExact;
  if (exact) return { exact: true, near: true };
  const fold = normalizeFold(field);
  if (queryFold.length > 0 && fold.includes(queryFold)) return { exact: false, near: true };
  return { exact: false, near: false };
}

/** Vị trí xuất hiện đầu tiên (dấu-insensitive) của query trong văn bản gốc. */
function firstOccurrenceIndex(text, queryFold) {
  for (let i = 0; i < text.length; i += 1) {
    if (normalizeFold(text.slice(i)).startsWith(queryFold)) return i;
  }
  return -1;
}

/** Trích đoạn ngắn quanh khớp (dòng "…đoạn nhắc Phở…" cho script/article). */
export function makeExcerpt(text, queryFold, radius = 42) {
  const idx = firstOccurrenceIndex(text, queryFold);
  if (idx < 0 || queryFold.length === 0) return null;
  const start = Math.max(0, idx - radius);
  const end = Math.min(text.length, idx + radius + queryFold.length);
  const slice = text.slice(start, end).replace(/\s+/g, ' ').trim();
  return `${start > 0 ? '…' : ''}${slice}${end < text.length ? '…' : ''}`;
}

/** Thứ tự locale ưu tiên: ngôn ngữ đang chọn trước, rồi 5 ngôn ngữ còn lại. */
function localeOrderFor(requested) {
  return [requested, ...LOCALES.filter((l) => l !== requested)];
}

/* ------------------------- Nhóm kết quả ------------------------- */

/** Nhóm Mục — khớp trên TÊN (ưu tiên) + BÀI VIẾT theo từng locale. */
function buildItems(db, queryFold, queryExact, requested) {
  const rows = db
    .prepare(
      `SELECT i.id AS id, i.slug AS slug, i.category AS category, i.subgroup_label_vi AS subgroup_label_vi,
              i.sort_order AS sort_order,
              il.locale AS locale, il.name AS name, il.phonetic AS phonetic, il.article AS article
         FROM items i
         JOIN item_locales il ON il.item_id = i.id`,
    )
    .all();

  const byItem = new Map();
  for (const r of rows) {
    if (!byItem.has(r.id)) byItem.set(r.id, []);
    byItem.get(r.id).push(r);
  }

  const results = [];
  for (const [itemId, locs] of byItem) {
    let match = null; // { locale, exact, match_in }
    for (const locale of localeOrderFor(requested)) {
      const l = locs.find((x) => x.locale === locale);
      if (!l) continue;
      const nameM = matchField(l.name, queryFold, queryExact);
      if (nameM.near) {
        match = { row: l, locale, exact: nameM.exact, match_in: 'name' };
        break;
      }
      const articleM = matchField(l.article, queryFold, queryExact);
      if (articleM.near) {
        match = { row: l, locale, exact: articleM.exact, match_in: 'article' };
        break;
      }
    }
    if (!match) continue;

    const at = (target) => locs.find((x) => x.locale === target) || locs[0];
    const requestedRow = at(requested);
    const viRow = at('vi');
    const cat = TAXONOMY_CATEGORIES.find((c) => c.key === match.row.category);

    results.push({
      slug: match.row.slug,
      name: requestedRow.name, // hiển thị theo ngôn ngữ đang chọn (§9)
      name_vi: viRow.name, // tên tiếng Việt gốc (song ngữ)
      phonetic: requestedRow.phonetic,
      subgroup_label: match.row.subgroup_label_vi, // "Món truyền thống" — dòng kết quả §9
      category_label: cat ? cat.label[requested] : match.row.category,
      matched_locale: match.locale, // chip ngôn ngữ khớp (US62)
      exact: match.exact, // dạng khớp — metadata cho client
      match_in: match.match_in, // 'name' | 'article'
      excerpt: match.match_in === 'article' ? makeExcerpt(match.row.article, queryFold) : null,
    });
  }

  // Exact-first; trong cùng bậc ưu tiên khớp tên hơn khớp bài viết, rồi sort_order.
  const rank = (m) => Number(m.match_in !== 'name');
  results.sort((a, b) =>
    Number(b.exact) - Number(a.exact) || rank(a) - rank(b) || 0,
  );
  return results;
}

/** Nhóm Từ vựng — khớp trên THUẬT NGỮ (term) theo từng locale. */
function buildVocabulary(db, queryFold, queryExact, requested) {
  const rows = db
    .prepare(
      `SELECT v.id AS id, v.tier AS tier, v.sort_order AS sort_order, v.item_id AS item_id,
              i.slug AS item_slug, i.sort_order AS item_sort,
              vl.locale AS locale, vl.term AS term, vl.phonetic AS phonetic, vl.explanation AS explanation
         FROM vocabulary v
         JOIN vocabulary_locales vl ON vl.vocabulary_id = v.id
         JOIN items i ON i.id = v.item_id`,
    )
    .all();

  const byVocab = new Map();
  for (const r of rows) {
    if (!byVocab.has(r.id)) byVocab.set(r.id, []);
    byVocab.get(r.id).push(r);
  }

  // Tên mục theo locale — dòng "trong «Phở»" (§9).
  const itemNames = new Map(
    db
      .prepare(
        `SELECT il.item_id AS item_id, il.locale AS locale, il.name AS name
           FROM item_locales il`,
      )
      .all()
      .map((r) => [`${r.item_id}::${r.locale}`, r.name]),
  );
  const itemName = (itemId, locale) => itemNames.get(`${itemId}::${locale}`) || itemNames.get(`${itemId}::vi`) || '';

  const results = [];
  for (const [vocabId, locs] of byVocab) {
    const first = locs[0];
    let match = null;
    for (const locale of localeOrderFor(requested)) {
      const l = locs.find((x) => x.locale === locale);
      if (!l) continue;
      const termM = matchField(l.term, queryFold, queryExact);
      if (termM.near) {
        match = { row: l, locale, exact: termM.exact };
        break;
      }
    }
    if (!match) continue;

    const at = (target) => locs.find((x) => x.locale === target) || locs[0];
    const requestedRow = at(requested);
    const viRow = at('vi');

    results.push({
      id: vocabId,
      term: requestedRow.term, // theo ngôn ngữ đang chọn (song ngữ với term_vi)
      term_vi: viRow.term,
      term_matched: match.row.term, // thuật ngữ ở chính ngôn ngữ khớp — chip thể hiện
      phonetic: requestedRow.phonetic,
      explanation: requestedRow.explanation,
      item_slug: first.item_slug,
      item_name: itemName(first.item_id, requested),
      item_name_vi: itemName(first.item_id, 'vi'),
      matched_locale: match.locale,
      exact: match.exact,
    });

    // Gắn metadata thứ tự item để sort.
    results[results.length - 1].__itemSort = first.item_sort;
    results[results.length - 1].__tier = first.tier;
    results[results.length - 1].__sort = first.sort_order;
    if (results[results.length - 1].matched_locale !== requested) {
      results[results.length - 1].__cross = 1;
    }
  }

  // Exact-first, ưu tiên locale đang chọn, rồi item/tier/sort_order.
  results.sort(
    (a, b) =>
      Number(b.exact) - Number(a.exact) ||
      (a.__cross || 0) - (b.__cross || 0) ||
      a.__itemSort - b.__itemSort ||
      a.__tier - b.__tier ||
      a.__sort - b.__sort,
  );
  for (const r of results) {
    delete r.__itemSort;
    delete r.__tier;
    delete r.__sort;
    delete r.__cross;
  }
  return results;
}

/** Nhóm Kịch bản — khớp trên TIÊU ĐỀ (ưu tiên) + NỘI DUNG theo từng locale. */
function buildScripts(db, queryFold, queryExact, requested) {
  const rows = db
    .prepare(
      `SELECT s.id AS id, s.slug AS slug, s.scenario AS scenario,
              s.scenario_label_vi AS scenario_label_vi, s.vi_title AS vi_title,
              s.sort_order AS sort_order,
              sv.locale AS locale, sv.title AS title, sv.body AS body
         FROM scripts s
         JOIN script_variants sv ON sv.script_id = s.id`,
    )
    .all();

  const byScript = new Map();
  for (const r of rows) {
    if (!byScript.has(r.id)) byScript.set(r.id, []);
    byScript.get(r.id).push(r);
  }

  const results = [];
  for (const [scriptId, locs] of byScript) {
    let match = null;
    for (const locale of localeOrderFor(requested)) {
      const l = locs.find((x) => x.locale === locale);
      if (!l) continue;
      const titleM = matchField(l.title, queryFold, queryExact);
      if (titleM.near) {
        match = { row: l, locale, exact: titleM.exact, match_in: 'title' };
        break;
      }
      const bodyM = matchField(l.body, queryFold, queryExact);
      if (bodyM.near) {
        match = { row: l, locale, exact: bodyM.exact, match_in: 'body' };
        break;
      }
    }
    if (!match) continue;

    const at = (target) => locs.find((x) => x.locale === target) || locs[0];
    const requestedRow = at(requested);
    const viRow = at('vi');

    results.push({
      id: scriptId,
      slug: match.row.slug,
      scenario: match.row.scenario,
      scenario_label_vi: match.row.scenario_label_vi,
      title: requestedRow.title, // theo ngôn ngữ đang chọn
      title_vi: viRow.title, // bản tiếng Việt gốc
      matched_locale: match.locale,
      exact: match.exact,
      match_in: match.match_in, // 'title' | 'body'
      excerpt: match.match_in === 'body' ? makeExcerpt(match.row.body, queryFold) : null,
    });

    results[results.length - 1].__sort = match.row.sort_order;
  }

  // Exact-first rồi sort_order.
  results.sort(
    (a, b) => Number(b.exact) - Number(a.exact) || a.__sort - b.__sort,
  );
  for (const r of results) delete r.__sort;
  return results;
}

/** Thuật ngữ gợi ý đúng dấu cho kết quả (chỉ dùng khi KHÔNG khớp chính xác). */
function suggestionFor(results, queryFold) {
  if (queryFold.length === 0) return null;
  // Ưu tiên kết quả khớp trên nhãn chính (name/term/title) — gợi ý sát ý người dùng hơn.
  const ranked = [
    ...results.items.map((r) => ({ ...r, group: 'items', prio: 0 })),
    ...results.vocabulary.map((r) => ({ ...r, group: 'vocabulary', prio: 1 })),
    ...results.scripts.map((r) => ({ ...r, group: 'scripts', prio: 2 })),
  ].filter((r) => r.match_in !== 'article' && r.match_in !== 'body');
  const pick = ranked.length > 0 ? ranked[0] : null;
  if (!pick) return null;
  if (pick.group === 'items') return { term: pick.name_vi || pick.name };
  if (pick.group === 'vocabulary') return { term: pick.term_vi || pick.term };
  return { term: pick.title_vi || pick.title };
}

/**
 * Tìm kiếm toàn bộ nội dung (pure — test trực tiếp được).
 * @param {object} db DatabaseSync đã seed
 * @param {object} opts
 * @param {string} [opts.q] từ khóa
 * @param {string} [opts.locale] locale yêu cầu (mềm → vi)
 * @param {number} [opts.limit] tối đa kết quả MỖI nhóm (mặc định 20, clamp 1..50)
 * @returns {{ locale, query, has_exact, suggestion, results: { items, vocabulary, scripts } }}
 */
export function searchContent(db, { q, locale, limit } = {}) {
  const resolved = resolveLocale(locale);
  const query = String(q ?? '').trim();
  const queryFold = normalizeFold(query);
  const queryExact = normalizeExact(query);
  const parsedLimit = Number.parseInt(limit ?? '', 10);
  const perGroup = Number.isInteger(parsedLimit)
    ? Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, parsedLimit))
    : DEFAULT_LIMIT;

  if (!queryFold) {
    return {
      locale: resolved,
      query,
      has_exact: false,
      suggestion: null,
      results: { items: [], vocabulary: [], scripts: [] },
    };
  }

  const results = {
    items: buildItems(db, queryFold, queryExact, resolved).slice(0, perGroup),
    vocabulary: buildVocabulary(db, queryFold, queryExact, resolved).slice(0, perGroup),
    scripts: buildScripts(db, queryFold, queryExact, resolved).slice(0, perGroup),
  };

  const total = results.items.length + results.vocabulary.length + results.scripts.length;
  const hasExact = results.items.some((r) => r.exact)
    || results.vocabulary.some((r) => r.exact)
    || results.scripts.some((r) => r.exact);

  return {
    locale: resolved,
    query,
    has_exact: hasExact,
    suggestion: total > 0 && !hasExact ? suggestionFor(results, queryFold) : null,
    results,
  };
}

/** Boot route search vào app (dùng chung cho dev/prod và test qua `boot`). */
export function bootSearch(app) {
  app.get('/api/content/search', (req, res) => {
    ok(
      res,
      searchContent(app.get('db'), {
        q: req.query.q,
        locale: req.query.locale,
        limit: req.query.limit,
      }),
    );
  });
}
