/** Notes for the people making the video. They stay in the project and are never drawn, spoken or sent to an AI source. */
import { NOTE_LIMIT, type SceneNote } from '@openheygen/contracts';
import { Button } from '@openheygen/ui-theme';
import { StickyNote, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../services.tsx';
import { useEditor } from './context.tsx';
import { Popover } from './menu.tsx';

export function NotesButton() {
  const { project } = useEditor(); const open = project.notes?.filter((n) => !n.done).length ?? 0;
  return <Popover label={open ? `Notes, ${open} open` : 'Notes'} className="ed-mini" width={320} trigger={<><StickyNote size={16} />{open ? <span className="ed-count" aria-hidden="true">{open > 99 ? '99+' : open}</span> : null}</>}>{() => <Notes />}</Popover>;
}
function Notes() {
  const { state, project, scene, sceneIndex } = useEditor(); const { toast } = useApp(); const [text, setText] = useState('');
  const notes = project.notes ?? []; const full = notes.length >= NOTE_LIMIT.count;
  const add = () => { if (!text.trim() || full) return; state.setNotes((all) => [...all, { id: crypto.randomUUID(), sceneId: scene.id, text: text.trim(), createdAt: Date.now(), done: false }]); setText(''); };
  return <div className="ed-form">
    <h3>Notes</h3>
    <label className="field"><span className="small">New note for scene {sceneIndex + 1}</span><textarea className="input ed-note-input" maxLength={NOTE_LIMIT.chars} placeholder="Something to check or change" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); add(); } }} /></label>
    <Button block variant="primary" disabled={!text.trim() || full} onClick={add}>Add note</Button>
    {full ? <p className="small ed-bad">This project has {NOTE_LIMIT.count} notes, which is the limit. Delete some to add more.</p> : null}
    {notes.length ? <ul className="ed-notes">{project.scenes.flatMap((s, i) => notes.filter((n) => n.sceneId === s.id).map((n) => <Note key={n.id} note={n} index={i} current={s.id === scene.id} onDelete={() => { state.setNotes((all) => all.filter((x) => x.id !== n.id)); toast('Note deleted. Use undo to bring it back.'); }} />))}</ul> : null}
    <p className="small muted">Saved with this project in your browser. Notes never appear in the video and are not sent to any AI source.</p>
  </div>;
}
function Note({ note: n, index, current, onDelete }: { note: SceneNote; index: number; current: boolean; onDelete: () => void }) {
  const { state } = useEditor(); const { text, done } = n;
  return <li className={done ? 'done' : ''}>
    <input type="checkbox" aria-label={`Done: ${text}`} checked={done} onChange={(e) => { const on = e.target.checked; state.setNotes((all) => all.map((x) => (x.id === n.id ? { ...x, done: on } : x))); }} />
    <div className="ed-grow"><p>{text}</p><button type="button" className="ed-link" aria-current={current} title="Go to this scene" onClick={() => state.select(n.sceneId)}>Scene {index + 1}</button></div>
    <button type="button" className="ed-mini" aria-label={`Delete the note: ${text}`} title="Delete" onClick={onDelete}><Trash2 size={14} /></button>
  </li>;
}
