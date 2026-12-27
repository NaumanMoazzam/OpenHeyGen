/** Dragging projects and folders onto a folder or the trash. The menus do the same without a mouse. */
import { useState, type DragEvent } from 'react';

export type Dragged = { kind: 'projects' | 'folder'; ids: string[] };
const TYPE = 'application/x-ov-';
export const dragStart = (e: DragEvent, { kind, ids }: Dragged) => { e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData(TYPE + kind, JSON.stringify(ids)); };
function readDrag({ dataTransfer }: DragEvent): Dragged | null {
  for (const kind of ['projects', 'folder'] as const) {
    try { const ids: unknown = JSON.parse(dataTransfer.getData(TYPE + kind) || 'null'); if (Array.isArray(ids)) return { kind, ids: ids.filter((x): x is string => typeof x === 'string') }; } catch { /* Not one of ours. */ }
  }
  return null;
}
export function useDrop(onDrop: (d: Dragged) => void) {
  const [over, setOver] = useState(false);
  return { over, target: {
    onDragOver: (e: DragEvent) => { if (!e.dataTransfer.types.some((t) => t.startsWith(TYPE))) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(true); },
    onDragLeave: (e: DragEvent) => { if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setOver(false); },
    onDrop: (e: DragEvent) => { const d = readDrag(e); setOver(false); if (d) { e.preventDefault(); onDrop(d); } },
  } };
}
