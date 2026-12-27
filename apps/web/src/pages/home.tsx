import { BRAND, Notice } from '@openheygen/ui-theme';
import { CirclePlus, Clapperboard, Languages, LayoutGrid, Presentation, Video, WandSparkles } from 'lucide-react';
import { useEffect } from 'react';
import { useApp, useProjects } from '../services.tsx';
import { useFrame } from '../shell/frame.ts';
import { PHONE, useMedia } from '../shell/use-media.ts';
import { draftProject, openNew } from './common/projects.ts';
import { useTask } from './common/use-task.ts';
import { PhoneHome } from './home/phone.tsx';
import { useProgress } from './home/progress.ts';
import { StartHome } from './home/start.tsx';
import { Steps } from './home/steps.tsx';
import { EmptyCard, VideoCard } from './home/video-card.tsx';
import './home/home.css';

const RECENT = 3;
const APPS = [
  { label: 'Prompt to video', text: 'Describe it, check the plan, then make it', href: '#/agent', Icon: WandSparkles },
  { label: 'PPT/PDF to video', text: 'Give a presentation a voice and a face', href: '#/slides', Icon: Presentation },
  { label: 'Translate a video', text: 'The same video in another language', href: '#/translate', Icon: Languages },
];
export default function Home() {
  const narrow = useMedia(PHONE); const progress = useProgress();
  useEffect(() => { document.title = BRAND.name; }, []);
  if (narrow) return <PhoneHome />;
  if (!progress) return <div className="hm" aria-busy="true" />;
  return progress.done ? <StartHome /> : <FirstHome />;
}
/** Until there is an avatar, a voice and a video. */
function FirstHome() {
  const { store } = useApp(); const { openCreate } = useFrame(); const projects = useProjects(); const task = useTask();
  const recent = [...projects ?? []].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, RECENT);
  return <div className="hm">
    <h1>Make a video with {BRAND.name}</h1>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    <Steps busy={task.busy} onCreate={() => void task.run(() => openNew(store, draftProject({})))} />
    <section><header><h2><Video size={18} strokeWidth={1.75} aria-hidden="true" />My videos</h2><a href="#/projects" aria-label="See all my videos">See all</a></header>
      <ul className="hm-cards"><li className="hm-card"><button type="button" className="hm-new" aria-haspopup="dialog" onClick={(e) => openCreate(e.currentTarget.querySelector('span') ?? undefined)}><CirclePlus size={40} strokeWidth={1.75} aria-hidden="true" /><span><Clapperboard size={16} aria-hidden="true" />Create new video</span></button></li>
        {recent.map((p) => <VideoCard key={p.id} project={p} />)}{Array.from({ length: RECENT - recent.length }, (_, i) => <EmptyCard key={i} />)}</ul></section>
    <section><header className="hm-plain"><h2><LayoutGrid size={18} strokeWidth={1.75} aria-hidden="true" />Apps</h2></header>
      <ul className="hm-apps">{APPS.map(({ label, text, href, Icon }) => <li key={label}><a href={href}><i><Icon size={24} strokeWidth={1.75} aria-hidden="true" /></i><span><b>{label}</b><small><span>{text}</span></small></span></a></li>)}</ul>
      <a className="hm-all" href="#/apps">See all apps</a></section>
  </div>;
}
