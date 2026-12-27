import { Check } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface PopoverProps {
  label: string; trigger: ReactNode; className?: string; title?: string; disabled?: boolean;
  /** Use menu for commands and choices, dialog for an interactive form. */
  menu?: boolean; width?: number; align?: 'start' | 'end'; children: (close: () => void) => ReactNode;
}

const focusable = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

/** Native top layer for dismissal and clipping. Follow the anchor even inside scrolling panels. */
export function Popover({ label, trigger, className = 'btn', title, disabled, menu, width = 240, align = 'start', children }: PopoverProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null); const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const last = useRef(false);
  const close = () => { panel.current?.hidePopover(); button.current?.focus({ preventScroll: true }); };
  useLayoutEffect(() => {
    const p = panel.current; const b = button.current;
    if (!open || !p || !b) return;
    const place = () => {
      if (!p.getClientRects().length) return;
      const rect = b.getBoundingClientRect();
      const below = innerHeight - rect.bottom - 14; const above = rect.top - 14;
      const up = p.scrollHeight + 2 > below && above > below;
      p.style.maxHeight = Math.max(64, Math.min(440, up ? above : below)) + 'px';
      const left = align === 'end' ? rect.right - p.offsetWidth : rect.left;
      p.style.left = Math.max(8, Math.min(left, innerWidth - p.offsetWidth - 8)) + 'px';
      const top = up ? rect.top - p.offsetHeight - 6 : rect.bottom + 6;
      p.style.top = Math.max(8, Math.min(top, innerHeight - p.offsetHeight - 8)) + 'px';
      p.dataset.placed = '';
    };
    place();
    const items = p.querySelectorAll<HTMLElement>(focusable);
    const first = last.current ? items[items.length - 1] : p.querySelector<HTMLElement>('[aria-checked=true]:not(:disabled)') ?? items[0];
    last.current = false;
    // A pointer click can flush React during beforetoggle, before the native top layer accepts focus.
    const focus = () => {
      place();
      if (!p.getClientRects().length || p.contains(document.activeElement)) return;
      first?.focus({ preventScroll: true });
      p.scrollTop = first ? Math.max(0, first.offsetTop + first.offsetHeight - p.clientHeight + 6) : 0;
    };
    const frame = requestAnimationFrame(focus);
    focus();
    const observer = new ResizeObserver(place);
    observer.observe(b); observer.observe(p);
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => {
      delete p.dataset.placed;
      cancelAnimationFrame(frame); observer.disconnect(); removeEventListener('resize', place); removeEventListener('scroll', place, true);
    };
  }, [open, align]);
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (!menu) return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(focusable)];
    const at = items.indexOf(document.activeElement as HTMLElement);
    let next: number;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') next = (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const ordered = [...items.slice(at + 1), ...items.slice(0, at + 1)];
      ordered.find((item) => item.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
      return;
    } else return;
    e.preventDefault(); items[next]?.focus();
  };
  return <>
    <button ref={button} type="button" className={className} aria-label={label} title={open ? undefined : title} aria-haspopup={menu ? 'menu' : 'dialog'}
      aria-controls={id} aria-expanded={open} disabled={disabled} popoverTarget={id}
      onKeyDown={(e) => {
        if (menu && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault(); last.current = e.key === 'ArrowUp'; panel.current?.showPopover();
        }
      }}>{trigger}</button>
    <div ref={panel} id={id} popover="auto" className="ui-popover" style={{ width }} role={menu ? 'menu' : 'dialog'} aria-label={label}
      onKeyDown={keys} onBeforeToggle={(e) => setOpen(e.newState === 'open')}
      onBlur={(e) => {
        if (e.relatedTarget && e.relatedTarget !== button.current && !e.currentTarget.contains(e.relatedTarget)) panel.current?.hidePopover();
      }}>{open ? children(close) : null}</div>
  </>;
}

interface MenuItemProps {
  'data-stub'?: string;
  icon?: ReactNode; danger?: boolean; disabled?: boolean; checked?: boolean; hint?: ReactNode; onClick: () => void; children: ReactNode;
}
export function MenuItem({ icon, danger, disabled, checked, hint, onClick, children, ...attributes }: MenuItemProps) {
  return <button type="button" role={checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={checked}
    {...attributes} className={`ui-menu-item ${danger ? 'danger' : ''}`} disabled={disabled} onClick={onClick}>
    {icon}<span>{children}{hint && <small>{hint}</small>}</span>{checked && <Check size={16} aria-hidden="true" />}
  </button>;
}
