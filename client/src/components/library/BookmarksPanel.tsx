import { useTranslation } from 'react-i18next';
import type { BookmarkItem } from '../../lib/library';
import { Icon } from '../icons';
import { EmptyState } from './EmptyState';

/**
 * Tab Kịch bản đã lưu (design §10 · US29/53): mỗi row = script + tình huống +
 * tháo bookmark (1-by-1). Tiêu đề theo ngôn ngữ đang chọn (server COALESCE về
 * vi), nhãn tình huống tiếng Việt (`scenarioLabelVi`). Nút "mở kịch bản" sẽ
 * nối khi ticket 18 có trang `/script/:slug` — ở ticket 14 chỉ quản lý 1-by-1.
 */
export function BookmarksPanel({
  items,
  onRemove,
}: {
  items: BookmarkItem[];
  onRemove: (scriptId: number) => void;
}) {
  const { t } = useTranslation();

  if (items.length === 0) return <EmptyState copyKey="bookmarks" />;

  return (
    <ul className="library-list" data-testid="library-bookmarks">
      {items.map((item) => (
        <li className="library-row" key={item.scriptId}>
          <span className="library-row__main">
            <span className="library-row__title">{item.title}</span>
            <span className="library-chip">{item.scenarioLabelVi}</span>
            <span className="library-row__phon library-row__phon--script">{item.scenario}</span>
          </span>
          <button
            type="button"
            className="library-action library-action--danger is-saved"
            aria-label={t('library.actions.removeBookmark')}
            data-testid="remove-bookmark"
            onClick={() => onRemove(item.scriptId)}
          >
            <Icon name="bookmark" size={18} />
          </button>
        </li>
      ))}
    </ul>
  );
}
