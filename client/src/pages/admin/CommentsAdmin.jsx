import { useCallback, useEffect, useState } from 'react';
import { Check, EyeOff, MessageSquare, Phone, Trash2, Users } from 'lucide-react';
import {
  ActionButton,
  AdminPageHeader,
  ConfirmDialog,
  Notice,
  Spinner,
  StatusPill,
  Toggle,
} from '../../components/admin/AdminUI.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { api } from '../../lib/api.js';

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CommentsAdmin() {
  const { settings, setSettings } = useSite();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [sectionVisible, setSectionVisible] = useState(Boolean(settings.commentsSectionVisible));
  const [sectionSaving, setSectionSaving] = useState(false);
  const [countVisible, setCountVisible] = useState(Boolean(settings.supportersCountVisible));
  const [countSaving, setCountSaving] = useState(false);
  const [countValue, setCountValue] = useState(String(settings.supportersCount ?? 0));
  const [countDirty, setCountDirty] = useState(false);
  const [countNumberSaving, setCountNumberSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const approvedCount = items.filter((item) => item.status === 'approved').length;
  const hiddenCount = items.length - approvedCount;
  const countManual = Boolean(settings.supportersCountManual);

  useEffect(() => {
    setSectionVisible(Boolean(settings.commentsSectionVisible));
    setCountVisible(Boolean(settings.supportersCountVisible));
  }, [settings.commentsSectionVisible, settings.supportersCountVisible]);

  useEffect(() => {
    if (loading || countDirty) return;
    if (countManual) {
      setCountValue(String(settings.supportersCount ?? 0));
    } else {
      setCountValue(String(approvedCount));
    }
  }, [loading, countDirty, countManual, settings.supportersCount, approvedCount]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api('/admin/comments');
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Comments could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSection = async () => {
    if (sectionSaving) return;
    const next = !sectionVisible;
    setSectionSaving(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', {
        method: 'PUT',
        body: { commentsSectionVisible: next },
      });
      setSettings(res.data);
      setSectionVisible(Boolean(res.data.commentsSectionVisible));
      setNotice({
        type: 'success',
        text: res.data.commentsSectionVisible
          ? 'The comment section is now visible on the website.'
          : 'The comment section is now hidden. Visitors cannot see it or post new comments.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The comment section setting could not be saved.' });
    } finally {
      setSectionSaving(false);
    }
  };

  const toggleCountVisible = async () => {
    if (countSaving) return;
    const next = !countVisible;
    setCountSaving(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', {
        method: 'PUT',
        body: { supportersCountVisible: next },
      });
      setSettings(res.data);
      setCountVisible(Boolean(res.data.supportersCountVisible));
      setNotice({
        type: 'success',
        text: res.data.supportersCountVisible
          ? 'The supporters count is now visible on the website.'
          : 'The supporters count is now hidden from the website.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The supporters count setting could not be saved.' });
    } finally {
      setCountSaving(false);
    }
  };

  const saveCount = async (event) => {
    event.preventDefault();
    if (countNumberSaving) return;
    setCountNumberSaving(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', {
        method: 'PUT',
        body: { supportersCount: countValue, supportersCountManual: true },
      });
      setSettings(res.data);
      setCountValue(String(res.data.supportersCount ?? 0));
      setCountDirty(false);
      setNotice({ type: 'success', text: 'Supporters count saved. The website will show this number until you reset it.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The supporters count could not be saved.' });
    } finally {
      setCountNumberSaving(false);
    }
  };

  const resetCount = async () => {
    if (countNumberSaving) return;
    setCountNumberSaving(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', {
        method: 'PUT',
        body: { supportersCountManual: false },
      });
      setSettings(res.data);
      setCountDirty(false);
      setNotice({ type: 'success', text: 'The website will now show the number of approved comments.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The supporters count could not be reset.' });
    } finally {
      setCountNumberSaving(false);
    }
  };

  const changeStatus = async (item, status) => {
    setBusyId(item.id);
    setNotice(null);
    try {
      const res = await api(`/admin/comments/${item.id}`, { method: 'PATCH', body: { status } });
      setItems((current) => current.map((row) => (row.id === item.id ? res.data : row)));
      setNotice({
        type: 'success',
        text:
          status === 'approved'
            ? `The comment from ${item.name} is now approved and visible on the website.`
            : `The comment from ${item.name} is now hidden from the website.`,
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The comment could not be updated.' });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      await api(`/admin/comments/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      setNotice({ type: 'success', text: 'Comment deleted permanently.' });
      setDeleteTarget(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The comment could not be deleted.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Community"
        title="Comments"
        description="New comments are hidden until you approve them. Approve a comment to show it on the website, or hide an approved comment to remove it from public view without deleting it."
      />

      {notice && (
        <Notice type={notice.type} onClose={() => setNotice(null)} className="mb-5">
          {notice.text}
        </Notice>
      )}

      <section className="admin-card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-green-100 text-green-800">
            <MessageSquare size={19} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold leading-tight">Comment section visibility</h2>
            <p className="mt-1.5 max-w-xl text-[12.5px] leading-6 text-ink-soft">
              Use this switch to hide the whole comment section from the website. When hidden, visitors cannot see the
              section or post new comments. Saved comments stay in this list.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <Toggle
            checked={sectionVisible}
            onChange={toggleSection}
            disabled={sectionSaving}
            label={sectionVisible ? 'Hide the comment section from the website' : 'Show the comment section on the website'}
          />
          <span className="w-16 text-[12px] font-medium text-ink-muted">
            {sectionSaving ? 'Saving…' : sectionVisible ? 'Visible' : 'Hidden'}
          </span>
        </div>
      </section>

      <section className="admin-card mb-6 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-green-100 text-green-800">
              <Users size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold leading-tight">Supporters count</h2>
              <p className="mt-1.5 max-w-xl text-[12.5px] leading-6 text-ink-soft">
                A large count card beside the comments. It follows the number of approved comments unless you save a
                different figure.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Toggle
              checked={countVisible}
              onChange={toggleCountVisible}
              disabled={countSaving}
              label={countVisible ? 'Hide the supporters count from the website' : 'Show the supporters count on the website'}
            />
            <span className="w-16 text-[12px] font-medium text-ink-muted">
              {countSaving ? 'Saving…' : countVisible ? 'Visible' : 'Hidden'}
            </span>
          </div>
        </div>
        <form onSubmit={saveCount} className="mt-5 flex flex-col gap-3 border-t border-green-900/10 pt-5 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="supporters-count" className="label">
              Number to display
            </label>
            <input
              id="supporters-count"
              type="number"
              min="0"
              max="999999999"
              step="1"
              className="field"
              value={countValue}
              onChange={(event) => {
                setCountDirty(true);
                setCountValue(event.target.value);
              }}
            />
            <p className="mt-1.5 text-[11.5px] text-ink-muted">
              {countManual
                ? `Showing a custom number. There ${approvedCount === 1 ? 'is' : 'are'} ${approvedCount} approved ${approvedCount === 1 ? 'comment' : 'comments'}.`
                : `Currently the number of approved comments (${approvedCount}). Save a different number to override.`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            {countManual && (
              <button type="button" className="btn-outline" onClick={resetCount} disabled={countNumberSaving}>
                Use comment count
              </button>
            )}
            <button type="submit" className="btn-primary" disabled={countNumberSaving}>
              {countNumberSaving ? 'Saving…' : 'Save count'}
            </button>
          </div>
        </form>
      </section>

      {error && (
        <Notice type="error" className="mb-5">
          {error}{' '}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={load}>
            Try again
          </button>
        </Notice>
      )}

      {loading && <Spinner label="Loading comments…" />}

      {!loading && !error && items.length === 0 && (
        <div className="admin-card flex flex-col items-center px-6 py-14 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-green-100 text-green-800">
            <MessageSquare size={21} aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-2xl font-semibold">No comments yet</p>
          <p className="mt-2 max-w-md text-sm leading-7 text-ink-soft">
            Comments posted through the homepage form will appear here. New comments stay hidden until you approve
            them.
          </p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11.5px] text-ink-muted">
            <span>{items.length} total</span>
            <span aria-hidden="true">·</span>
            <span>{approvedCount} approved</span>
            <span aria-hidden="true">·</span>
            <span>{hiddenCount} hidden</span>
          </div>

          <div className="admin-card divide-y divide-green-900/10">
            {items.map((item) => {
              const initial = (item.name || 'S').trim().charAt(0).toUpperCase() || 'S';
              const approved = item.status === 'approved';
              const busy = busyId === item.id || deleting;
              return (
                <article key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-green-100 font-display text-lg font-bold text-green-900"
                    aria-hidden="true"
                  >
                    {initial}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-sans text-[15px] font-bold leading-snug text-green-950">{item.name}</h2>
                      {approved ? <StatusPill tone="green">Approved</StatusPill> : <StatusPill tone="amber">Hidden</StatusPill>}
                    </div>
                    <p className="mt-1 text-[11.5px] text-ink-muted">{formatDateTime(item.createdAt)}</p>
                    <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-ink-soft">{item.message}</p>
                    <p className="mt-3 inline-flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                      <Phone size={13} aria-hidden="true" />
                      <span>
                        <span className="font-semibold text-green-900">WhatsApp:</span>{' '}
                        {item.whatsappNumber || 'Not provided'}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch lg:flex-row lg:items-center">
                    {approved ? (
                      <button
                        type="button"
                        onClick={() => changeStatus(item, 'hidden')}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-green-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:border-green-900/40 hover:text-green-950 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <EyeOff size={14} aria-hidden="true" />
                        Hide
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => changeStatus(item, 'approved')}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-transparent bg-green-900 px-3.5 py-2 text-xs font-semibold text-cream-50 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check size={14} aria-hidden="true" />
                        Approve
                      </button>
                    )}
                    <ActionButton
                      label={`Delete comment from ${item.name}`}
                      tone="danger"
                      onClick={() => setDeleteTarget(item)}
                      disabled={busy}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </ActionButton>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this comment?"
        confirmLabel="Delete comment"
        onConfirm={confirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
        loading={deleting}
      >
        <p>
          The comment from “{deleteTarget?.name}” will be permanently deleted. This cannot be undone.
        </p>
      </ConfirmDialog>
    </>
  );
}
