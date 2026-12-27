import { Check } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

const EDGE = 12;
/** A button with a small list under it. The browser's own popover layer handles Escape and outside clicks. */
export function Pick({ label, className, trigger, width = 260, children }: { label: string; className: string; trigger: ReactNode; width?: number; children: (close: () => void) => ReactNode }) {
  const id = useId(); const button = useRef<HTMLButtonElement>(null); const panel = useRef<HTMLDivElement>(null); const [open, setOpen] = useState(false);
  const close = () => { panel.current?.hidePopover(); button.current?.focus(); };
  const place = () => {
    const b = button.current?.getBoundingClientRect(); const p = panel.current; if (!b || !p) return;
    const wide = Math.min(width, innerWidth - 2 * EDGE); const room = innerHeight - b.bottom - 6 - EDGE;
    Object.assign(p.style, { width: `${wide}px`, left: `${Math.max(EDGE, Math.min(b.left, innerWidth - wide - EDGE))}px`, top: `${b.bottom + 6}px`, maxHeight: `${Math.max(180, Math.min(340, room))}px` });
  };
  // The list is fixed to the window, so it would drift away from its button.
  useEffect(() => { if (!open) return; const hide = (e: Event) => { if (!panel.current?.contains(e.target as Node)) panel.current?.hidePopover(); }; addEventListener('scroll', hide, true); addEventListener('resize', hide); return () => { removeEventListener('scroll', hide, true); removeEventListener('resize', hide); }; }, [open]);
  return <><button ref={button} type="button" className={className} aria-label={label} title={label} aria-expanded={open} popoverTarget={id}>{trigger}</button>
    <div ref={panel} id={id} popover="auto" className="hm-list" role="group" aria-label={label} onBeforeToggle={(e) => { if (e.newState === 'open') { setOpen(true); place(); } }}
      onToggle={(e) => { if (e.newState === 'closed') setOpen(false); else panel.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true }); }}>{open ? children(close) : null}</div></>;
}
export function Row({ icon, title, text, on, onClick }: { icon?: ReactNode; title: string; text?: string; on?: boolean; onClick: () => void }) {
  return <button type="button" className="hm-row" aria-pressed={on} onClick={onClick}>{icon}<span><b>{title}</b>{text ? <small>{text}</small> : null}</span>{on ? <Check size={16} aria-hidden="true" /> : null}</button>;
}
