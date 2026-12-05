import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { i18n } from '../i18n';
import { useSearch } from '../hooks/useSearch';
import { useToast } from '../lib/toast';
import { Highlight } from '../components/search/Highlight';
import { LangChip } from '../components/search/LangChip';
import type {
  SearchItemHit,
  SearchScriptHit,
  SearchVocabularyHit,
} from '../lib/search';

/**
 * Trang kết quả tìm kiếm `/search?q=...` (ticket 20 · US38/62/67 · design §9).
 * Đọc q từ URL + locale đang chọn (đổi ngôn ngữ → refetch KHÔNG reload — US26).
 * 3 nhóm Mục · Từ vựng · Kịch bản, từ khớp highlight (nền accent-tint, không đổi
 * màu chữ), chip ngôn ngữ khớp [VI] có tooltip, dòng gợi ý «phở» khi không khớp
 * chính xác. Xử lý mềm (US69): thiếu q / sai q → trạng thái rỗng rõ, không crash;
 * error có kết quả cũ → toast + giữ nguyên.
 */

/** Từ khóa gợi ý cho empty state (§9) — tên thật của 3 mục, không bịa. */
const EMPTY_SUGGESTIONS = ['Phở', 'Tết', 'Văn Miếu'];

export function SearchPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();
  const { data, loading, error, refresh } = useSearch(q, locale);
  const { notify } = useToast();

  // §9 — lỗi trong khi đã có KẾT QUẢ CŨ: toast lỗi + giữ nguyên kết quả.
  useEffect(() => {
    if (error && data) notify(t('search.error'), { tone: 'error' });
  }, [error, data, notify, t]);

  const hasQuery = q.trim().length > 0;
  const total = data
    ? data.results.items.length + data.results.vocabulary.length + data.results.scripts.length
    : 0;

  return (
    <div className="container page search-page" data-testid="search">
      <h1 className="search-page__title" data-testid="search-title">
        {hasQuery ? t('search.resultsFor', { query: q }) : t('pages.search')}
      </h1>

      {!hasQuery ? (
        <div className="search-page__empty" data-testid="search-empty-nq">
          <p>{t('search.emptyPrompt')}</p>
        </div>
      ) : error && !data ? (
        <div className="search-page__error" role="alert" data-testid="search-error">
          <p>{t('search.error')}</p>
          <button type="button" className="btn btn--secondary" onClick={refresh}>
            {t('search.retry')}
          </button>
        </div>
      ) : (
        <>
          {data && data.suggestion && (
            <p className="search-page__suggestion" data-testid="search-suggestion">
              <Link to={`/search?q=${encodeURIComponent(data.suggestion.term)}`}>
                {t('search.suggestion', { query: data.suggestion.term })}
              </Link>
            </p>
          )}

          {!data && loading && <SearchSkeleton />}

          {data && total === 0 && (
            <div className="search-page__empty" data-testid="search-empty">
              <p className="search-page__empty-title">{t('search.emptyTitle', { query: q })}</p>
              <p className="search-page__empty-hint">{t('search.emptyHint')}</p>
              <ul className="search-page__keywords">
                {EMPTY_SUGGESTIONS.map((kw) => (
                  <li key={kw}>
                    <Link
                      className="btn btn--secondary"
                      to={`/search?q=${encodeURIComponent(kw)}`}
                    >
                      {kw}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data && total > 0 && (
            <div className="search-page__groups" aria-busy={loading}>
              {data.results.items.length > 0 && (
                <SearchGroup title={t('search.groupItems')} testid="group-items">
                  {data.results.items.map((item) => (
                    <ItemRow key={item.slug} item={item} query={q} />
                  ))}
                </SearchGroup>
              )}
              {data.results.vocabulary.length > 0 && (
                <SearchGroup title={t('search.groupVocabulary')} testid="group-vocabulary">
                  {data.results.vocabulary.map((hit) => (
                    <VocabularyRow key={hit.id} hit={hit} query={q} />
                  ))}
                </SearchGroup>
              )}
              {data.results.scripts.length > 0 && (
                <SearchGroup title={t('search.groupScripts')} testid="group-scripts">
                  {data.results.scripts.map((hit) => (
                    <ScriptRow key={hit.id} hit={hit} query={q} />
                  ))}
                </SearchGroup>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SearchGroup({ title, testid, children }: { title: string; testid: string; children: React.ReactNode }) {
  return (
    <section className="search-group" aria-labelledby={testid} data-testid={testid}>
      <h2 id={testid} className="search-group__title">
        {title}
      </h2>
      <ul className="search-group__list">{children}</ul>
    </section>
  );
}

/** Dòng kết quả MỤC — "Phở — Món truyền thống (Ẩm thực)  [VI]" → /item/:slug. */
function ItemRow({ item, query }: { item: SearchItemHit; query: string }) {
  return (
    <li className="search-row" data-testid="result-item">
      <Link className="search-row__main" to={`/item/${item.slug}`}>
        <span className="search-row__name">
          <Highlight text={item.name} query={query} />
        </span>
        <span className="search-row__meta">
          {item.subgroup_label} ({item.category_label})
        </span>
      </Link>
      <LangChip locale={item.matched_locale} />
      {item.excerpt && (
        <p className="search-row__excerpt" data-testid="result-item-excerpt">
          <Highlight text={item.excerpt} query={query} />
        </p>
      )}
    </li>
  );
}

/** Dòng kết quả TỪ VỰNG — "phở · pho (EN) /fɤː/ trong «Phở»  [VI]" → mục chứa. */
function VocabularyRow({ hit, query }: { hit: SearchVocabularyHit; query: string }) {
  const { t } = useTranslation();
  const showMatched = hit.term_matched && hit.term_matched !== hit.term;
  return (
    <li className="search-row" data-testid="result-vocabulary">
      <Link className="search-row__main" to={`/item/${hit.item_slug}`}>
        <span className="search-row__name">
          <Highlight text={hit.term} query={query} />
        </span>
        {showMatched && (
          <>
            <span className="search-row__sep">·</span>
            <span className="search-row__matched">
              <Highlight text={hit.term_matched} query={query} />
            </span>
          </>
        )}
        <span className="search-row__in">
          {t('search.inItem', { name: hit.item_name })}
        </span>
        {hit.phonetic && <span className="search-row__phonetic">{hit.phonetic}</span>}
      </Link>
      <LangChip locale={hit.matched_locale} />
    </li>
  );
}

/** Dòng kết quả KỊCH BẢN — "Dẫn tour thực tế — đoạn nhắc Phở…  [VI]" → Script Library. */
function ScriptRow({ hit, query }: { hit: SearchScriptHit; query: string }) {
  return (
    <li className="search-row" data-testid="result-script">
      <Link className="search-row__main" to="/#script-library">
        <span className="search-row__name">
          <Highlight text={hit.title} query={query} />
        </span>
        {hit.excerpt && (
          <>
            <span className="search-row__sep">·</span>
            <span className="search-row__excerpt-inline">
              <Highlight text={hit.excerpt} query={query} />
            </span>
          </>
        )}
      </Link>
      <LangChip locale={hit.matched_locale} />
    </li>
  );
}

/** Loading: khung 3 nhóm (skeleton, không spinner trang — §9). */
function SearchSkeleton() {
  return (
    <div className="search-page__skeleton" data-testid="search-skeleton" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div className="search-skeleton__group" key={i}>
          <div className="search-skeleton__bar" />
          <div className="search-skeleton__row" />
          <div className="search-skeleton__row" />
        </div>
      ))}
    </div>
  );
}
