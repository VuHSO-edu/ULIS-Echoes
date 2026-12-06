import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { toApiError } from '../lib/api';
import { useLibrary } from '../hooks/useLibrary';
import { i18n } from '../i18n';
import { LibraryTabs, type LibraryTabKey } from '../components/library/LibraryTabs';
import { FavoritesPanel } from '../components/library/FavoritesPanel';
import { NotesPanel } from '../components/library/NotesPanel';
import { BookmarksPanel } from '../components/library/BookmarksPanel';

/**
 * Trang /my-library — gated (ticket 12 + 14 · design §10):
 * - Guest truy cập (status ready) → mở popup login ngữ cảnh "library" (US70);
 *   sau đăng nhập trang fetch dữ liệu từ Library API và ở lại tab mặc định.
 * - Member → 3 tab: Danh sách yêu thích · Ghi chú · Kịch bản đã lưu. Mỗi tab liệt
 *   kê dữ liệu của chính user; quản lý 1-by-1 (bỏ yêu thích / sửa-xóa note / bỏ
 *   bookmark) cập nhật ngay qua mutation cục bộ (không refetch cả list).
 * - Truy cập CHỈ khi có mạng — không cam kết offline thật (US53).
 * - Session hết hạn giữa chừng (list trả 401) → mở lại popup login (US22).
 */
export function MyLibraryPage() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { user, status, openLogin } = useAuth();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();
  const library = useLibrary(locale, user);
  const [tab, setTab] = useState<LibraryTabKey>('favorites');

  // Gating (§7.7 · US70): guest + ready → mở popup login "library" (intent giữ —
  // trang fetch khi login xong, không mở popup lúc phục hồi session = status loading).
  useEffect(() => {
    if (status !== 'ready') return;
    if (!user) openLogin('library');
  }, [status, user, openLogin]);

  // Session hết hạn giữa chừng: tải list nhận 401 → mở lại popup login (US22).
  // Login xong → user reference đổi → useLibrary refetch (dep theo user object).
  useEffect(() => {
    if (library.unauthorized && status === 'ready') openLogin('library');
  }, [library.unauthorized, status, openLogin]);

  // Mutation lỗi → toast lý do (note lỗi hiện inline trong editor riêng).
  const handleUnsave = (id: number) => {
    library.unsaveFavorite(id).catch((err: unknown) =>
      notify(toApiError(err).message, { tone: 'error' }),
    );
  };
  const handleDeleteNote = (id: number) => {
    library.removeNote(id).catch((err: unknown) =>
      notify(toApiError(err).message, { tone: 'error' }),
    );
  };
  const handleRemoveBookmark = (id: number) => {
    library.removeBookmark(id).catch((err: unknown) =>
      notify(toApiError(err).message, { tone: 'error' }),
    );
  };

  return (
    <div className="library-page container page" data-testid="my-library">
      {user ? (
        <>
          <header className="library-page__head">
            <h1>{t('pages.library')}</h1>
            <p className="library-page__who">{user.displayName}</p>
          </header>

          {library.error && !library.data ? (
            <div className="library-page__error" role="alert">
              <p>{t('library.error')}</p>
              <button type="button" className="btn btn--secondary" onClick={library.refresh}>
                {t('library.retry')}
              </button>
            </div>
          ) : (
            <>
              <LibraryTabs tab={tab} onChange={setTab} />

              {!library.data ? (
                <div className="library-skeleton" data-testid="library-skeleton" aria-hidden="true">
                  <span className="skeleton skeleton--title" />
                  <span className="skeleton skeleton--bar" />
                  <span className="skeleton skeleton--line" />
                  <span className="skeleton skeleton--bar" />
                  <span className="skeleton skeleton--line library-skeleton__short" />
                </div>
              ) : (
                <section
                  className="library-panel"
                  role="tabpanel"
                  id="library-panel"
                  aria-labelledby={`lib-tab-${tab}`}
                  data-tab={tab}
                >
                  {tab === 'favorites' && (
                    <FavoritesPanel items={library.data.favorites} onUnsave={handleUnsave} />
                  )}
                  {tab === 'notes' && (
                    <NotesPanel
                      items={library.data.notes}
                      onSave={library.updateNote}
                      onDelete={handleDeleteNote}
                    />
                  )}
                  {tab === 'bookmarks' && (
                    <BookmarksPanel items={library.data.bookmarks} onRemove={handleRemoveBookmark} />
                  )}
                </section>
              )}
            </>
          )}
        </>
      ) : (
        // Nội dung bị chặn — popup login đang dở (guest / chưa phục hồi session).
        <p className="library-page__blocked">{t('auth.gating.library')}</p>
      )}
    </div>
  );
}
