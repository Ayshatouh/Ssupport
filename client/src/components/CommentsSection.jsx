import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, PenLine, Send, Users, X } from 'lucide-react';
import { api, fieldErrorsFrom } from '../lib/api.js';
import { scrollToId } from '../lib/scroll.js';
import { useSite } from '../context/SiteContext.jsx';

const EMPTY_FORM = { name: '', message: '', whatsappNumber: '', website: '' };
const FIELD_IDS = { name: 'comment-name', message: 'comment-message', whatsappNumber: 'comment-whatsapp' };

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCount(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return '0';
  return Math.trunc(n).toLocaleString('en-GB');
}

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  const message = form.message.trim();
  const whatsapp = form.whatsappNumber.trim();

  if (name.length < 2) errors.name = 'Please enter your name.';
  else if (name.length > 80) errors.name = 'Name must be 80 characters or fewer.';

  if (message.length < 2) errors.message = 'Please write a comment.';
  else if (message.length > 1000) errors.message = 'Comment must be 1,000 characters or fewer.';

  if (whatsapp) {
    const digits = whatsapp.replace(/\D/g, '');
    if (!/^\+?[0-9()\-\s]+$/.test(whatsapp) || digits.length < 7 || digits.length > 15) {
      errors.whatsappNumber = 'Enter a valid WhatsApp number, or leave this field empty.';
    }
  }
  return errors;
}

function focusFirstError(errors) {
  const firstKey = Object.keys(errors).find((key) => FIELD_IDS[key]);
  if (!firstKey) return;
  window.requestAnimationFrame(() => document.getElementById(FIELD_IDS[firstKey])?.focus());
}

function CommentModal({ open, onClose, onPosted }) {
  const titleId = useId();
  const nameRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.requestAnimationFrame(() => nameRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, submitting]);

  useEffect(() => {
    if (!open) {
      setForm(EMPTY_FORM);
      setErrors({});
      setServerError('');
      setSuccess('');
      setSubmitting(false);
    }
  }, [open]);

  const setField = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
    setServerError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setServerError('');
    setSuccess('');

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstError(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api('/comments', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          message: form.message.trim(),
          whatsappNumber: form.whatsappNumber.trim(),
          website: form.website,
        },
      });
      setForm(EMPTY_FORM);
      setSuccess('Thank you for your support. Your comment is now on this page.');
      if (res.data?.id) onPosted?.(res.data);
      window.setTimeout(() => onClose(), 1600);
    } catch (err) {
      const details = fieldErrorsFrom(err);
      if (Object.keys(details).length > 0) {
        setErrors(details);
        focusFirstError(details);
        if (!Object.keys(details).some((key) => FIELD_IDS[key])) {
          setServerError(err.message || 'Your comment could not be sent.');
        }
      } else {
        setServerError(err.message || 'Your comment could not be sent. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-green-950/55 px-4 py-6 backdrop-blur-sm sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-lg overflow-hidden rounded-[24px] bg-cream-50 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-green-900/10 px-6 py-5 sm:px-7">
          <div>
            <p className="eyebrow">Supporters</p>
            <h2 id={titleId} className="mt-2 font-display text-[1.55rem] font-bold leading-tight tracking-[-0.015em] text-green-950">
              Write a comment
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-ink-soft">
              Your comment appears on this page. WhatsApp is optional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close comment form"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-green-900/10 bg-white text-ink-soft transition hover:border-green-900/30 hover:text-green-950 disabled:opacity-50"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 py-6 sm:px-7">
          {success && (
            <div
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-green-700/20 bg-green-50 px-4 py-3 text-[13px] leading-6 text-green-800"
              role="status"
            >
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>{success}</p>
            </div>
          )}

          {serverError && (
            <div
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-accent/25 bg-accent-light/60 px-4 py-3 text-[13px] leading-6 text-accent-dark"
              role="alert"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>{serverError}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="comment-name" className="label">
                Name <span className="text-accent">*</span>
              </label>
              <input
                ref={nameRef}
                id="comment-name"
                name="name"
                type="text"
                autoComplete="name"
                className={`field ${errors.name ? 'field-error' : ''}`}
                value={form.name}
                onChange={setField('name')}
                placeholder="Your full name"
                maxLength={80}
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'comment-name-error' : undefined}
              />
              {errors.name && (
                <p id="comment-name-error" className="mt-1.5 text-xs leading-5 text-accent-dark">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="comment-whatsapp" className="label">
                WhatsApp number{' '}
                <span className="font-normal normal-case tracking-normal text-ink-muted">(optional)</span>
              </label>
              <input
                id="comment-whatsapp"
                name="whatsappNumber"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className={`field ${errors.whatsappNumber ? 'field-error' : ''}`}
                value={form.whatsappNumber}
                onChange={setField('whatsappNumber')}
                placeholder="e.g. +234 800 000 0000"
                maxLength={30}
                aria-invalid={Boolean(errors.whatsappNumber)}
                aria-describedby={errors.whatsappNumber ? 'comment-whatsapp-error' : 'comment-whatsapp-help'}
              />
              {errors.whatsappNumber ? (
                <p id="comment-whatsapp-error" className="mt-1.5 text-xs leading-5 text-accent-dark">
                  {errors.whatsappNumber}
                </p>
              ) : (
                <p id="comment-whatsapp-help" className="mt-1.5 text-[11.5px] leading-5 text-ink-muted">
                  Only the campaign team can see this number. It is not shown with your comment.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="comment-message" className="label">
                Comment <span className="text-accent">*</span>
              </label>
              <textarea
                id="comment-message"
                name="message"
                rows={5}
                className={`field resize-y ${errors.message ? 'field-error' : ''}`}
                value={form.message}
                onChange={setField('message')}
                placeholder="Write your comment here"
                maxLength={1000}
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'comment-message-error' : 'comment-message-help'}
              />
              {errors.message ? (
                <p id="comment-message-error" className="mt-1.5 text-xs leading-5 text-accent-dark">
                  {errors.message}
                </p>
              ) : (
                <p id="comment-message-help" className="mt-1.5 text-right text-[11.5px] text-ink-muted">
                  {form.message.length} / 1000
                </p>
              )}
            </div>

            <div className="hidden" aria-hidden="true">
              <label htmlFor="comment-website">Website</label>
              <input
                id="comment-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={setField('website')}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary mt-6 w-full" disabled={submitting || Boolean(success)}>
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                Post comment
                <Send size={15} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>,
    document.body,
  );
}

function SupportersCountCard({ count, candidateName }) {
  return (
    <aside
      aria-label="Supporters count"
      className="relative isolate overflow-hidden rounded-[26px] border border-green-900/15 bg-green-950 px-6 py-8 text-cream-50 shadow-lift sm:px-8 sm:py-10"
    >
      <div className="absolute inset-0 bg-editorial-dots opacity-50" aria-hidden="true" />
      <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-green-700/30 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />

      <div className="relative">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-cream-50/10 text-cream-50 ring-1 ring-cream-50/15">
          <Users size={22} aria-hidden="true" />
        </span>
        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8B4AE]">Supporters</p>
        <p className="mt-3 font-display text-[3.1rem] font-bold leading-none tracking-[-0.03em] !text-cream-50 sm:text-[3.6rem]">
          {formatCount(count)}
        </p>
        <p className="mt-4 max-w-[16rem] text-[13.5px] leading-6 text-cream-200/85">
          Standing with {candidateName}.
        </p>
      </div>
    </aside>
  );
}

export default function CommentsSection() {
  const { settings } = useSite();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api('/comments');
      setComments(res.data || []);
    } catch (err) {
      setLoadError(err.message || 'Comments could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (loading) return undefined;
    if (window.location.hash !== '#comments') return undefined;
    const run = () => scrollToId('comments');
    run();
    const raf = window.requestAnimationFrame(run);
    return () => window.cancelAnimationFrame(raf);
  }, [loading]);

  const showCount = Boolean(settings.supportersCountVisible);

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="relative z-10 scroll-mt-[5.75rem] min-h-[calc(100svh-5.75rem)] border-t border-green-900/10 bg-cream-100 py-16 sm:py-20 lg:py-24"
    >
      <div className="container-shell">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Community</p>
            <h2
              id="comments-heading"
              className="mt-4 font-display text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-green-950 sm:text-[2.5rem]"
            >
              Comments
            </h2>
            <p className="mt-4 text-[15px] leading-8 text-ink-soft">
              Read messages from supporters. Click write comment to send yours.
            </p>
          </div>
          <button type="button" className="btn-primary shrink-0 self-start sm:self-auto" onClick={() => setModalOpen(true)}>
            <PenLine size={16} aria-hidden="true" />
            Write comment
          </button>
        </div>

        <div className={`mt-10 grid gap-6 lg:gap-8 ${showCount ? 'lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)] lg:items-start' : ''}`}>
          <div className="rounded-[26px] border border-green-900/10 bg-white p-5 shadow-card sm:p-6">
            <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-green-900">
              Comments
            </h3>

            {loading && (
              <div className="mt-4 space-y-3.5" role="status" aria-label="Loading comments">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="rounded-2xl border border-green-900/8 bg-cream-50 p-5">
                    <div className="h-3 w-32 animate-pulse rounded-full bg-cream-200" />
                    <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-cream-100" />
                    <div className="mt-2 h-3 w-3/4 animate-pulse rounded-full bg-cream-100" />
                  </div>
                ))}
              </div>
            )}

            {!loading && loadError && (
              <div className="mt-4 rounded-2xl border border-accent/25 bg-accent-light/60 p-4 text-sm leading-6 text-accent-dark" role="alert">
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <p>
                    {loadError}{' '}
                    <button type="button" className="font-semibold underline underline-offset-2" onClick={load}>
                      Try again
                    </button>
                  </p>
                </div>
              </div>
            )}

            {!loading && !loadError && comments.length === 0 && (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-green-900/15 bg-cream-50 px-6 py-12 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-green-100 text-green-800">
                  <MessageCircle size={19} aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-xl font-semibold text-green-950">No comments yet.</p>
                <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-soft">Be the first to write a comment.</p>
                <button type="button" className="btn-primary mt-6" onClick={() => setModalOpen(true)}>
                  <PenLine size={16} aria-hidden="true" />
                  Write comment
                </button>
              </div>
            )}

            {!loading && !loadError && comments.length > 0 && (
              <ul className="mt-4 max-h-[min(34rem,60vh)] space-y-3.5 overflow-y-auto overscroll-contain pr-1 sm:pr-2">
                {comments.map((comment) => {
                  const initial = (comment.name || 'S').trim().charAt(0).toUpperCase() || 'S';
                  return (
                    <li key={comment.id} className="rounded-2xl border border-green-900/10 bg-cream-50 p-5">
                      <article>
                        <header className="flex items-center gap-3">
                          <span
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-100 font-display text-base font-bold text-green-900"
                            aria-hidden="true"
                          >
                            {initial}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-green-950">{comment.name}</p>
                            <p className="mt-0.5 text-[11px] text-ink-muted">{formatDate(comment.createdAt)}</p>
                          </div>
                        </header>
                        <p className="mt-4 whitespace-pre-line break-words text-[14.5px] leading-7 text-ink-soft">
                          {comment.message}
                        </p>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {showCount && (settings.supportersCountManual || !loading) && (
            <SupportersCountCard
              count={settings.supportersCountManual ? settings.supportersCount : comments.length}
              candidateName={settings.candidateName}
            />
          )}
        </div>
      </div>

      <CommentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPosted={(comment) => {
          setComments((current) => {
            if (current.some((item) => item.id === comment.id)) return current;
            return [comment, ...current];
          });
        }}
      />
    </section>
  );
}
