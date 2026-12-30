import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ActionButton,
  AdminPageHeader,
  ConfirmDialog,
  Modal,
  Notice,
  Spinner,
} from '../../components/admin/AdminUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';

const EMPTY_FORM = { name: '', username: '', password: '' };

function formatDate(value) {
  if (!value) return 'Never signed in';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Never signed in';
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function UsersAdmin() {
  const { admin: current } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api('/admin/users');
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Users could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (form.name.trim().length < 2) {
      setFormError('Enter the person’s name.');
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(form.username.trim())) {
      setFormError('Username must be 3–40 letters, numbers, dots, hyphens or underscores.');
      return;
    }
    if (form.password.length < 10) {
      setFormError('Password must be at least 10 characters, with upper, lower and a number.');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/admin/users', { method: 'POST', body: form });
      setItems((currentItems) => [...currentItems, res.data]);
      setModalOpen(false);
      setNotice({ type: 'success', text: `Account created for @${res.data.username}.` });
    } catch (err) {
      setFormError(err.message || 'The user could not be created.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((currentItems) => currentItems.filter((item) => item.id !== deleteTarget.id));
      setNotice({ type: 'success', text: `@${deleteTarget.username} has been removed.` });
      setDeleteTarget(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The user could not be deleted.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Access"
        title="Users"
        description="Add people who can sign in to this dashboard with a username and password."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
            Add user
          </button>
        }
      />

      {notice && (
        <Notice type={notice.type} onClose={() => setNotice(null)} className="mb-5">
          {notice.text}
        </Notice>
      )}
      {error && (
        <Notice type="error" className="mb-5">
          {error}{' '}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={load}>
            Try again
          </button>
        </Notice>
      )}

      {loading && <Spinner label="Loading users…" />}

      {!loading && !error && items.length === 0 && (
        <div className="admin-card flex flex-col items-center px-6 py-14 text-center">
          <p className="font-display text-2xl font-semibold">No users yet</p>
          <p className="mt-2 max-w-sm text-sm leading-7 text-ink-soft">Add the first administrator account.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="admin-card divide-y divide-green-900/10">
          {items.map((item) => {
            const isYou = item.id === current?.id;
            return (
              <div key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-green-100 font-display text-sm font-bold text-green-900">
                  {(item.name || 'U')
                    .split(/\s+/)
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[15px] font-bold text-green-950">
                    {item.name}
                    {isYou && <span className="ml-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">You</span>}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-soft">@{item.username}</p>
                  <p className="mt-1 text-[11.5px] text-ink-muted">Last sign-in: {formatDate(item.lastLoginAt)}</p>
                </div>
                <ActionButton
                  label={`Delete ${item.username}`}
                  tone="danger"
                  onClick={() => setDeleteTarget(item)}
                  disabled={isYou || items.length <= 1}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </ActionButton>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title="Add user"
        description="They will sign in with this username and password. No email is required."
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && <Notice type="error">{formError}</Notice>}
          <div>
            <label htmlFor="user-name" className="label">
              Full name <span className="text-accent">*</span>
            </label>
            <input
              id="user-name"
              className="field"
              value={form.name}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, name: event.target.value }))}
              placeholder="Campaign administrator"
              maxLength={100}
            />
          </div>
          <div>
            <label htmlFor="user-username" className="label">
              Username <span className="text-accent">*</span>
            </label>
            <input
              id="user-username"
              className="field"
              autoComplete="off"
              value={form.username}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, username: event.target.value }))}
              placeholder="e.g. aisha"
              maxLength={40}
            />
          </div>
          <div>
            <label htmlFor="user-password" className="label">
              Password <span className="text-accent">*</span>
            </label>
            <input
              id="user-password"
              type="password"
              autoComplete="new-password"
              className="field"
              value={form.password}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, password: event.target.value }))}
              placeholder="At least 10 characters"
            />
            <p className="mt-1.5 text-[11.5px] text-ink-muted">Must include uppercase, lowercase and a number.</p>
          </div>
          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Add user'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this user?"
        confirmLabel="Delete user"
        onConfirm={confirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
        loading={deleting}
      >
        <p>
          “{deleteTarget?.name}” (@{deleteTarget?.username}) will no longer be able to sign in. This cannot be undone.
        </p>
      </ConfirmDialog>
    </>
  );
}
