import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { NoteItem } from '../../lib/library';
import { Icon } from '../icons';
import { EmptyState } from './EmptyState';

/** Ghi chú tối đa 1000 ký tự — khớp server `NOTE_MAX` (ticket 13). */
export const NOTE_MAX = 1000;

/**
 * Tab Ghi chú (design §10 · US21/24): mỗi row = note + item nguồn + sửa/xóa.
 * Sửa = mở editor INLINE ngay tại row: textarea + bộ đếm ký tự (đỏ khi quá 1000)
 * + [Lưu]/[Hủy]. Validate client trước khi gọi API: trống → "Ghi chú không được
 * để trống", >1000 → "Ghi chú tối đa 1000 ký tự" (đúng message server). Lỗi API
 * giữ editor mở + báo inline; row cập nhật ngay khi lưu thành công (hook mutate).
 */
export function NotesPanel({
  items,
  onSave,
  onDelete,
}: {
  items: NoteItem[];
  onSave: (vocabularyId: number, note: string) => Promise<void>;
  onDelete: (vocabularyId: number) => void;
}) {
  const { t } = useTranslation();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Khác biệt locale/reload làm list đổi — mất row đang sửa thì đóng editor.
  useEffect(() => {
    if (editingId != null && !items.some((n) => n.vocabularyId === editingId)) {
      setEditingId(null);
      setDraft('');
      setError(null);
    }
  }, [items, editingId]);

  useEffect(() => {
    if (editingId != null) textareaRef.current?.focus();
  }, [editingId]);

  if (items.length === 0) return <EmptyState copyKey="notes" />;

  const startEdit = (item: NoteItem) => {
    setEditingId(item.vocabularyId);
    setDraft(item.note);
    setError(null);
  };

  const cancel = () => {
    setEditingId(null);
    setDraft('');
    setError(null);
  };

  const submit = async () => {
    if (editingId == null) return;
    const text = draft.trim();
    if (!text) {
      setError(t('library.note.empty'));
      return;
    }
    if (text.length > NOTE_MAX) {
      setError(t('library.note.tooLong', { max: NOTE_MAX }));
      return;
    }
    setSaving(true);
    try {
      await onSave(editingId, text);
      cancel();
    } catch {
      // Lỗi API — giữ editor + báo inline (không đánh mất nội dung đang gõ).
      setError(t('library.note.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ul className="library-list" data-testid="library-notes">
      {items.map((item) => {
        const editing = editingId === item.vocabularyId;
        const over = draft.length > NOTE_MAX;
        return (
          <li className="library-row" key={item.vocabularyId}>
            {editing ? (
              <div className="library-note-edit">
                <textarea
                  ref={textareaRef}
                  className="library-note-edit__area"
                  value={draft}
                  maxLength={NOTE_MAX}
                  aria-label={t('library.note.label')}
                  data-testid="note-input"
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (error) setError(null);
                  }}
                />
                <p className="library-note-edit__count" data-over={over}>
                  {t('library.note.count', { count: draft.length, max: NOTE_MAX })}
                </p>
                {error && (
                  <p className="library-note-edit__err" role="alert">
                    {error}
                  </p>
                )}
                <div className="library-note-edit__foot">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={cancel}
                  >
                    {t('library.actions.cancel')}
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    disabled={saving}
                    data-testid="note-save"
                    onClick={() => void submit()}
                  >
                    {t('library.actions.save')}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="library-row__main">
                  <span className="library-note__text">{item.note}</span>
                  <span className="library-row__meta library-row__meta--link">
                    {item.itemName}
                  </span>
                </span>
                <span className="library-row__actions">
                  <button
                    type="button"
                    className="library-action"
                    aria-label={t('library.actions.editNote')}
                    data-testid="note-edit"
                    onClick={() => startEdit(item)}
                  >
                    <Icon name="edit" size={18} />
                  </button>
                  <button
                    type="button"
                    className="library-action library-action--danger"
                    aria-label={t('library.actions.deleteNote')}
                    data-testid="note-delete"
                    onClick={() => onDelete(item.vocabularyId)}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
