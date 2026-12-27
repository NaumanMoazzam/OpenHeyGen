import { House, Image, Languages, Plus, WandSparkles, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { features, type Feature, type Section } from '../features.ts';
import { relativeTime } from '../pages/common/format.ts';
import { draftProject, openNew } from '../pages/common/projects.ts';
import { messageOf } from '../pages/common/use-task.ts';
import { groupByDate } from '../pages/home/groups.ts';
import { useApp, useCollection, useProjects } from '../services.tsx';
import { useFrame } from './frame.ts';

export interface Place { page: string; id: string | null }
const LONGEST = 40;
/** The rows of one section. Home lists recent projects and Brand the saved systems, because that is what people come back for. */
export function Panel({ section, page, id, head, phone, onNavigate }: Place & { section: Section; head: ReactNode; /** In the drawer, where Home starts with the ways to make something. */ phone?: boolean; onNavigate?: () => void }) {
  const all = features.filter((f) => f.section === section.id); const listed = all.filter((f) => f.listed);
  const now = all.find((f) => f.page === page); const here = now?.listed ? page : now?.under ?? section.page;
  const current = (f: Feature) => f.page !== here || (id !== null && page === 'brand') ? undefined : f.page === page ? 'page' as const : 'true' as const;
  return <div className="sh-panel">{head}<nav aria-label={section.title}>
    {section.id === 'home' ? <Recent start={phone ? <Start page={page} onNavigate={onNavigate} /> : null} onNavigate={onNavigate} /> : <ul>{listed.map((f) => <li key={f.page}><a className="sh-link" href={`#/${f.page}`} aria-current={current(f)} onClick={onNavigate}><f.icon size={18} aria-hidden="true" /><span>{f.label}</span></a></li>)}</ul>}
    {section.id === 'brand' ? <Systems id={page === 'brand' ? id : null} onNavigate={onNavigate} /> : null}
  </nav></div>;
}
function Start({ page, onNavigate }: { page: string; onNavigate?: () => void }) {
  const { store, toast } = useApp();
  const scene = () => { onNavigate?.(); openNew(store, draftProject({ aspect: '16:9' })).catch((e: unknown) => toast(`The project was not created. ${messageOf(e)}`)); };
  const link = (to: string, Icon: LucideIcon, label: string) => <li><a className="sh-link" href={`#/${to}`} aria-current={page === to ? 'page' : undefined} onClick={onNavigate}><Icon size={18} aria-hidden="true" /><span>{label}</span></a></li>;
  return <ul>{link('home', House, 'Home')}{link('agent', WandSparkles, 'Video agent')}<li><button type="button" className="sh-link" onClick={scene}><Image size={18} aria-hidden="true" /><span>Single scene</span></button></li>{link('translate', Languages, 'Translate')}</ul>;
}
function Recent({ start, onNavigate }: { start: ReactNode; onNavigate?: () => void }) {
  const { openCreate } = useFrame(); const projects = useProjects();
  const recent = [...projects ?? []].sort((a, b) => b.updatedAt - a.updatedAt);
  return <>{start}<button type="button" className={`sh-link ${start ? 'sh-more' : 'sh-new'}`} aria-haspopup="dialog" onClick={(e) => { const at = e.currentTarget; onNavigate?.(); openCreate(at); }}><Plus size={18} aria-hidden="true" /><span>Create new</span></button>
    {groupByDate(recent.slice(0, LONGEST)).map(({ title, items }) => <section key={title} className="sh-group"><h3>{title}</h3><ul>{items.map((p) => <li key={p.id}><a className="sh-recent" href={`#/studio/${p.id}`} title={p.title} onClick={onNavigate}><b>{p.title}</b><small>{relativeTime(p.updatedAt)}</small></a></li>)}</ul></section>)}
    {recent.length > LONGEST ? <a className="sh-link sh-system" href="#/projects" onClick={onNavigate}>All projects</a> : null}</>;
}
function Systems({ id, onNavigate }: { id: string | null; onNavigate?: () => void }) {
  const kits = useCollection('brandKits');
  if (!kits) return null;
  return <div className="sh-systems">{kits.length ? <ul>{kits.map((k) => <li key={k.id}><a className="sh-link sh-system" href={`#/brand/${encodeURIComponent(k.id)}`} aria-current={k.id === id ? 'page' : undefined} title={k.name} onClick={onNavigate}><span>{k.name}</span></a></li>)}</ul> : <p>No brand systems yet</p>}</div>;
}
