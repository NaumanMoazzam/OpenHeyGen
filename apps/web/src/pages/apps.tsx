import { BRAND, Notice } from '@openheygen/ui-theme';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { go } from '../router.ts';
import { useApp } from '../services.tsx';
import { useFrame } from '../shell/frame.ts';
import { apps, featured, groups, type AppItem, type Group } from './apps/apps-data.ts';
import { Art, BannerArt, FeaturedArt } from './apps/art.tsx';
import { draftProject } from './common/projects.ts';
import { useTask } from './common/use-task.ts';
import './apps/apps.css';

export default function Apps() {
  const { store } = useApp(); const { openImport } = useFrame(); const task = useTask();
  const [shown, setShown] = useState<Group | 'all'>('all');
  useEffect(() => { document.title = `Apps - ${BRAND.name}`; }, []);
  const opener = ({ target, title }: AppItem, className: string, children: ReactNode, label?: string) => typeof target === 'object' && 'href' in target
    ? <a className={className} href={target.href} aria-label={label}>{children}</a>
    : <button type="button" className={className} aria-label={label} disabled={task.busy} onClick={() => { if (target === 'script-file') openImport(); else void task.run(async () => {
      const project = draftProject(target.studio ? { title } : {}); await store.projects.put(project); go(`studio/${project.id}${target.studio ? `?tool=${target.studio}` : ''}`);
    }); }}>{children}</button>;
  const listed = (g: Group) => apps.filter((a) => (a.group === g && (shown === g || !a.extra)) || (shown === g && a.also === g));
  return <div className="ap">
    <h1>App library</h1>
    <section className="ap-banner"><div><h2>Prompt to video</h2><p>Say what the video is about and who will watch it.{' '}<br />The agent turns that into a plan, a script and scenes.</p><a className="ap-glass" href="#/agent">Open video agent<ArrowRight size={16} aria-hidden="true" /></a></div><BannerArt /></section>
    <div className="ap-filter" role="group" aria-label="Show">{[{ id: 'all' as const, label: 'All apps' }, ...groups].map((g) => <button key={g.id} type="button" aria-pressed={shown === g.id} onClick={() => setShown(g.id)}>{g.label}</button>)}</div>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {shown === 'all' ? <ul className="ap-featured">{featured.map((id) => apps.find((a) => a.id === id)!).map((a) => <li key={a.id}><FeaturedArt kind={a.id} /><h2>{a.title}</h2>{opener(a, 'ap-glass', <>Open {/^[A-Z]{2}/.test(a.title) ? a.title : a.title.toLowerCase()}<ArrowRight size={16} aria-hidden="true" /></>)}</li>)}</ul> : null}
    {groups.filter((g) => (shown === 'all' ? g.id !== 'interactive' : shown === g.id)).map((g) => <section key={g.id} className={`ap-group ap-${g.id}`}><h2>{g.heading[0]}<em>{g.heading[1]}</em>{g.heading[2]}<br />{g.heading[3]}</h2>
      <ul>{listed(g.id).map((a) => <li key={a.id}><Art kind={a.id} />{a.isNew ? <span className="ap-new">New</span> : null}<div><div><h3 title={a.title}>{a.title}</h3><p>{a.text}</p></div>{opener(a, 'ap-go', <ArrowRight size={16} aria-hidden="true" />, `Open ${a.title}`)}</div></li>)}</ul></section>)}
  </div>;
}
