/** Once the page has loaded, all screenshots of the mode on show are fetched ahead. Those of the other mode stay lazy, and not displayed means not loaded. */
export function loadShotsAhead() {
  const fetchShown = () => document.querySelectorAll<HTMLImageElement>('[data-screen] img').forEach(img => { if (getComputedStyle(img).display !== 'none') img.loading = 'eager'; });
  const system = matchMedia('(prefers-color-scheme: dark)');
  const start = () => { fetchShown(); system.addEventListener('change', fetchShown); };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
  return () => { removeEventListener('load', start); system.removeEventListener('change', fetchShown); };
}
