/**
 * Skeleton item (§12.1): theo shape — breadcrumb + tiêu đề + ảnh 16:9 + hàng đoạn
 * văn + hàng từ vựng (flipcard placeholder). Shimmer chạy 1.6s linear (lớp
 * `.skeleton` trong item.css; prefers-reduced-motion → tĩnh). `aria-hidden` để SR;
 * trạng thái "Đang tải mục" (role="status") do ItemPage hiện ngoài skeleton.
 */
export function ItemSkeleton() {
  return (
    <div className="item-skeleton" data-testid="item-skeleton" aria-hidden="true">
      <div className="item-skeleton__crumb">
        <span className="skeleton skeleton--bar" />
      </div>

      <div className="item-skeleton__title">
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--phon" />
      </div>

      <div className="item-skeleton__grid">
        <div className="item-skeleton__media skeleton skeleton--media" />
        <div className="item-skeleton__text" aria-hidden="true">
          <span className="skeleton skeleton--line" />
          <span className="skeleton skeleton--line" />
          <span className="skeleton skeleton--line skeleton--line-short" />
          <span className="skeleton skeleton--line" />
        </div>
      </div>

      <div className="item-skeleton__vocab">
        <span className="skeleton skeleton--vocabline" />
        <div className="item-skeleton__words">
          <span className="skeleton skeleton--card" />
          <span className="skeleton skeleton--card" />
          <span className="skeleton skeleton--card" />
        </div>
      </div>
    </div>
  );
}
