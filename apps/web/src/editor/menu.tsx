import type { StubId } from '../stubs/index.ts';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface PopoverProps {
  label: string; trigger: ReactNode; className?: string; title?: string; disabled?: boolean;
  /** A list of actions with arrow-key movement, instead of a small form. */
  menu?: boolean; width?: number; children: (close: () => void) => ReactNode;
}
/** Uses the browser's own popover layer, so Escape, outside clicks and clipping inside scrolling panels are handled for us. */
export function Popover({ label, trigger, className = 'btn', title, disabled, menu, width = 220, children }: PopoverProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null); const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const place = () => {
    const b = button.current?.getBoundingClientRect(); const p = panel.current;
    if (!b || !p) return;
    const h = p.offsetHeight; const below = b.bottom + 6;
    p.style.left = `${Math.max(8, Math.min(b.left, innerWidth - width - 8))}px`;
    p.style.top = `${below + h > innerHeight - 8 ? Math.max(8, b.top - h - 6) : below}px`;
  };
  const close = () => { panel.current?.hidePopover(); button.current?.focus(); };
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!menu || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)')];
    const at = items.indexOf(document.activeElement as HTMLElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return <>
    <button ref={button} type="button" className={className} aria-label={label} title={title ?? label} aria-haspopup={menu ? 'menu' : 'dialog'} aria-expanded={open} disabled={disabled} popoverTarget={id}>{trigger}</button>
    <div ref={panel} id={id} popover="auto" className="ed-pop" style={{ width }} role={menu ? 'menu' : 'dialog'} aria-label={label} onKeyDown={arrows}
      onBeforeToggle={(e) => { if (e.newState === 'open') { setOpen(true); place(); } }}
      onToggle={(e) => {
        if (e.newState === 'closed') { setOpen(false); return; }
        place(); panel.current?.querySelector<HTMLElement>('button:not(:disabled), input, select, textarea')?.focus();
      }}>{open ? children(close) : null}</div>
  </>;
}
export function MenuItem({ icon, danger, disabled, checked, stub, onClick, children }: { icon?: ReactNode; danger?: boolean; disabled?: boolean; checked?: boolean; /** Marks an item whose part is not built yet. onClick still opens the window. */ stub?: StubId; onClick: () => void; children: ReactNode }) {
  return <button type="button" role={checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={checked} data-stub={stub} className={`ed-item ${danger ? 'danger' : ''}`} disabled={disabled} onClick={onClick}>{icon}<span>{children}</span></button>;
}
