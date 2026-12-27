import { BRAND, Notice } from '@openheygen/ui-theme';
import { ChevronRight, CircleUserRound, Clapperboard, Video } from 'lucide-react';
import { useApp } from '../../services.tsx';
import { useFrame } from '../../shell/frame.ts';
import { openNew } from '../common/projects.ts';
import { useTask } from '../common/use-task.ts';
import { projectFromTemplate } from '../templates/build.ts';
import { templates } from '../templates-data.ts';
import { Art, inkOf, type ArtKind } from './art.tsx';

const PICTURES: ArtKind[] = ['tiles', 'slides', 'lesson', 'face', 'film', 'talk'];
export function PhoneHome() {
  const { store } = useApp(); const { openCreate } = useFrame(); const task = useTask();
  return <div className="hm-phone"><h1 className="sr-only">Make a video with {BRAND.name}</h1>
    <div className="hm-two"><a href="#/avatars?new=1"><i className="hm-first"><CircleUserRound size={24} strokeWidth={1.75} aria-hidden="true" /></i>Create avatar</a>
      <button type="button" aria-haspopup="dialog" onClick={(e) => openCreate(e.currentTarget)}><i><Clapperboard size={24} strokeWidth={1.75} aria-hidden="true" /></i>Create video</button></div>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    <header><h2><Video size={14} aria-hidden="true" />Video ideas</h2><a href="#/templates" aria-label="See all templates">See all</a></header>
    <ul className="hm-ideas">{templates.slice(0, PICTURES.length).map((t, i) => <li key={t.id} className="hm-art" data-ink={inkOf(PICTURES[i]!)}><Art kind={PICTURES[i]!} /><h3>{t.name}</h3><button type="button" aria-label={`Create now, ${t.name}`} disabled={task.busy} onClick={() => void task.run(() => openNew(store, projectFromTemplate(t)))}>Create now<ChevronRight size={14} aria-hidden="true" /></button></li>)}</ul>
  </div>;
}
