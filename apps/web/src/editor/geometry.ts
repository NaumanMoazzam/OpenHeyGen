/** Pure drag, resize and snap maths. Everything is a fraction of the frame, 0 to 1. */
export interface Box { x: number; y: number; w: number; h: number }
export type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
export const HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
export const MIN_SIZE = 0.02;
/** At least this much stays inside the frame, so nothing can be lost off the edge. */
const KEEP = 0.02;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const round = (v: number) => Math.round(v * 1e4) / 1e4;
const keepIn = (b: Box): Box => ({ x: round(clamp(b.x, KEEP - b.w, 1 - KEEP)), y: round(clamp(b.y, KEEP - b.h, 1 - KEEP)), w: round(b.w), h: round(b.h) });

export function move(box: Box, dx: number, dy: number, snapX = 0, snapY = 0): { box: Box; guideX: boolean; guideY: boolean } {
  const next = { ...box, x: box.x + dx, y: box.y + dy };
  const guideX = Math.abs(next.x + next.w / 2 - 0.5) < snapX; const guideY = Math.abs(next.y + next.h / 2 - 0.5) < snapY;
  if (guideX) next.x = 0.5 - next.w / 2;
  if (guideY) next.y = 0.5 - next.h / 2;
  return { box: keepIn(next), guideX, guideY };
}
/** Corners keep the shape when keepRatio is on. The opposite side never moves. */
export function resize(box: Box, handle: Handle, dx: number, dy: number, keepRatio = false): Box {
  const right = box.x + box.w; const bottom = box.y + box.h;
  let w = box.w + (handle.includes('e') ? dx : handle.includes('w') ? -dx : 0);
  let h = box.h + (handle.includes('s') ? dy : handle.includes('n') ? -dy : 0);
  if (keepRatio && handle.length === 2) {
    const k = Math.max(w / box.w, h / box.h, MIN_SIZE / box.w, MIN_SIZE / box.h);
    w = box.w * k; h = box.h * k;
  }
  w = clamp(w, MIN_SIZE, 2); h = clamp(h, MIN_SIZE, 2);
  return keepIn({ x: handle.includes('w') ? right - w : box.x, y: handle.includes('n') ? bottom - h : box.y, w, h });
}
/** Largest size with the given shape that fits. */
export function fit(ratio: number, width: number, height: number): { width: number; height: number } {
  const w = Math.max(0, Math.min(width, height * ratio));
  return { width: Math.floor(w), height: Math.floor(w / ratio) };
}
/** Two digits for the minutes, for the playhead. */
export const stamp = (sec: number): string => clock(sec).padStart(5, '0');
export const clock = (sec: number): string => { const s = Math.max(0, Math.floor(sec)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
