import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { FavoriteItem } from '../../lib/library';
import { Icon } from '../icons';
import { EmptyState } from './EmptyState';

/**
 * Tab Danh sách yêu thích (design §10): mỗi row = từ vựng + IPA + tên mục nguồn
 * + tháo tim (1-by-1, không batch). Tên item là link tới `/item/:slug` (đã có từ
 * ticket 08); từ hiển thị theo ngôn ngữ đang chọn (`term`/`phonetic`) + tên tiếng
 * Việt mặt trước flipcard (`term_vi`). Rỗng → EmptyState riêng tab.
 */
export function FavoritesPanel({
  items,
  onUnsave,
}: {
  items: FavoriteItem[];
  onUnsave: (vocabularyId: number) => void;
}) {
  const { t } = useTranslation();

  if (items.length === 0) return <EmptyState copyKey="favorites" />;

  return (
    <ul className="library-list" data-testid="library-favorites">
      {items.map((item) => (
        <li className="library-row" key={item.vocabularyId}>
          <span className="library-row__main">
            <span className="library-row__title">
              {item.termVi}
              <span className="library-row__lang">{item.term}</span>
            </span>
            <span className="library-row__phon">{item.phonetic}</span>
            <Link className="library-row__meta" to={`/item/${item.itemSlug}`}>
              {item.itemName}
            </Link>
          </span>
          <button
            type="button"
            className="library-action is-saved"
            aria-label={t('library.actions.unfavorite')}
            data-testid="unsave-favorite"
            onClick={() => onUnsave(item.vocabularyId)}
          >
            <Icon name="heart" size={18} />
          </button>
        </li>
      ))}
    </ul>
  );
}
