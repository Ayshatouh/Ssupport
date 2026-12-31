import { useCallback, useEffect, useState } from 'react';
import { AdminPageHeader, Notice, Spinner } from '../../components/admin/AdminUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { api } from '../../lib/api.js';
import { HeaderBrandingSections } from './HeaderAdmin.jsx';

const FIELDS = ['siteTitle', 'siteDescription'];

export default function SettingsAdmin() {
  const { admin } = useAuth();
  const { setSettings } = useSite();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwNotice, setPwNotice] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api('/admin/settings');
      setForm(Object.fromEntries(FIELDS.map((key) => [key, res.data[key] ?? ''])));
    } catch (err) {
      setLoadError(err.message || 'Settings could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPwNotice(null);
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setPwNotice({ type: 'error', text: 'Enter your current password and a new password.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwNotice({ type: 'error', text: 'The new password and confirmation do not match.' });
      return;
    }
    setPwSaving(true);
    try {
      await api('/admin/account/password', {
        method: 'PUT',
        body: { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwNotice({ type: 'success', text: 'Password updated. Use the new password the next time you sign in.' });
    } catch (err) {
      setPwNotice({ type: 'error', text: err.message || 'The password could not be updated.' });
    } finally {
      setPwSaving(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', { method: 'PUT', body: form });
      setSettings(res.data);
      setForm(Object.fromEntries(FIELDS.map((key) => [key, res.data[key] ?? ''])));
      setNotice({ type: 'success', text: 'Website settings saved.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Settings could not be saved.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading settings…" />;
  if (loadError || !form) {
    return (
      <Notice type="error">
        {loadError || 'Settings could not be loaded.'}{' '}
        <button type="button" className="font-semibold underline underline-offset-2" onClick={load}>
          Try again
        </button>
      </Notice>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Settings"
        title="Website settings"
        description="Header photograph, name, party logo, search details, and your password."
      />

      {notice && (
        <Notice type={notice.type} onClose={() => setNotice(null)} className="mb-5">
          {notice.text}
        </Notice>
      )}

      <div className="mb-6">
        <HeaderBrandingSections />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="admin-card p-5 sm:p-7">
          <p className="eyebrow">Search identity</p>
          <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Browser title & search description</h2>
          <div className="mt-6 grid gap-5">
            <div>
              <label htmlFor="setting-site-title" className="label">Browser title & search title</label>
              <input id="setting-site-title" className="field" value={form.siteTitle} onChange={setField('siteTitle')} maxLength={160} />
              <p className="mt-1.5 text-[11.5px] text-ink-muted">Aim for 50–60 characters for search results.</p>
            </div>
            <div>
              <label htmlFor="setting-site-description" className="label">Meta description</label>
              <textarea
                id="setting-site-description"
                rows={3}
                className="field resize-y"
                value={form.siteDescription}
                onChange={setField('siteDescription')}
                maxLength={320}
              />
              <p className="mt-1.5 text-[11.5px] text-ink-muted">
                Used by search engines and social sharing. Aim for 150–160 characters.
              </p>
            </div>
          </div>
        </section>

        <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-green-900/10 bg-white/95 p-4 shadow-lift backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-ink-muted">Changes go live on the public website as soon as you save.</p>
          <button type="submit" className="btn-primary shrink-0" disabled={saving}>
            {saving ? 'Saving…' : 'Save website settings'}
          </button>
        </div>
      </form>

      <section className="admin-card mt-6 p-5 sm:p-7">
        <p className="eyebrow">Your account</p>
        <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Change your password</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-soft">
          This updates the password for <span className="font-semibold text-green-950">@{admin?.username || 'your account'}</span>
          , the account you are signed in with. Other administrators keep their own passwords. Use at least 10
          characters with uppercase, lowercase and a number.
        </p>

        {pwNotice && (
          <Notice type={pwNotice.type} onClose={() => setPwNotice(null)} className="mt-5">
            {pwNotice.text}
          </Notice>
        )}

        <form onSubmit={handlePasswordChange} className="mt-6 grid gap-5 sm:grid-cols-3" noValidate>
          <div>
            <label htmlFor="pw-current" className="label">Current password</label>
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              className="field"
              value={pwForm.currentPassword}
              onChange={(event) => setPwForm((current) => ({ ...current, currentPassword: event.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="label">New password</label>
            <input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              className="field"
              value={pwForm.newPassword}
              onChange={(event) => setPwForm((current) => ({ ...current, newPassword: event.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="pw-confirm" className="label">Confirm new password</label>
            <input
              id="pw-confirm"
              type="password"
              autoComplete="new-password"
              className="field"
              value={pwForm.confirmPassword}
              onChange={(event) => setPwForm((current) => ({ ...current, confirmPassword: event.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-3 sm:col-span-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-6 text-ink-muted">Changing the password does not sign out this current session.</p>
            <button type="submit" className="btn-primary shrink-0" disabled={pwSaving}>
              {pwSaving ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
