import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { toApiError, updateDisplayName } from '../../lib/authApi';
import { Icon } from '../icons';

/** Palette avatar — index theo hash email (màu ổn định cho cùng user, §11.3). */
const AVATAR_CLASS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

function avatarHue(email: string): number {
  let h = 0;
  for (const ch of email) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % AVATAR_CLASS.length;
}

/**
 * Auth chrome trong header (§11.3): guest → nút [Đăng nhập]; member → avatar
 * initial 32px (màu theo hash email) + dropdown: Tên hiển thị (tự sinh từ @, đổi
 * được tại chỗ — US63) · Tài khoản · Ôn tập → /my-library · Đăng xuất.
 * Escape / click ngoài đóng (giống LanguageSwitcher).
 */
export function UserMenu() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { user, openLogin, logout, setUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  if (!user) {
    return (
      <button
        type="button"
        className="btn btn--secondary btn--sm"
        data-testid="header-login"
        onClick={() => openLogin()}
      >
        {t('nav.login')}
      </button>
    );
  }

  const startEdit = () => {
    setDraft(user.displayName);
    setEditing(true);
  };

  const saveName = async () => {
    const name = draft.trim();
    if (!name) return;
    if (name.length > 40) {
      notify(t('auth.nameTooLong'), { tone: 'error' });
      return;
    }
    setSaving(true);
    try {
      const { user: updated } = await updateDisplayName(name);
      setUser(updated);
      notify(t('auth.nameSaved'));
      setEditing(false);
    } catch (err) {
      notify(toApiError(err).message || t('auth.nameFailed'), { tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        type="button"
        className="user-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('auth.avatarAria', { name: user.displayName })}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={`user-menu__avatar avatar--${AVATAR_CLASS[avatarHue(user.email)]}`}>
          {(user.displayName.trim()[0] || '?').toUpperCase()}
        </span>
        <Icon name="chevron-down" size={16} className="user-menu__caret" />
      </button>

      {open && (
        <ul className="user-menu__menu" role="menu" aria-label={t('auth.menuAccount')}>
          <li className="user-menu__item user-menu__item--name">
            <div className="user-menu__name-row">
              <span className="user-menu__name" data-testid="user-name">
                {user.displayName}
              </span>
              {!editing && (
                <button
                  type="button"
                  className="user-menu__edit"
                  aria-label={t('auth.nameEdit')}
                  data-testid="user-name-edit"
                  onClick={startEdit}
                >
                  <Icon name="edit" size={14} />
                </button>
              )}
            </div>
            {editing && (
              <div className="user-menu__edit-row">
                <input
                  ref={inputRef}
                  className="user-menu__name-input"
                  value={draft}
                  maxLength={40}
                  data-testid="user-name-input"
                  aria-label={t('auth.nameLabel')}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void saveName();
                    if (e.key === 'Escape') setEditing(false);
                  }}
                />
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={saving || !draft.trim()}
                  data-testid="user-name-save"
                  onClick={() => void saveName()}
                >
                  {t('auth.nameSave')}
                </button>
              </div>
            )}
          </li>

          <li className="user-menu__item">
            <span className="user-menu__static" aria-disabled="true">
              {t('auth.menuAccount')}
            </span>
          </li>

          <li className="user-menu__item">
            <Link
              to="/my-library"
              className="user-menu__link"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              {t('auth.menuLibrary')}
            </Link>
          </li>

          <li className="user-menu__item">
            <button
              type="button"
              className="user-menu__link user-menu__link--danger"
              role="menuitem"
              data-testid="header-logout"
              onClick={() =>
                void logout().catch(() => notify(t('auth.logoutFailed'), { tone: 'error' }))
              }
            >
              {t('auth.menuLogout')}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
