import { Modal } from '@openheygen/ui-theme';
import { Folder as FolderIcon, FolderOpen } from 'lucide-react';
import { childrenOf, inside, type Folder } from './folders.ts';

/** Every folder as one button, set in under the folder it is in. */
export function MoveDialog({ title, open, folders, moving, current, onClose, onPick }: { title: string; open: boolean; folders: Folder[]; /** The folder being moved, which cannot go into itself. */ moving?: string; current: string | null; onClose: () => void; onPick: (id: string | null) => void }) {
  const rows = (parent: string | null, depth: number): Array<{ folder: Folder; depth: number }> => childrenOf(folders, parent).flatMap((folder) => [{ folder, depth }, ...rows(folder.id, depth + 1)]);
  const row = (id: string | null, name: string, depth: number) => <li key={id ?? ''}><button type="button" disabled={id === current || Boolean(id && moving && inside(folders, id, moving))} style={{ paddingLeft: 12 + Math.min(depth, 8) * 20 }} onClick={() => onPick(id)}>{id ? <FolderIcon size={18} aria-hidden="true" /> : <FolderOpen size={18} aria-hidden="true" />}<span>{name}</span>{id === current ? <small>It is here</small> : null}</button></li>;
  return <Modal title={title} open={open} onClose={onClose} width={440}><ul className="pr-move">{row(null, 'Projects, in no folder', 0)}{rows(null, 1).map(({ folder, depth }) => row(folder.id, folder.name, depth))}</ul>
    {folders.length ? null : <p className="small muted">There are no folders yet. Make one with the folder button on the Projects page.</p>}</Modal>;
}
