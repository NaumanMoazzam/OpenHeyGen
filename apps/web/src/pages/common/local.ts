/** Small lists that only this browser needs, kept beside the projects. Every read is checked, because anything can end up in storage. */
import { useMemo, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
export function localValue<T>(key: string, read: (raw: unknown) => T) {
  const raw = () => localStorage.getItem(key) ?? '';
  const parse = (text: string): T => { try { return read(JSON.parse(text || 'null')); } catch { return read(null); } };
  const subscribe = (f: () => void) => { listeners.add(f); addEventListener('storage', f); return () => { listeners.delete(f); removeEventListener('storage', f); }; };
  return {
    get: () => parse(raw()),
    set(value: T) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { throw new Error('Your browser is out of storage space. Delete something you no longer need, then try again.'); }
      for (const f of [...listeners]) f();
    },
    use(): T { const text = useSyncExternalStore(subscribe, raw); return useMemo(() => parse(text), [text]); },
  };
}
export type Item = Record<string, unknown>;
export const items = (raw: unknown): Item[] => (Array.isArray(raw) ? raw.filter((x): x is Item => typeof x === 'object' && x !== null && !Array.isArray(x)) : []);
/** One line of plain text. Control characters and the ones that turn text around are dropped, so a name always looks like what it is. */
export const line = (raw: unknown, max: number): string => (typeof raw === 'string' ? raw.slice(0, max * 4).replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim() : '');
export const key = (raw: unknown): string => (typeof raw === 'string' && raw.length <= 200 ? raw : '');
export const when = (raw: unknown): number => (typeof raw === 'number' && raw >= 0 && raw <= 1e14 ? raw : 0);
