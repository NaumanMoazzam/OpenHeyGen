/** Hash routes, because GitHub Pages cannot rewrite paths. An empty one is the public page, the app starts at home. */
import { useSyncExternalStore } from 'react';
export interface Route { page: string; id: string | null; query: URLSearchParams }
const read = () => location.hash || '#/';
export function parseRoute(hash: string): Route {
  const [path = '', q = ''] = hash.replace(/^#\/?/, '').split('?');
  const [page = '', id] = path.split('/');
  return { page: page || 'landing', id: id ? decodeURIComponent(id) : null, query: new URLSearchParams(q) };
}
export function useRoute(): Route { return parseRoute(useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, read)); }
/** go('studio/abc'), go('settings') */
export function go(path: string): void { location.hash = `#/${path}`; }
