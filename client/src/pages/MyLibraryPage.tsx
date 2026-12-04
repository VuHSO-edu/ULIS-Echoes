import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/auth';

/**
 * Trang /my-library — gated (§7.7, hoàn thiện ở ticket 14).
 * Guest truy cập → mở popup login với ngữ cảnh ("để mở Ôn tập"); sau khi đăng
 * nhập xong, trang dùng được ngay (ý định được giữ — US70). Trong lúc phục hồi
 * session từ /me (status=loading) không mở popup tránh chớp màn hình.
 */
export function MyLibraryPage() {
  const { t } = useTranslation();
  const { user, status, openLogin } = useAuth();

  useEffect(() => {
    if (status !== 'ready') return;
    if (!user) openLogin('library');
  }, [status, user, openLogin]);

  return (
    <div className="container page" data-testid="my-library">
      {user ? (
        <>
          <h1>{t('pages.library')}</h1>
          <p>{t('landing.heroReveal')}</p>
        </>
      ) : (
        // Nội dung bị chặn — popup login đang dở (nội dung thật đến ở ticket 14).
        <p>{t('landing.heroReveal')}</p>
      )}
    </div>
  );
}
