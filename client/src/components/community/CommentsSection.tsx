import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../icons';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { toApiError } from '../../lib/api';
import {
  COMMENT_MAX,
  COMMENT_PAGE,
  createComment,
  deleteComment,
  fetchComments,
  type CommunityComment,
  type Suggestion,
} from '../../lib/community';
import type { User } from '../../lib/authApi';

interface CommentsSectionProps {
  suggestion: Suggestion;
  currentUser: User | null;
  /** Cập nhật commentCount trên list sau khi tạo/xóa (server trả count thật). */
  onCommentCount: (count: number) => void;
}

/** Chữ cái đầu name làm avatar (giống SuggestionCard). */
function initialOf(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?';
}

/**
 * Comments trên một suggestion (ticket 24 · §6.13 collapse · US64):
 * mới nhất trước, "Xem thêm" nạp 10/lần (offset), tạo ≤500 (gated `comment`),
 * xóa comment của chính mình (chỉ hiện nút với owner). Tải lần đầu 10 + hasMore.
 */
export function CommentsSection({
  suggestion,
  currentUser,
  onCommentCount,
}: CommentsSectionProps) {
  const { t } = useTranslation();
  const { guard } = useAuth();
  const { notify } = useToast();

  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = useCallback(
    (offset: number) => {
      setLoading(true);
      setError(null);
      fetchComments(suggestion.id, offset)
        .then((data) => {
          setComments((prev) => (offset === 0 ? data.comments : [...prev, ...data.comments]));
          setHasMore(data.hasMore);
          setNextOffset(data.nextOffset);
          setLoading(false);
        })
        .catch((err: unknown) => {
          setError(toApiError(err).message);
          setLoading(false);
        });
    },
    [suggestion.id],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const submit = () => {
    const text = message.trim();
    if (!text || text.length > COMMENT_MAX || sending) return;
    // Gating: guest → popup login + giữ ý định; đăng nhập xong tự gửi (US70).
    guard(() => {
      setSending(true);
      void (async () => {
        try {
          const result = await createComment(suggestion.id, text);
          // Mới nhất trước — comment vừa tạo lên đầu.
          setComments((prev) => [result.comment, ...prev]);
          setMessage('');
          onCommentCount(result.commentCount);
          notify(t('community.commentSent'));
        } catch {
          notify(t('community.commentFailed'), { tone: 'error' });
        } finally {
          setSending(false);
        }
      })();
    }, 'comment');
  };

  const remove = (commentId: number) => {
    if (deletingId != null) return;
    setDeletingId(commentId);
    void (async () => {
      try {
        const result = await deleteComment(commentId);
        setComments((prev) => prev.filter((c) => c.id !== commentId));
        onCommentCount(result.commentCount);
        notify(t('community.commentDeleted'));
      } catch {
        notify(t('community.commentDeleteFailed'), { tone: 'error' });
      } finally {
        setDeletingId(null);
      }
    })();
  };

  const over = message.length > COMMENT_MAX;
  const canSend = message.trim().length > 0 && !over && !sending;

  return (
    <div
      className="community-comments"
      id={`community-comments-${suggestion.id}`}
      data-testid="community-comments"
    >
      <h3 className="community-comments__title" id={`community-comments-title-${suggestion.id}`}>
        {t('community.commentsLabel')}
      </h3>

      {loading && (
        <p className="community-comments__status" role="status">
          {t('community.loading')}
        </p>
      )}

      {error && (
        <div className="community-comments__error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => load(0)}>
            {t('community.retry')}
          </button>
        </div>
      )}

      {!loading && !error && comments.length === 0 && (
        <p className="community-comments__empty">{t('community.commentEmpty')}</p>
      )}

      {!error && (
        <ul className="community-comments__list">
          {comments.map((comment) => {
            const isOwner = currentUser?.id === comment.author.id;
            return (
              <li key={comment.id} className="community-comment" data-testid="community-comment">
                <span className="community-comment__avatar" aria-hidden="true">
                  {initialOf(comment.author.displayName)}
                </span>
                <div className="community-comment__body">
                  <p className="community-comment__meta">
                    <span className="community-comment__author">{comment.author.displayName}</span>
                  </p>
                  <p className="community-comment__text">{comment.message}</p>
                </div>
                {isOwner && (
                  <button
                    type="button"
                    className="community-comments__delete"
                    aria-label={t('community.deleteComment')}
                    data-testid="community-comment-delete"
                    onClick={() => remove(comment.id)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!error && hasMore && (
        <button
          type="button"
          className="community-comments__more"
          data-testid="community-comments-more"
          onClick={() => nextOffset != null && load(nextOffset)}
        >
          {t('community.loadMoreComments')} · {COMMENT_PAGE}
        </button>
      )}

      <form
        className="community-comment-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="community-comment-form__label" htmlFor={`community-comment-${suggestion.id}`}>
          {t('community.commentsLabel')}
        </label>
        <textarea
          id={`community-comment-${suggestion.id}`}
          className="community-comment-form__area"
          placeholder={t('community.commentPlaceholder')}
          maxLength={COMMENT_MAX}
          value={message}
          aria-describedby={`community-comment-count-${suggestion.id}`}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          data-testid="community-comment-input"
        />
        <div className="community-comment-form__row">
          <span
            className="community-comment-form__count"
            data-over={over}
            id={`community-comment-count-${suggestion.id}`}
          >
            {t('community.commentCharCount', { count: message.length, max: COMMENT_MAX })}
          </span>
          <button
            type="submit"
            className="btn btn--secondary btn--sm"
            disabled={!canSend}
            data-testid="community-comment-submit"
          >
            {t('community.commentSend')}
          </button>
        </div>
      </form>
    </div>
  );
}
