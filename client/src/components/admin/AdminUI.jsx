import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Loader2, UploadCloud, X } from 'lucide-react';

export function AdminPageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 font-display text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[2.4rem]">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-sm leading-7 text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

export function Notice({ type = 'success', children, onClose, className = '' }) {
  const isError = type === 'error';
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-6 ${
        isError ? 'border-accent/25 bg-accent-light/60 text-accent-dark' : 'border-green-700/20 bg-green-50 text-green-800'
      } ${className}`}
      role={isError ? 'alert' : 'status'}
    >
      {isError ? (
        <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message" className="shrink-0 rounded-full p-1 opacity-60 transition hover:opacity-100">
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-ink-muted" role="status">
      <Loader2 size={18} className="animate-spin text-green-700" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Modal({ open, title, description, onClose, children, maxWidth = 'lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-green-950/55 px-4 py-6 backdrop-blur-sm sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`relative my-auto w-full ${widths[maxWidth] || widths.lg} rounded-[24px] bg-cream-50 shadow-2xl`}>
        <div className="flex items-start justify-between gap-4 border-b border-green-900/10 px-6 py-5 sm:px-7">
          <div>
            <h2 className="font-display text-[1.55rem] font-bold leading-tight tracking-[-0.015em]">{title}</h2>
            {description && <p className="mt-1.5 text-[13px] leading-6 text-ink-soft">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-green-900/10 bg-white text-ink-soft transition hover:border-green-900/30 hover:text-green-950"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-6 sm:px-7">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  title = 'Delete this item?',
  children,
  confirmLabel = 'Delete',
  onConfirm,
  onClose,
  loading = false,
}) {
  return (
    <Modal open={open} title={title} onClose={onClose} maxWidth="sm">
      <div className="text-sm leading-7 text-ink-soft">{children}</div>
      <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <button type="button" className="btn-outline" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button type="button" className="btn-accent" onClick={onConfirm} disabled={loading}>
          {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-green-700' : 'bg-green-900/20'
      }`}
    >
      <span
        className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
          checked ? 'translate-x-[23px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  );
}

export function ActionButton({ label, onClick, children, tone = 'default', disabled = false, type = 'button' }) {
  const tones = {
    default: 'border-green-900/10 bg-white text-ink-soft hover:border-green-900/30 hover:text-green-950',
    danger: 'border-accent/15 bg-white text-accent hover:border-accent/40 hover:bg-accent hover:text-white',
    accent: 'border-green-900 bg-green-900 text-cream-50 hover:bg-green-800',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-35 ${tones[tone] || tones.default}`}
    >
      {children}
    </button>
  );
}

export function ImagePicker({ label = 'Image', currentUrl, file, onChange, help, required = false }) {
  const inputId = useId();
  const [preview, setPreview] = useState(file ? URL.createObjectURL(file) : null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const shown = preview || currentUrl;

  return (
    <div>
      <span className="label">
        {label} {required && <span className="text-accent">*</span>}
      </span>
      <div className="overflow-hidden rounded-2xl border border-dashed border-green-900/20 bg-white">
        <div className="flex aspect-[16/9] items-center justify-center overflow-hidden bg-green-50">
          {shown ? (
            <img src={shown} alt="Selected preview" className="h-full w-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-green-800/60">
              <UploadCloud size={28} strokeWidth={1.5} aria-hidden="true" />
              <span className="text-xs">No image selected</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 border-t border-green-900/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor={inputId}
            className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full border border-green-900/20 bg-white px-4 py-2 text-xs font-semibold text-green-900 transition hover:border-green-900 hover:bg-green-900 hover:text-cream-50"
          >
            <UploadCloud size={14} aria-hidden="true" />
            {file ? 'Choose a different image' : 'Choose image'}
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => onChange(event.target.files?.[0] || null)}
          />
          <p className="text-[11px] leading-5 text-ink-muted">{file ? file.name : help || 'JPG, PNG or WebP · up to 12 MB'}</p>
        </div>
      </div>
    </div>
  );
}

export function StatusPill({ tone = 'neutral', children }) {
  const tones = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-accent-light text-accent-dark',
    neutral: 'bg-cream-200 text-ink-soft',
    amber: 'bg-[#F6EBD8] text-[#8A5A16]',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${tones[tone] || tones.neutral}`}>
      {children}
    </span>
  );
}
