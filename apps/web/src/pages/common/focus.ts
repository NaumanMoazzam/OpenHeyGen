import { useCallback, useEffect, useRef } from 'react';

type Find = () => HTMLElement | null | undefined;
/** The item that had the focus is gone, so the browser fell back to the page. */
const lost = () => { const e = document.activeElement; return !e || e === document.body || e.matches('main'); };
const first = (find: Find[]) => { for (const f of find) { const e = f(); if (e) return e; } return null; };
/** What can be pressed in the item with this key. */
export const inItem = (key: string, css = 'a, button:not(:disabled)'): HTMLElement | null => {
  const item = document.querySelector<HTMLElement>(`[data-key=${JSON.stringify(key)}]`);
  return item?.matches(css) ? item : item?.querySelector<HTMLElement>(css) ?? null;
};

const LOOK_MS = 40; const FIRST_MS = 600; const LOOK_FOR_MS = 1500;
/** For a job that removes the item it was started from. The list follows a moment later, so this keeps looking for a while and hands a lost focus to the first of these. The others only count when that one stays away. */
export function useKeepFocus(): (...find: Find[]) => void {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return useCallback((...find) => {
    clearTimeout(timer.current); const start = Date.now();
    const look = () => { const passed = Date.now() - start; if (lost()) first(passed < FIRST_MS ? find.slice(0, 1) : find)?.focus(); if (passed < LOOK_FOR_MS) timer.current = setTimeout(look, LOOK_MS); };
    timer.current = setTimeout(look);
  }, []);
}
/** For a field that takes the place of something for a while. Closing it gives the focus back to the button that opened it, or to `again` when that button was made anew. */
export function useFocusBack(again?: Find): void {
  const opener = useRef<Element | null>(undefined); opener.current ??= document.activeElement;
  const find = useRef(again); find.current = again;
  useEffect(() => () => { if (lost()) first([() => (opener.current instanceof HTMLElement && opener.current.isConnected && opener.current !== document.body ? opener.current : null), () => find.current?.()])?.focus(); }, []);
}
