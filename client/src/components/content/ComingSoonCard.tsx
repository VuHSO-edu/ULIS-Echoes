import { useTranslation } from 'react-i18next';

/**
 * Thẻ trạng thái "Sắp cập nhật" cho nhóm con chưa có dữ liệu (US10 / R3-F4):
 * cùng cấu trúc card nhưng không link, không loa, ảnh = giấy paper-2 + dòng
 * "Sắp cập nhật" chữ ink-500 (§6.7). Mỗi danh mục chỉ vẽ 1 thẻ gộp các nhóm trống.
 */
export function ComingSoonCard() {
  const { t } = useTranslation();
  return (
    <article className="card-preview card-preview--soon" data-testid="coming-soon">
      <div className="card-preview__media">
        <span className="card-preview__soon">{t('content.comingSoon')}</span>
      </div>
    </article>
  );
}
