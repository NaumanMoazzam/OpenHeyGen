import { Button, Field, Modal, Notice } from '@openheygen/ui-theme';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../services.tsx';
import { useTask } from '../common/use-task.ts';
import { StageCard } from './stage-section.tsx';
import { wipeAll } from './wipe.ts';

const WORD = 'DELETE';
export function DangerZone() {
  const [open, setOpen] = useState(false);
  return <StageCard slim id="danger" icon={Trash2} title="Delete all local data" about="Removes every project, avatar, video, brand kit, key and setting from this browser. Files you downloaded are kept, and so is anything stored by the services you used.">
    <div><Button variant="danger" onClick={() => setOpen(true)}>Delete all data...</Button></div>
    <Modal title="Delete all local data" open={open} onClose={() => setOpen(false)} width={460}><Confirm /></Modal></StageCard>;
}
function Confirm() {
  const { store } = useApp(); const [text, setText] = useState(''); const task = useTask();
  return <form className="pg-form" onSubmit={(e) => { e.preventDefault(); if (text === WORD) void task.run(async () => { await wipeAll(store); location.hash = '#/home'; location.reload(); }); }}>
    <p>This cannot be undone. Export the projects you want to keep first.</p>
    <Field label={`Type ${WORD} to confirm`}><input className="input" autoComplete="off" autoCapitalize="characters" value={text} onChange={(e) => setText(e.target.value)} /></Field>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    <Button type="submit" variant="danger" disabled={text !== WORD || task.busy}>{task.busy ? 'Deleting...' : 'Delete everything'}</Button>
  </form>;
}
