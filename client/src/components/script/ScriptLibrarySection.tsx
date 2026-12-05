import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { KeyboardEvent } from 'react';
import { i18n } from '../../i18n';
import { useScripts } from '../../hooks/useScripts';
import { useScriptBookmarks } from '../../hooks/useScriptBookmarks';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { downloadScript, type DownloadFormat } from '../../lib/download';
import { AudioPlayer } from './AudioPlayer';
import { ITEM_TABS } from '../item/ItemTabs';
import { Icon } from '../icons';
import type { ScriptData } from '../../lib/scripts';

/**
 * Script Library (§7.5b · §6.10 type 3 · ticket 18 · US25–26/59/61).
 * 3 tab tình huống (Dẫn tour · Bàn ăn · Giao lưu văn hóa) → bản SONG NGỮ 2 cột:
 * trái TIẾNG VIỆT gốc, phải theo ngôn ngữ đang chọn — dropdown "biến thể ngôn ngữ"
 * đổi cột phải KHÔNG reload (đổi i18n, giữ tab + cuộn, US26).
 * Controls (gating §6.1 — guest mở popup login, giữ ý định, xong tự chạy · US70):
 * - AudioPlayer phát âm mẫu tiếng Việt (`body_vi`, Web Speech placeholder).
 * - Tải PDF/Word THẬT client-side từ nội dung 2 cột đang xem (ticket 16 · US28).
 * - Bookmark → /my-library (danh sách online — không cam kết offline PWA).
 * State: skeleton khi load đầu · error + retry cục bộ · giữ payload/tab khi đổi ngôn ngữ.
 */
function paragraphs(text: string): string[] {
  return String(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function ScriptLibrarySection() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { user, guard } = useAuth();
  const locale = (i18n.resolvedLanguage || 'vi').toLowerCase();
  const { data, loading, error, refresh } = useScripts(locale);
  const { isSaved, toggle } = useScriptBookmarks(locale, user);

  // Tab tình huống đang xem — giữ khi đổi ngôn ngữ (scenario ổn định mọi locale).
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (active === null && data && data.scripts.length > 0) {
      setActive(data.scripts[0].scenario);
    }
  }, [data, active]);

  const scripts = data?.scripts ?? [];
  const activeScript = scripts.find((s) => s.scenario === active) ?? null;
  const langLabel = ITEM_TABS.find((l) => l.code === locale)?.label ?? locale.toUpperCase();

  const onDownload = (script: ScriptData, format: DownloadFormat) => {
    guard(() => {
      void (async () => {
        try {
          await downloadScript(script, locale, format, {
            viLabel: t('script.viColumn'),
            langLabel,
          });
        } catch {
          notify(t('script.downloadFailed'), { tone: 'error' });
        }
      })();
    }, 'download');
  };

  const onBookmark = (script: ScriptData) => {
    guard(() => {
      const wasSaved = isSaved(script.id);
      void (async () => {
        try {
          await toggle(script.id);
          notify(
            wasSaved ? t('script.unsavedBookmark') : t('script.savedBookmark'),
            { tone: wasSaved ? 'default' : 'success' },
          );
        } catch {
          notify(t('script.bookmarkFailed'), { tone: 'error' });
        }
      })();
    }, 'bookmark');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number, count: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + count) % count;
    const target = scripts[next];
    if (!target) return;
    setActive(target.scenario);
    document.getElementById(`script-tab-${target.scenario}`)?.focus();
  };

  const changeLang = (code: string) => {
    if (code === locale) return;
    void i18n.changeLanguage(code);
  };

  const empty = !loading && !error && scripts.length === 0;

  return (
    <section
      id="script-library"
      className="script-library"
      aria-labelledby="script-library-title"
      data-testid="script-library"
    >
      <div className="container">
        <div className="script-library__head">
          <h2 id="script-library-title" className="script-library__title">
            {t('script.title')}
          </h2>
        </div>

        {error && !data && (
          <div className="script-library__error" role="alert">
            <p>{t('script.error')}</p>
            <button type="button" className="btn btn--secondary" onClick={refresh}>
              {t('script.retry')}
            </button>
          </div>
        )}

        {!data && loading && (
          <div
            className="script-library__skeleton"
            role="status"
            aria-label={t('script.loading')}
          />
        )}

        {empty && <p className="script-library__empty">{t('content.comingSoon')}</p>}

        {scripts.length > 0 && (
          <>
            <div
              className="script-tabs"
              role="tablist"
              aria-label={t('script.situationsAria')}
              data-testid="script-tabs"
            >
              {scripts.map((script, index) => {
                const isCurrent = script.scenario === active;
                return (
                  <button
                    key={script.scenario}
                    id={`script-tab-${script.scenario}`}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-controls="script-panel"
                    className={`script-tabs__tab${isCurrent ? ' is-active' : ''}`}
                    onClick={() => setActive(script.scenario)}
                    onKeyDown={(event) => onKeyDown(event, index, scripts.length)}
                  >
                    {script.scenario_label_vi}
                  </button>
                );
              })}
            </div>

            {activeScript && (
              <div
                id="script-panel"
                role="tabpanel"
                aria-labelledby={`script-tab-${activeScript.scenario}`}
                className="script-card"
                data-testid="script-panel"
              >
                <div className="script-card__cols">
                  {/* Cột trái — tiếng Việt gốc (loa luôn đọc bản này) */}
                  <article className="script-col script-col--vi" data-testid="script-col-vi">
                    <h3 className="script-col__title">{activeScript.title_vi}</h3>
                    {paragraphs(activeScript.body_vi).map((p, i) => (
                      <p key={i} className="script-col__p">
                        {p}
                      </p>
                    ))}
                  </article>

                  {/* Cột phải — theo ngôn ngữ đang chọn, dropdown đổi không reload */}
                  <article className="script-col" data-testid="script-col-lang">
                    <div className="script-col__head">
                      <h3 className="script-col__title">{activeScript.title}</h3>
                      <label className="script-col__lang" htmlFor="script-lang-select">
                        <span className="script-col__lang-label">{t('script.language')}</span>
                        <select
                          id="script-lang-select"
                          className="script-col__lang-select"
                          value={locale}
                          onChange={(event) => changeLang(event.target.value)}
                          data-testid="script-lang-select"
                        >
                          {ITEM_TABS.map((lang) => (
                            <option key={lang.code} value={lang.code}>
                              {lang.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {paragraphs(activeScript.body).map((p, i) => (
                      <p key={i} className="script-col__p">
                        {p}
                      </p>
                    ))}
                  </article>
                </div>

                <div className="script-card__controls">
                  <AudioPlayer label={activeScript.body_vi} />
                  <div
                    className="script-card__actions"
                    role="group"
                    aria-label={t('script.downloadGroup')}
                  >
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onDownload(activeScript, 'pdf')}
                      data-testid="script-download-pdf"
                    >
                      <Icon name="download" size={16} />
                      {t('script.downloadPdf')}
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onDownload(activeScript, 'docx')}
                      data-testid="script-download-word"
                    >
                      <Icon name="download" size={16} />
                      {t('script.downloadWord')}
                    </button>
                    <button
                      type="button"
                      className={`script-card__bookmark${isSaved(activeScript.id) ? ' is-saved' : ''}`}
                      aria-label={
                        isSaved(activeScript.id) ? t('script.removeBookmark') : t('script.bookmark')
                      }
                      aria-pressed={isSaved(activeScript.id)}
                      title={
                        isSaved(activeScript.id)
                          ? t('script.removeBookmark')
                          : t('script.bookmark')
                      }
                      onClick={() => onBookmark(activeScript)}
                      data-testid="script-bookmark"
                    >
                      <Icon name="bookmark" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
