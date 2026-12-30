import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ActionButton,
  AdminPageHeader,
  ConfirmDialog,
  Modal,
  Notice,
  Spinner,
  StatusPill,
  Toggle,
} from '../../components/admin/AdminUI.jsx';
import { api } from '../../lib/api.js';

const EMPTY_FORM = { heading: '', description: '', isPlaceholder: false, isActive: true };

export default function CampaignInfoAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api('/admin/info-blocks');
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Campaign information could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      heading: item.heading || '',
      description: item.description || '',
      isPlaceholder: Boolean(item.isPlaceholder),
      isActive: Boolean(item.isActive),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (form.heading.trim().length < 2) {
      setFormError('Add a heading.');
      return;
    }
    if (form.description.trim().length < 2) {
      setFormError('Add a short description.');
      return;
    }
    setSaving(true);
    try {
      const res = await api(editing ? `/admin/info-blocks/${editing.id}` : '/admin/info-blocks', {
        method: editing ? 'PUT' : 'POST',
        body: form,
      });
      setItems((current) =>
        editing ? current.map((item) => (item.id === editing.id ? res.data : item)) : [...current, res.data],
      );
      setModalOpen(false);
      setNotice({ type: 'success', text: editing ? 'Information block updated.' : 'Information block added.' });
    } catch (err) {
      setFormError(err.message || 'The information block could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await api(`/admin/info-blocks/${item.id}/status`, {
        method: 'PATCH',
        body: { isActive: !item.isActive },
      });
      setItems((current) => current.map((row) => (row.id === item.id ? res.data : row)));
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The block could not be updated.' });
    }
  };

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const previous = items;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    try {
      const res = await api('/admin/info-blocks/reorder', { method: 'PUT', body: { ids: next.map((item) => item.id) } });
      setItems(res.data);
    } catch (err) {
      setItems(previous);
      setNotice({ type: 'error', text: err.message || 'The new order could not be saved.' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/admin/info-blocks/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      setNotice({ type: 'success', text: 'Information block deleted.' });
      setDeleteTarget(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The block could not be deleted.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Homepage"
        title="Campaign panel"
        description="Manage the numbered points under “My Candidature” in the “Why vote for Malam Shekarau” panel beside the sliding posters. Numbers follow the display order automatically."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
            Add block
          </button>
        }
      />

      <div className="mb-6 rounded-2xl border border-green-900/10 bg-green-50 px-4 py-3.5 text-[12.5px] leading-6 text-green-800">
        <span className="font-semibold">Accuracy first:</span> keep “Placeholder content” switched on until verified
        information has been supplied. While any visible block is a placeholder, a note is shown at the bottom of the
        website panel.
      </div>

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

      {loading && <Spinner label="Loading campaign panel…" />}

      {!loading && !error && items.length === 0 && (
        <div className="admin-card flex flex-col items-center px-6 py-14 text-center">
          <p className="font-display text-2xl font-semibold">No information blocks yet</p>
          <p className="mt-2 max-w-sm text-sm leading-7 text-ink-soft">Add the points that should appear under “My Candidature”.</p>
          <button type="button" className="btn-primary mt-6" onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
            Add block
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="admin-card divide-y divide-green-900/10">
          {items.map((item, index) => (
            <div key={item.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
              <span className="w-9 shrink-0 font-display text-2xl font-semibold italic leading-none text-accent" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-sans text-[15px] font-bold leading-snug text-green-950">{item.heading}</h2>
                  {item.isPlaceholder && <StatusPill tone="amber">Placeholder</StatusPill>}
                  {!item.isActive && <StatusPill>Hidden</StatusPill>}
                </div>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{item.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end lg:flex-row lg:items-center">
                <div className="flex items-center gap-2">
                  <Toggle checked={item.isActive} onChange={() => toggleActive(item)} label={item.isActive ? `Hide ${item.heading}` : `Show ${item.heading}`} />
                  <span className="text-[11.5px] font-medium text-ink-muted">{item.isActive ? 'Visible' : 'Hidden'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ActionButton label={`Move ${item.heading} up`} onClick={() => move(index, -1)} disabled={index === 0}>
                    <ArrowUp size={15} aria-hidden="true" />
                  </ActionButton>
                  <ActionButton label={`Move ${item.heading} down`} onClick={() => move(index, 1)} disabled={index === items.length - 1}>
                    <ArrowDown size={15} aria-hidden="true" />
                  </ActionButton>
                  <ActionButton label={`Edit ${item.heading}`} onClick={() => openEdit(item)}>
                    <Pencil size={15} aria-hidden="true" />
                  </ActionButton>
                  <ActionButton label={`Delete ${item.heading}`} tone="danger" onClick={() => setDeleteTarget(item)}>
                    <Trash2 size={15} aria-hidden="true" />
                  </ActionButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit information block' : 'Add information block'}
        description="Keep each item concise so the campaign panel stays balanced beside the posters."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && <Notice type="error">{formError}</Notice>}
          <div>
            <label htmlFor="block-heading" className="label">Heading <span className="text-accent">*</span></label>
            <input
              id="block-heading"
              className="field"
              value={form.heading}
              onChange={(event) => setForm((current) => ({ ...current, heading: event.target.value }))}
              placeholder="For example: For Kano Central"
              maxLength={160}
            />
          </div>
          <div>
            <label htmlFor="block-description" className="label">Description <span className="text-accent">*</span></label>
            <textarea
              id="block-description"
              rows={4}
              className="field resize-y"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="One or two short sentences."
              maxLength={800}
            />
            <p className="mt-1.5 text-[11.5px] text-ink-muted">{form.description.length} / 800 characters</p>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-green-900/10 bg-white px-4 py-3.5">
            <div>
              <p className="text-[13px] font-semibold text-green-950">Placeholder content</p>
              <p className="mt-0.5 text-xs text-ink-muted">Turn this off once the content is verified and approved.</p>
            </div>
            <Toggle
              checked={form.isPlaceholder}
              onChange={() => setForm((current) => ({ ...current, isPlaceholder: !current.isPlaceholder }))}
              label="Mark as placeholder content"
            />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-green-900/10 bg-white px-4 py-3.5">
            <div>
              <p className="text-[13px] font-semibold text-green-950">Show on the homepage panel</p>
              <p className="mt-0.5 text-xs text-ink-muted">Hidden blocks remain saved but are not shown to visitors.</p>
            </div>
            <Toggle
              checked={form.isActive}
              onChange={() => setForm((current) => ({ ...current, isActive: !current.isActive }))}
              label="Show block on the homepage"
            />
          </div>
          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add block'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this information block?"
        confirmLabel="Delete block"
        onConfirm={confirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
        loading={deleting}
      >
        <p>“{deleteTarget?.heading}” will be removed from the homepage panel. This cannot be undone.</p>
      </ConfirmDialog>
    </>
  );
}
