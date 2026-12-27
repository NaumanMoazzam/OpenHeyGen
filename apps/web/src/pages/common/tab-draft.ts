import { useEffect, useState } from 'react';

/** Only restore the fields in this version of a page. Callers validate enums and nested values. */
export function readDraft<T extends object>(value: unknown, initial: T, valid?: (draft: T) => boolean): T {
  if (!value || typeof value !== 'object') return initial;
  const result = { ...initial };
  for (const key of Object.keys(initial) as Array<keyof T>) {
    const field = (value as T)[key];
    if (typeof field !== typeof initial[key] || Array.isArray(field) !== Array.isArray(initial[key])) return initial;
    result[key] = field;
  }
  return !valid || valid(result) ? result : initial;
}

/** Keep unfinished writing in this tab while visiting settings or picking media. Never store credentials here. */
export function useTabDraft<T extends object>(id: string, initial: T, valid?: (draft: T) => boolean, incoming?: Partial<T>) {
  const key = 'ov.draft.' + id;
  const [draft, setDraft] = useState<T>(() => {
    if (incoming) return { ...initial, ...incoming };
    try { return readDraft(JSON.parse(sessionStorage.getItem(key) ?? 'null'), initial, valid); }
    catch { return initial; }
  });
  useEffect(() => {
    try {
      if (draft === initial) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(draft));
    } catch { /* Keep the in-memory draft if storage is unavailable. */ }
  }, [key, draft, initial]);
  const patch = (fields: Partial<T>) => setDraft((current) => ({ ...current, ...fields }));
  const clear = () => {
    setDraft(initial);
    try { sessionStorage.removeItem(key); } catch { /* No persistent copy. */ }
  };
  return { draft, patch, clear };
}
