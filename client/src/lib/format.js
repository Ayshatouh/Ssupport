export function formatDate(value, opts = {}) {
  if (!value) return '';
  const isDateOnly = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = isDateOnly ? new Date(`${value}T12:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: opts.short ? 'short' : 'long',
    year: 'numeric',
    ...(opts.weekday ? { weekday: 'long' } : {}),
  });
}

export function formatDateParts(value) {
  if (!value) return { day: '--', month: '---', year: '' };
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '---', year: '' };
  return {
    day: date.toLocaleDateString('en-GB', { day: '2-digit' }),
    month: date.toLocaleDateString('en-GB', { month: 'short' }),
    year: date.toLocaleDateString('en-GB', { year: 'numeric' }),
  };
}

export function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
}

export function excerpt(text, length = 140) {
  if (!text) return '';
  const clean = String(text).replace(/\s+/g, ' ').trim();
  return clean.length > length ? `${clean.slice(0, length - 1).trimEnd()}…` : clean;
}

export function paragraphs(text) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export function isPlaceholderCopy(text) {
  return /placeholder|pending|will be published|will appear|will be supplied|to be confirmed|will be added/i.test(
    String(text || ''),
  );
}
