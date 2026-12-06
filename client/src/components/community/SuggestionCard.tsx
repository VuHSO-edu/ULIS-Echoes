import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';
import { CommentsSection } from './CommentsSection';
import { BADGE_PENDING, BADGE_REVIEWED, type Suggestion } from '../../lib/community';
import { LANGUAGE_OPTIONS } from '../../i18n';
import type { User } from '../../lib/authApi';

interface SuggestionCardProps {
  suggestion: Suggestion;
  /** User đang đăng nhập (null = guest) — xác định owner để xóa comment. */
  currentUser: User | null;
  onToggleUpvote: (suggestion: Suggestion) => void;
  /** Cập nhật commentCount trên list sau khi tạo/xóa comment. */
  onCommentCount: (count: number) => void;
}

/** Chữ cái đầu display name làm avatar (giống §11.3 — initial, không emoji). */
function initialOf(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?';
}

/**
 * Một dòng đề xuất (wireframe §7.7):
 *   [av] Tên tác giả                 [huy hiệu reviewed/pending — role=status]
 *        "thuật ngữ" → "bản dịch"    [▲ 12]  [comment 2]
 *        └ context (nếu có) + nút Bình luận → mở/đóng CommentsSection (collapse §6.13)
 */
export function SuggestionCard({
  suggestion,
  currentUser,
  onToggleUpvote,
  onCommentCount,
}: SuggestionCardProps) {
  const { t } = useTranslation();
  const [commentsOpen, setCommentsOpen] = useState(false);

  const badge =
    suggestion.status === 'reviewed' ? BADGE_REVIEWED : BADGE_PENDING;
  const langLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === suggestion.targetLang)?.codeLabel ??
    suggestion.targetLang.toUpperCase();

  return (
    <li className="community-card" data-testid="community-card" data-status={suggestion.status}>
      <div className="community-card__head">
        <span
          className="community-card__avatar"
          aria-hidden="true"
          data-testid="community-card-avatar"
        >
          {initialOf(suggestion.author.displayName)}
        </span>
        <span className="community-card__author">{suggestion.author.displayName}</span>
        <span
          className={`community-badge community-badge--${suggestion.status}`}
          role="status"
          data-testid="community-badge"
        >
          {badge}
        </span>
      </div>

      <p className="community-card__line">
        <span className="community-card__term">“{suggestion.term}”</span>
        <span className="community-card__arrow" aria-hidden="true">
          →
        </span>
        <span className="community-card__translation">{suggestion.translation}</span>
        <span className="community-card__lang" data-testid="community-card-lang">
          {langLabel}
        </span>
      </p>

      {suggestion.context && (
        <p className="community-card__context" data-testid="community-card-context">
          {suggestion.context}
        </p>
      )}

      <div className="community-card__actions">
        <button
          type="button"
          className={`community-upvote${suggestion.upvotedByMe ? ' is-voted' : ''}`}
          aria-pressed={suggestion.upvotedByMe}
          aria-label={
            suggestion.upvotedByMe
              ? t('community.unvote')
              : t('community.upvote')
          }
          data-testid="community-upvote"
          onClick={() => onToggleUpvote(suggestion)}
        >
          <Icon name="upvote" size={16} />
          <span className="community-upvote__count">{suggestion.upvotes}</span>
        </button>

        <button
          type="button"
          className="community-comments-toggle"
          aria-expanded={commentsOpen}
          aria-controls={`community-comments-${suggestion.id}`}
          data-testid="community-comments-toggle"
          onClick={() => setCommentsOpen((open) => !open)}
        >
          <Icon name="comment" size={16} />
          <span>{t('community.commentCount', { count: suggestion.commentCount })}</span>
        </button>
      </div>

      {commentsOpen && (
        <CommentsSection
          suggestion={suggestion}
          currentUser={currentUser}
          onCommentCount={onCommentCount}
        />
      )}
    </li>
  );
}
