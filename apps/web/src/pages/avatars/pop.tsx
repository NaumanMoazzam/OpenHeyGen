import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

const EDGE = 8; const GAP = 6; const MIN = 220;
/** A button that opens a small window next to it. The browser's popover layer handles Escape, clicks outside and clipping. */
export function Pop({ label, trigger, className = '', width = 240, align = 'end', children }: { label: string; trigger: ReactNode; className?: string; width?: number; align?: 'start' | 'end'; children: (close: () => void) => ReactNode }) {
  const id = useId(); const button = useRef<HTMLButtonElement>(null); const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const place = () => {
    const b = button.current?.getBoundingClientRect(); const p = panel.current;
    if (!b || !p) return;
    const w = Math.min(width, innerWidth - 2 * EDGE); const below = innerHeight - b.bottom - GAP - EDGE; const up = below < MIN && b.top > below;
    Object.assign(p.style, { width: `${w}px`, left: `${Math.max(EDGE, Math.min(align === 'end' ? b.right - w : b.left, innerWidth - w - EDGE))}px`, top: up ? 'auto' : `${b.bottom + GAP}px`, bottom: up ? `${innerHeight - b.top + GAP}px` : 'auto', maxHeight: `${up ? b.top - GAP - EDGE : below}px` });
  };
  // The window is fixed, so it has to follow its button when the page moves or a phone keyboard opens.
  useEffect(() => {
    if (!open) return;
    addEventListener('scroll', place, true); addEventListener('resize', place);
    return () => { removeEventListener('scroll', place, true); removeEventListener('resize', place); };
  }, [open]);
  const close = () => { panel.current?.hidePopover(); button.current?.focus({ preventScroll: true }); };
  return <>
    <button ref={button} type="button" className={className} aria-label={label} aria-haspopup="dialog" aria-expanded={open} popoverTarget={id}>{trigger}</button>
    <div ref={panel} id={id} popover="auto" className="ppl-pop" role="dialog" aria-label={label}
      onBeforeToggle={(e) => { if (e.newState === 'open') { setOpen(true); place(); } }}
      onToggle={(e) => { if (e.newState === 'closed') setOpen(false); else panel.current?.querySelector<HTMLElement>('input, button:not(:disabled), a')?.focus({ preventScroll: true }); }}>{open ? children(close) : null}</div>
  </>;
}
