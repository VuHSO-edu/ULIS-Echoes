import { useTranslation } from 'react-i18next';
import { i18n } from '../../i18n';
import { useCatalog } from '../../hooks/useCatalog';
import { CategoryBlock } from './CategoryBlock';

/**
 * Section "Nội dung chính" (ticket 06) — đọc catalog API theo locale đang chọn,
 * hiển thị 3 khối danh mục (§7.4). Đổi ngôn ngữ → refetch nhãn + tên item theo
 * locale mới trong khi GIỮ state (tab đang chọn) — không reload trang.
 *
 * Trạng thái theo §12: loading (lần đầu) · error + retry cục bộ · dữ liệu;
 * giữ payload cũ khi đang reload (không flash, không mất state).
 */
export function MainContentSection() {
  const { t } = useTranslation();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();
  const { data, loading, error, refresh } = useCatalog(locale);

  return (
    <section className="content-section" aria-labelledby="content-title" data-testid="content-section">
      <div className="container">
        <div className="content-section__head">
          <h2 id="content-title" className="content-section__title">
            {t('content.mainTitle')}
          </h2>
        </div>

        {error && !data && (
          <div className="content-section__error" role="alert">
            <p>{t('content.error')}</p>
            <button type="button" className="btn btn--secondary" onClick={refresh}>
              {t('content.retry')}
            </button>
          </div>
        )}

        {!data && loading && (
          <p className="content-section__status" role="status">
            {t('content.loading')}
          </p>
        )}

        {data && (
          <div className="content-section__blocks" aria-busy={loading}>
            {data.categories.map((cat) => (
              <CategoryBlock key={cat.key} category={cat} locale={data.locale} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
