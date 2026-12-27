/** Sending a project to somebody means sending a file, because there are no accounts and no server. */
import { Button, Modal, Notice } from '@openheygen/ui-theme';
import { FileDown } from 'lucide-react';
import { download, fileName } from '../pages/common/format.ts';
import { useTask } from '../pages/common/use-task.ts';
import { exportProject } from '../pages/projects/project-file.ts';
import { useApp } from '../services.tsx';
import { useEditor } from './context.tsx';

export function ShareDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { store } = useApp(); const { state } = useEditor(); const { run, busy, error } = useTask();
  const save = () => run(async () => { const { project } = state.getSnapshot(); download(await exportProject(store, project), fileName(project.title, 'json')); return true; }).then((done) => { if (done) onClose(); });
  return <Modal title="Share project file" open={open} onClose={onClose} width={440}>
    <p>This makes a file for you to send. There are no accounts here, so nobody is invited and nothing is uploaded.</p>
    <p className="muted">The file holds the script, your notes, the pictures and voices, and the avatar's photo. Send it only to people you trust. They open it with Import on the Projects page and get their own copy.</p>
    {error ? <Notice tone="danger">{error}</Notice> : null}
    <Button block variant="primary" disabled={busy} onClick={() => void save()}><FileDown size={16} />{busy ? 'Making the file' : 'Download project file'}</Button>
  </Modal>;
}
