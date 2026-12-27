import type { Project } from '@openheygen/contracts';
import { Button, EmptyState, Modal, Notice } from '@openheygen/ui-theme';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useApp, useCollection } from '../services.tsx';
import { plural, relativeTime } from './common/format.ts';
import { inItem, useKeepFocus } from './common/focus.ts';
import { ProjectCard } from './common/project-card.tsx';
import { deleteForEver, patchProjects } from './common/projects.ts';
import { Loading, Page, SearchBox } from './common/ui.tsx';
import { useTask } from './common/use-task.ts';

export default function Trash() {
  const { store, toast } = useApp(); const task = useTask(); const keep = useKeepFocus(); const [query, setQuery] = useState(''); const [asking, setAsking] = useState<Project[] | null>(null);
  const trashed = useCollection('projects')?.filter((p) => p.trashedAt).sort((a, b) => b.trashedAt! - a.trashedAt!);
  const shown = trashed?.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()));
  // The card after the one that goes, or the last one, or what an empty page offers.
  const onward = (gone: Project[]) => { const list = shown ?? []; const left = list.filter((p) => !gone.includes(p)); const next = left[Math.min(list.findIndex((p) => gone.includes(p)), left.length - 1)]; keep(() => (next ? inItem(next.id) : null), () => document.querySelector<HTMLElement>('main .empty a, main input')); };
  const restore = (p: Project) => task.run(async () => { onward([p]); await patchProjects(store, [p.id], { trashedAt: null }); toast(`Restored "${p.title}"`); });
  const remove = (list: Project[]) => task.run(async () => { setAsking(null); onward(list); await deleteForEver(store, list.map((p) => p.id)); toast(`Deleted ${plural(list.length, 'project')}`); });
  return <Page title="Trash" className="pg-lib" back={{ href: '#/projects', label: 'Back to projects' }}
    beside={trashed?.length ? <><SearchBox label="Search the trash" value={query} onChange={setQuery} /><Button variant="danger" disabled={task.busy} onClick={() => setAsking(trashed)}><Trash2 size={16} aria-hidden="true" />Empty the trash</Button></> : undefined}>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {!shown || !trashed ? <Loading /> : !trashed.length ? <EmptyState icon={<Trash2 />} title="The trash is empty" action={<a className="btn" href="#/projects">Go to projects</a>}>Projects you move to the trash wait here until you delete them yourself.</EmptyState>
      : !shown.length ? <EmptyState icon={<Trash2 />} title="Nothing matches">Try a different name.</EmptyState>
        : <ul className="lc-grid">{shown.map((p) => <ProjectCard key={p.id} project={p} openable={false} meta={`Moved here ${relativeTime(p.trashedAt!)}`}>
          <div className="lc-foot"><Button disabled={task.busy} aria-label={`Restore ${p.title}`} onClick={() => void restore(p)}><RotateCcw size={15} aria-hidden="true" />Restore</Button><Button variant="danger" disabled={task.busy} aria-label={`Delete ${p.title} for ever`} onClick={() => setAsking([p])}>Delete</Button></div></ProjectCard>)}</ul>}
    <Modal title="Delete for ever?" open={asking !== null} onClose={() => setAsking(null)} width={460}>{asking ? <>
      <p>{asking.length === 1 ? `"${asking[0]!.title}"` : `All ${plural(asking.length, 'project')} in the trash`} and the voices, scenes and pictures that nothing else uses will be deleted from this browser. This cannot be undone.</p><p className="muted">Videos you exported stay in Exported videos.</p>
      <div className="pg-row"><Button variant="danger" onClick={() => void remove(asking)}>Delete for ever</Button><Button onClick={() => setAsking(null)}>Keep</Button></div></> : null}</Modal>
  </Page>;
}
