import { Ellipsis, type LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface CardAction { label: string; icon: LucideIcon; onSelect: () => void; danger?: boolean; disabled?: boolean }
const WIDTH = 188; const ROW = 38; const EDGE = 8;
/** The "..." button on a card. The browser's own popover layer handles Escape, outside clicks and clipping. */
export function CardMenu({ name, actions, className = '' }: { name: string; actions: CardAction[]; className?: string }) {
  const id = useId(); const button = useRef<HTMLButtonElement>(null); const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const place = () => {
    const b = button.current?.getBoundingClientRect(); const p = panel.current;
    if (!b || !p) return;
    const height = actions.length * ROW + 14; const below = b.bottom + 6;
    p.style.left = `${Math.max(EDGE, Math.min(b.right - WIDTH, innerWidth - WIDTH - EDGE))}px`;
    p.style.top = `${below + height > innerHeight - EDGE ? Math.max(EDGE, b.top - height - 6) : below}px`;
  };
  // The list is fixed to the window, so it would drift away from its card.
  useEffect(() => { if (!open) return; const hide = () => panel.current?.hidePopover(); addEventListener('scroll', hide, true); addEventListener('resize', hide); return () => { removeEventListener('scroll', hide, true); removeEventListener('resize', hide); }; }, [open]);
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') { panel.current?.hidePopover(); return; }
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)')]; const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === 'ArrowDown' ? at + 1 : e.key === 'ArrowUp' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? -1 : null;
    if (next === null) return;
    e.preventDefault(); items[(next + items.length) % items.length]?.focus();
  };
  return <>
    <button ref={button} type="button" className={`icon-btn pg-more ${className}`} aria-label={`More for ${name}`} title="More" aria-haspopup="menu" aria-expanded={open} popoverTarget={id}><Ellipsis size={18} /></button>
    <div ref={panel} id={id} popover="auto" className="pg-menu" style={{ width: WIDTH }} role="menu" aria-label={`More for ${name}`} onKeyDown={keys}
      onBeforeToggle={(e) => { if (e.newState === 'open') { setOpen(true); place(); } }}
      onToggle={(e) => { if (e.newState === 'closed') setOpen(false); else panel.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true }); }}>
      {open ? actions.map(({ label, icon: Icon, onSelect, danger, disabled }) => <button key={label} type="button" role="menuitem" className={danger ? 'pg-menu-danger' : undefined} disabled={disabled} onClick={() => { panel.current?.hidePopover(); button.current?.focus(); onSelect(); }}><Icon size={16} aria-hidden="true" />{label}</button>) : null}
    </div>
  </>;
}
