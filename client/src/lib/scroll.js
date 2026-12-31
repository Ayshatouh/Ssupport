function stickyHeaderHeight() {
  const header = document.querySelector('header');
  return header ? Math.ceil(header.getBoundingClientRect().height) : 96;
}

export function scrollToId(id, { behavior = 'auto' } = {}) {
  const el = document.getElementById(id);
  if (!el) return false;
  const top = el.getBoundingClientRect().top + window.scrollY - stickyHeaderHeight();
  window.scrollTo({ top: Math.max(0, top), left: 0, behavior });
  return true;
}
