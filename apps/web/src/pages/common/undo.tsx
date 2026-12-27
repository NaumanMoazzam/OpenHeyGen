import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { inItem, useKeepFocus } from './focus.ts';

interface Pending { label: string; undo: () => Promise<void>; /** Clean-up once undo is no longer possible. */ finish?: () => Promise<void>; /** Key of the item that comes back, which then gets the focus. */ key?: string }
const SHOWN_MS = 12_000;
/** The item is already gone from storage; undo puts it back. */
export function useUndo(): { offer: (p: Pending) => void; bar: ReactNode } {
  const [pending, setPending] = useState<Pending | null>(null);
  const ref = useRef<Pending | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined); const button = useRef<HTMLButtonElement>(null); const keep = useKeepFocus();
  const take = useCallback(() => { clearTimeout(timer.current); const p = ref.current; ref.current = null; setPending(null); return p; }, []);
  const settle = useCallback(() => void take()?.finish?.(), [take]);
  useEffect(() => settle, [settle]);
  const offer = useCallback((p: Pending) => {
    settle(); ref.current = p; setPending(p); keep(() => button.current);
    // Someone who got here with the keyboard would lose their place, so it waits until they move on.
    const end = () => { if (button.current?.matches(':focus-visible')) timer.current = setTimeout(end, 1000); else settle(); };
    timer.current = setTimeout(end, SHOWN_MS);
  }, [settle, keep]);
  const undo = () => { const p = take(); if (!p) return; void p.undo(); keep(() => (p.key === undefined ? null : inItem(p.key)), () => document.querySelector<HTMLElement>('main :is(a, button:not(:disabled))')); };
  return { offer, bar: <div className="pg-undo" role="status">{pending ? <div><span>{pending.label}</span><button ref={button} type="button" className="btn" onClick={undo}>Undo</button></div> : null}</div> };
}
