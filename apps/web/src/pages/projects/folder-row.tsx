import { Folder as FolderIcon, FolderInput, Pencil, Trash2 } from 'lucide-react';
import { CardMenu } from '../common/card-menu.tsx';
import { inItem } from '../common/focus.ts';
import { RenameForm } from '../common/ui.tsx';
import { dragStart, useDrop, type Dragged } from './drag.ts';
import type { Folder } from './folders.ts';

interface RowProps { folders: Folder[]; /** 'new' shows an empty one that waits for its name. */ naming: string | null; onName: (id: string | null) => void; onSave: (id: string, name: string) => void; onMove: (f: Folder) => void; onDelete: (f: Folder) => void; onDrop: (d: Dragged, folderId: string) => void }
export function FolderRow({ folders, naming, onName, onSave, ...rest }: RowProps) {
  if (!folders.length && naming !== 'new') return null;
  const form = (id: string, value: string) => <RenameForm label="Folder name" value={value} back={() => inItem(id, '.pg-more')} onSave={(name) => onSave(id, name)} onCancel={() => onName(null)} />;
  return <ul className="pr-folders">{naming === 'new' ? <li className="pr-folder"><FolderIcon size={20} aria-hidden="true" />{form('new', 'New folder')}</li> : null}
    {folders.map((f) => naming === f.id ? <li key={f.id} className="pr-folder"><FolderIcon size={20} aria-hidden="true" />{form(f.id, f.name)}</li> : <Pill key={f.id} folder={f} onRename={() => onName(f.id)} {...rest} />)}</ul>;
}
function Pill({ folder: f, onRename, onMove, onDelete, onDrop }: { folder: Folder; onRename: () => void } & Pick<RowProps, 'onMove' | 'onDelete' | 'onDrop'>) {
  const { over, target } = useDrop((d) => onDrop(d, f.id));
  return <li data-key={f.id} className={`pr-folder ${over ? 'pr-over' : ''}`} draggable onDragStart={(e) => dragStart(e, { kind: 'folder', ids: [f.id] })} {...target}>
    <FolderIcon size={20} aria-hidden="true" /><a href={`#/projects/${encodeURIComponent(f.id)}`} draggable={false} title={f.name}>{f.name}</a>
    <CardMenu name={f.name} actions={[
      { label: 'Rename', icon: Pencil, onSelect: onRename }, { label: 'Move', icon: FolderInput, onSelect: () => onMove(f) }, { label: 'Delete folder', icon: Trash2, danger: true, onSelect: () => onDelete(f) },
    ]} /></li>;
}
