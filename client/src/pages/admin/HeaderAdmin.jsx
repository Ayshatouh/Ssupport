import { useEffect, useState } from 'react';
import { Trash2, UploadCloud } from 'lucide-react';
import { AdminPageHeader, Notice } from '../../components/admin/AdminUI.jsx';
import SafeImage from '../../components/SafeImage.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { api } from '../../lib/api.js';

const TEXT_FIELDS = ['candidateName', 'traditionalTitle', 'party', 'partyShort', 'electionYear'];

function LogoFallback() {
  return (
    <div className="flex items-center gap-2.5" aria-hidden="true">
      <span className="flex h-10 w-7 overflow-hidden rounded-md border border-green-900/10 shadow-sm">
        <span className="flex-1 bg-green-800" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-accent" />
      </span>
      <span className="font-display text-lg font-bold tracking-[0.02em] text-green-950">APC</span>
    </div>
  );
}

export default function HeaderAdmin() {
  const { settings, setSettings } = useSite();
  const [form, setForm] = useState(() => Object.fromEntries(TEXT_FIELDS.map((key) => [key, settings[key] ?? ''])));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [portraitFile, setPortraitFile] = useState(null);
  const [portraitPreview, setPortraitPreview] = useState(null);
  const [portraitInputKey, setPortraitInputKey] = useState(0);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoInputKey, setLogoInputKey] = useState(0);
  const [uploading, setUploading] = useState('');
  const [removingLogo, setRemovingLogo] = useState(false);

  useEffect(() => {
    if (!portraitFile) {
      setPortraitPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(portraitFile);
    setPortraitPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [portraitFile]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const setField = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', { method: 'PUT', body: form });
      setSettings(res.data);
      setForm(Object.fromEntries(TEXT_FIELDS.map((key) => [key, res.data[key] ?? ''])));
      setNotice({ type: 'success', text: 'Header and banner text saved.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The text could not be saved.' });
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (key, file, kind) => {
    if (!file) return;
    setUploading(kind);
    setNotice(null);
    try {
      const data = new FormData();
      data.append('key', key);
      data.append('image', file);
      const res = await api('/admin/settings/upload', { method: 'POST', body: data });
      setSettings((current) => ({
        ...current,
        [key]: res.data.url,
        ...(key === 'portraitUrl' && (!current.portraitAlt || /placeholder/i.test(current.portraitAlt))
          ? { portraitAlt: `Photograph of ${current.candidateName}` }
          : {}),
      }));
      if (kind === 'portrait') {
        setPortraitFile(null);
        setPortraitInputKey((value) => value + 1);
        setNotice({ type: 'success', text: 'Header photograph uploaded and applied.' });
      } else {
        setLogoFile(null);
        setLogoInputKey((value) => value + 1);
        setNotice({ type: 'success', text: 'Party logo uploaded and applied to the header.' });
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The image could not be uploaded.' });
    } finally {
      setUploading('');
    }
  };

  const removeLogo = async () => {
    setRemovingLogo(true);
    setNotice(null);
    try {
      const res = await api('/admin/settings', { method: 'PUT', body: { logoUrl: '' } });
      setSettings(res.data);
      setLogoFile(null);
      setLogoInputKey((value) => value + 1);
      setNotice({ type: 'success', text: 'Party logo removed. The header now shows the APC colour mark.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'The logo could not be removed.' });
    } finally {
      setRemovingLogo(false);
    }
  };

  const shownPortrait = portraitPreview || settings.portraitUrl;
  const shownLogo = logoPreview || settings.logoUrl;

  return (
    <>
      <AdminPageHeader
        eyebrow="Homepage"
        title="Header & branding"
        description="The header follows the approved sketch: photograph on the left, candidate name and “For Senate” in the centre, and the party logo on the right. Upload approved images here."
      />

      {notice && (
        <Notice type={notice.type} onClose={() => setNotice(null)} className="mb-5">
          {notice.text}
        </Notice>
      )}

      <section className="admin-card p-5 sm:p-7">
        <p className="eyebrow">Text</p>
        <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Header & banner text</h2>
        <p className="mt-2 text-sm leading-7 text-ink-soft">
          These values appear in the public header and in the “Vote For” banner under the sliding posters.
        </p>

        <form onSubmit={handleSave} className="mt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="header-candidate-name" className="label">Candidate name</label>
              <input
                id="header-candidate-name"
                className="field"
                value={form.candidateName}
                onChange={setField('candidateName')}
                maxLength={120}
              />
            </div>
            <div>
              <label htmlFor="header-traditional-title" className="label">Traditional title</label>
              <input
                id="header-traditional-title"
                className="field"
                value={form.traditionalTitle}
                onChange={setField('traditionalTitle')}
                maxLength={120}
              />
              <p className="mt-1.5 text-[11.5px] text-ink-muted">Shown in brackets in the “Vote For” banner.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="header-election-year" className="label">Election year</label>
                <input
                  id="header-election-year"
                  className="field"
                  value={form.electionYear}
                  onChange={setField('electionYear')}
                  maxLength={4}
                  inputMode="numeric"
                />
              </div>
              <div>
                <label htmlFor="header-party-short" className="label">Party short name</label>
                <input
                  id="header-party-short"
                  className="field"
                  value={form.partyShort}
                  onChange={setField('partyShort')}
                  maxLength={12}
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="header-party" className="label">Full party name</label>
              <input
                id="header-party"
                className="field"
                value={form.party}
                onChange={setField('party')}
                maxLength={140}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" className="btn-primary shrink-0" disabled={saving || Boolean(uploading)}>
              {saving ? 'Saving…' : 'Save text'}
            </button>
          </div>
        </form>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="admin-card p-5 sm:p-7">
          <p className="eyebrow">Photograph</p>
          <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Candidate photograph</h2>
          <p className="mt-2 text-sm leading-7 text-ink-soft">
            Shown on the left side of the header. Until an official photograph is supplied, the labelled placeholder
            stays in place.
          </p>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row">
            <div className="relative aspect-[4/5] w-full max-w-[170px] shrink-0 overflow-hidden rounded-2xl border border-green-900/10 bg-green-100">
              <SafeImage
                src={shownPortrait}
                alt="Header photograph preview"
                eager
                className="h-full w-full"
                imgClassName="h-full w-full object-cover object-top"
                fallbackLabel="Photograph"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-green-950">
                {portraitFile ? portraitFile.name : 'Current header photograph'}
              </p>
              <p className="mt-1 text-xs leading-6 text-ink-muted">
                JPG, PNG or WebP · up to 12 MB. A portrait photograph works best. Uploading replaces the current image.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-green-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-green-900 transition hover:border-green-900 hover:bg-green-900 hover:text-cream-50">
                  <UploadCloud size={14} aria-hidden="true" />
                  Choose photograph
                  <input
                    key={portraitInputKey}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => setPortraitFile(event.target.files?.[0] || null)}
                  />
                </label>
                {portraitFile && (
                  <>
                    <button
                      type="button"
                      className="btn-primary !px-4 !py-2.5 !text-xs"
                      onClick={() => uploadImage('portraitUrl', portraitFile, 'portrait')}
                      disabled={Boolean(uploading)}
                    >
                      {uploading === 'portrait' ? 'Uploading…' : 'Upload photograph'}
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-ink-muted underline underline-offset-4"
                      onClick={() => setPortraitFile(null)}
                      disabled={Boolean(uploading)}
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="admin-card p-5 sm:p-7">
          <p className="eyebrow">Party logo</p>
          <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Party logo</h2>
          <p className="mt-2 text-sm leading-7 text-ink-soft">
            Shown on the right side of the header. Upload the approved APC logo. Without an upload, the header shows a
            simple APC colour mark.
          </p>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row">
            <div className="flex h-[120px] w-full max-w-[170px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-green-900/10 bg-cream-50 p-4">
              {shownLogo ? (
                <img src={shownLogo} alt="Party logo preview" className="max-h-full w-auto max-w-full object-contain" />
              ) : (
                <LogoFallback />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-green-950">
                {logoFile ? logoFile.name : settings.logoUrl ? 'Uploaded party logo in use' : 'APC colour mark in use'}
              </p>
              <p className="mt-1 text-xs leading-6 text-ink-muted">
                PNG, JPG or WebP · up to 12 MB. A logo with a transparent or white background works best.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-green-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-green-900 transition hover:border-green-900 hover:bg-green-900 hover:text-cream-50">
                  <UploadCloud size={14} aria-hidden="true" />
                  Choose logo
                  <input
                    key={logoInputKey}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => setLogoFile(event.target.files?.[0] || null)}
                  />
                </label>
                {logoFile && (
                  <>
                    <button
                      type="button"
                      className="btn-primary !px-4 !py-2.5 !text-xs"
                      onClick={() => uploadImage('logoUrl', logoFile, 'logo')}
                      disabled={Boolean(uploading) || removingLogo}
                    >
                      {uploading === 'logo' ? 'Uploading…' : 'Upload logo'}
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-ink-muted underline underline-offset-4"
                      onClick={() => setLogoFile(null)}
                      disabled={Boolean(uploading)}
                    >
                      Cancel
                    </button>
                  </>
                )}
                {!logoFile && settings.logoUrl && (
                  <button
                    type="button"
                    onClick={removeLogo}
                    disabled={Boolean(uploading) || removingLogo}
                    className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-white px-4 py-2.5 text-xs font-semibold text-accent transition hover:bg-accent hover:text-white disabled:opacity-50"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    {removingLogo ? 'Removing…' : 'Remove logo'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
