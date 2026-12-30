export const BASE = (import.meta.env.BASE_URL || '/') as string;

export function readPageFromUrl(valid: string[]): string {
  let p = window.location.pathname;
  if (p.startsWith(BASE)) p = p.slice(BASE.length);
  p = p.replace(/^\/+|\/+$/g, '');
  if (!p) return 'home';
  return valid.includes(p) ? p : 'home';
}

export function pathForPage(page: string): string {
  const base = BASE.endsWith('/') ? BASE : BASE + '/';
  return page === 'home' ? base : `${base}${page}`;
}