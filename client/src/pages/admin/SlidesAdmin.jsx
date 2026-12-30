import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ActionButton,
  AdminPageHeader,
  ConfirmDialog,
  ImagePicker,
  Modal,
  Notice,
  Spinner,
  StatusPill,
  Toggle,
} from '../../components/admin/AdminUI.jsx';
import SafeImage from '../../components/SafeImage.jsx';
import { api } from '../../lib/api.js';

const EMPTY_FORM = { title: '', caption: '', imageAlt: '', isActive: true };

export default function SlidesAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api('/admin/slides');
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Slides could not be loaded.');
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
    setFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ title: item.title || '', caption: item.caption || '', imageAlt: item.imageAlt || '', isActive: Boolean(item.isActive) });
    setFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (form.title.trim().length < 2) {
      setFormError('Add a title for the slide.');
      return;
    }
    if (!editing && !file) {
      setFormError('Choose an image for the new slide.');
      return;
    }
    setSaving(true);
    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('caption', form.caption);
      data.append('imageAlt', form.imageAlt);
      data.append('isActive', String(form.isActive));
      if (file) data.append('image', file);
      const res = await api(editing ? `/admin/slides/${editing.id}` : '/admin/slides', {
        method: editing ? 'PUT' : 'POST',
        body: data,
      });
      setItems((current) =>
        editing ? current.map((item) => (item.id === editing.id ? res.data : item)) : [...current, res.data],
      );
      setModalOpen(false);
      setNotice({ type: 'success', text: editing ? 'Slide updated.' : 'New slide added to the slider.' });
    } catch (err) {
      setFormError(err.message || 'The slide could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await api(`/admin/slides/${item.id}/status`, {
        method: 'PATCH',
        body: { isActive: !item.isActive },
      });
      setItems((current) => current.map((row) => (row.id === item.id ? res.data : row)));
      setNotice({ type: 'success', text: res.data.isActive ? 'Slide enabled.' : 'Slide disabled.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The slide could not be updated.' });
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
      const res = await api('/admin/slides/reorder', { method: 'PUT', body: { ids: next.map((item) => item.id) } });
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
      await api(`/admin/slides/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      setNotice({ type: 'success', text: 'Slide deleted.' });
      setDeleteTarget(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The slide could not be deleted.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Homepage"
        title="Sliding posters"
        description="These posters fill the large left column of the homepage. Upload, replace, reorder, enable or disable them. Inactive posters stay hidden from the website."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
            Add poster
          </button>
        }
      />

      <div className="mb-6 rounded-2xl border border-green-900/10 bg-green-50 px-4 py-3.5 text-[12.5px] leading-6 text-green-800">
        <span className="font-semibold">Image guidance:</span> use landscape JPG, PNG or WebP posters or banners, at
        least 1200px wide (3:2 works best). Images are resized and converted to WebP automatically. Maximum 12 MB per
        image.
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

      {loading && <Spinner label="Loading posters…" />}

      {!loading && !error && items.length === 0 && (
        <div className="admin-card flex flex-col items-center px-6 py-14 text-center">
          <p className="font-display text-2xl font-semibold">No posters yet</p>
          <p className="mt-2 max-w-sm text-sm leading-7 text-ink-soft">Add the first poster to the homepage slideshow.</p>
          <button type="button" className="btn-primary mt-6" onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
            Add poster
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="admin-card divide-y divide-green-900/10">
          {items.map((item, index) => (
            <div key={item.id} className="flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-center">
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-green-100 lg:w-[200px]">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.imageAlt || item.title}
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover"
                  fallbackLabel="Image unavailable"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-green-950/75 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-cream-50 backdrop-blur-sm">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-semibold leading-tight">{item.title}</h2>
                  {item.isActive ? <StatusPill tone="green">Active</StatusPill> : <StatusPill>Hidden</StatusPill>}
                </div>
                {item.caption && <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink-soft">{item.caption}</p>}
                {item.imageAlt && <p className="mt-1 text-[11.5px] text-ink-muted">Alt text: {item.imageAlt}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-end lg:gap-2.5 xl:flex-row xl:items-center">
                <div className="flex items-center gap-2">
                  <Toggle checked={item.isActive} onChange={() => toggleActive(item)} label={item.isActive ? `Disable ${item.title}` : `Enable ${item.title}`} />
                  <span className="text-[11.5px] font-medium text-ink-muted">{item.isActive ? 'Visible' : 'Hidden'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ActionButton label={`Move ${item.title} up`} onClick={() => move(index, -1)} disabled={index === 0}>
                    <ArrowUp size={15} aria-hidden="true" />
                  </ActionButton>
                  <ActionButton label={`Move ${item.title} down`} onClick={() => move(index, 1)} disabled={index === items.length - 1}>
                    <ArrowDown size={15} aria-hidden="true" />
                  </ActionButton>
                  <ActionButton label={`Edit ${item.title}`} onClick={() => openEdit(item)}>
                    <Pencil size={15} aria-hidden="true" />
                  </ActionButton>
                  <ActionButton label={`Delete ${item.title}`} tone="danger" onClick={() => setDeleteTarget(item)}>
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
        title={editing ? 'Edit poster' : 'Add poster'}
        description="The poster name and note are used in this admin list and for accessibility. Visitors see only the image on the homepage."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && <Notice type="error">{formError}</Notice>}
          <ImagePicker
            label="Poster image"
            currentUrl={editing?.imageUrl}
            file={file}
            onChange={setFile}
            required={!editing}
            help={editing ? 'Leave empty to keep the current image' : 'Landscape image, at least 1200px wide'}
          />
          <div>
            <label htmlFor="slide-title" className="label">Title <span className="text-accent">*</span></label>
            <input
              id="slide-title"
              className="field"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="A short name for the admin list"
              maxLength={160}
            />
          </div>
          <div>
            <label htmlFor="slide-caption" className="label">Caption or description</label>
            <textarea
              id="slide-caption"
              rows={3}
              className="field resize-y"
              value={form.caption}
              onChange={(event) => setForm((current) => ({ ...current, caption: event.target.value }))}
              placeholder="Optional note for the admin list and screen readers"
              maxLength={800}
            />
          </div>
          <div>
            <label htmlFor="slide-alt" className="label">Alternative text</label>
            <input
              id="slide-alt"
              className="field"
              value={form.imageAlt}
              onChange={(event) => setForm((current) => ({ ...current, imageAlt: event.target.value }))}
              placeholder="Describe the image for screen readers"
              maxLength={255}
            />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-green-900/10 bg-white px-4 py-3.5">
            <div>
              <p className="text-[13px] font-semibold text-green-950">Show on the homepage</p>
              <p className="mt-0.5 text-xs text-ink-muted">Disabled slides remain saved but are hidden from visitors.</p>
            </div>
            <Toggle
              checked={form.isActive}
              onChange={() => setForm((current) => ({ ...current, isActive: !current.isActive }))}
              label="Show slide on the homepage"
            />
          </div>
          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add poster'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this poster?"
        confirmLabel="Delete poster"
        onConfirm={confirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
        loading={deleting}
      >
        <p>
          “{deleteTarget?.title}” will be removed from the slideshow and its uploaded image will be deleted. This cannot be
          undone.
        </p>
      </ConfirmDialog>
    </>
  );
}
