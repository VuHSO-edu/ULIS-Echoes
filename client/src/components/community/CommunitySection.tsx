import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { useCommunitySuggestions } from '../../hooks/useCommunitySuggestions';
import { SuggestionCard } from './SuggestionCard';
import { SuggestBox } from './SuggestBox';
import type { Suggestion } from '../../lib/community';

/**
 * Community section (ticket 24 · §7.7) — dùng chung trên landing + trang item
 * (cùng một feed đầy đủ, quyết định sản phẩm "full feed on both").
 * - Heading + nút "+ Đề xuất bản dịch mới" (outline — primary duy nhất của
 *   trang đã ở hero §7.2); mở form = gating `suggest` (guest → popup, giữ ý định).
 * - Mỗi SuggestionCard: huy hiệu reviewed/pending (R4-F2) · upvote gated `vote`
 *   · comment collapse (mới nhất trước · "Xem thêm" 10 · viết bình luận gated `comment`).
 * - Chỉ transform/opacity cho động tác; lỗi API → block retry cục bộ (§12.3).
 */
export function CommunitySection() {
  const { t } = useTranslation();
  const { user, guard } = useAuth();
  const { notify } = useToast();
  const {
    suggestions,
    loading,
    error,
    refresh,
    toggleUpvote,
    prependSuggestion,
    patchCommentCount,
  } = useCommunitySuggestions(user);

  const [suggestOpen, setSuggestOpen] = useState(false);

  const openSuggest = () => {
    // Gating: guest → popup login + giữ ý định mở form; đăng nhập xong tự mở (US70).
    guard(() => setSuggestOpen(true), 'suggest');
  };

  const onToggleUpvote = (suggestion: Suggestion) => {
    guard(() => {
      void (async () => {
        try {
          await toggleUpvote(suggestion);
        } catch {
          notify(t('community.upvoteFailed'), { tone: 'error' });
        }
      })();
    }, 'vote');
  };

  const empty = !loading && !error && suggestions.length === 0;

  return (
    <section
      id="community"
      className="community-section"
      aria-labelledby="community-title"
      data-testid="community-section"
    >
      <div className="container">
        <div className="community-section__head">
          <h2 id="community-title" className="community-section__title">
            {t('community.title')}
          </h2>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={openSuggest}
            data-testid="community-suggest-open"
          >
            {t('community.suggestCta')}
          </button>
        </div>

        {error && (
          <div className="community-section__error" role="alert">
            <p>{t('community.error')}</p>
            <button type="button" className="btn btn--secondary" onClick={refresh}>
              {t('community.retry')}
            </button>
          </div>
        )}

        {!error && loading && (
          <div
            className="community-section__skeleton"
            role="status"
            aria-label={t('community.loading')}
          />
        )}

        {empty && <p className="community-section__empty">{t('community.empty')}</p>}

        {suggestions.length > 0 && (
          <ul className="community-list" data-testid="community-list">
            {suggestions.map((suggestion) => (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                currentUser={user}
                onToggleUpvote={onToggleUpvote}
                onCommentCount={(count) => patchCommentCount(suggestion.id, count)}
              />
            ))}
          </ul>
        )}
      </div>

      <SuggestBox
        open={suggestOpen}
        onClose={() => setSuggestOpen(false)}
        onCreate={prependSuggestion}
      />
    </section>
  );
}
