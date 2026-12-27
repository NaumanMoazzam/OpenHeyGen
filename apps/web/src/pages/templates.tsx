import type { Aspect } from '@openheygen/contracts';
import { Button, Modal, Notice } from '@openheygen/ui-theme';
import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useRoute } from '../router.ts';
import { useApp } from '../services.tsx';
import { StubButton } from '../stubs/ui.tsx';
import { AvatarSelect } from './common/avatar-select.tsx';
import { plural } from './common/format.ts';
import { openNew } from './common/projects.ts';
import { SceneThumb } from './common/scene-thumb.tsx';
import { ASPECTS, Page, SearchBox } from './common/ui.tsx';
import { useTask } from './common/use-task.ts';
import { templates, TOPICS, type Template } from './templates-data.ts';
import { projectFromTemplate } from './templates/build.ts';
import './common/cards.css';
import './templates/templates.css';

const shapeName = (a: Aspect) => ASPECTS.find((x) => x.value === a)?.name ?? a;
const TABS = ['All', 'My templates', ...TOPICS] as const;
export default function Templates() {
  const [query, setQuery] = useState(''); const [shape, setShape] = useState<Aspect | null>(null); const [tab, setTab] = useState<(typeof TABS)[number]>('All'); const [chosen, setChosen] = useState<Template | null>(null);
  const wanted = useRoute().query.get('template');
  useEffect(() => {
    setChosen(templates.find((t) => t.id === wanted) ?? null);
  }, [wanted]);
  const close = () => {
    if (wanted) history.replaceState(history.state, '', '#/templates');
    setChosen(null);
  };
  const words = query.trim().toLowerCase();
  const shown = templates.filter((t) => (tab === 'All' || t.topic === tab) && (!shape || t.aspect === shape) && `${t.name} ${t.summary}`.toLowerCase().includes(words));
  return <Page title="Brand templates" className="pg-lib"><div className="tp">
    <div className="tp-find"><SearchBox label="Search templates" value={query} onChange={setQuery} />
      <div className="tp-shapes" role="group" aria-label="Video shape">{ASPECTS.map(({ value, name, icon: Icon }) => <button key={value} type="button" aria-pressed={shape === value} aria-label={name} title={shape === value ? 'Show every shape' : `Only ${name.toLowerCase()}`} onClick={() => setShape(shape === value ? null : value)}><Icon size={17} aria-hidden="true" /></button>)}</div></div>
    <div className="tp-tabs" role="group" aria-label="Kind of template">{TABS.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
    <ul className="tp-grid"><li><StubButton stub="create-template" className="tp-new"><i><Plus size={20} aria-hidden="true" /></i>Create template</StubButton></li>{shown.map((t) => <Card key={t.id} template={t} onOpen={() => setChosen(t)} />)}</ul>
    {shown.length ? null : <p className="muted" role="status">{tab === 'My templates' ? 'You have no templates of your own yet.' : 'No templates match. Try a different word or shape.'}</p>}</div>
    <Modal title={chosen?.name ?? 'Template'} open={chosen !== null} onClose={close} width={820}>{chosen ? <Details template={chosen} /> : null}</Modal>
  </Page>;
}
function Card({ template: t, onOpen }: { template: Template; onOpen: () => void }) {
  const project = useMemo(() => projectFromTemplate(t), [t]);
  const detail = shapeName(t.aspect) + ', ' + plural(t.scenes.length, 'scene');
  return <li>
    <button type="button" className="tp-tile" style={{ background: t.scenes[0]?.background }}
      aria-label={`Open the template ${t.name}, ${detail}`} onClick={onOpen}>
      <SceneThumb project={project} placeholder />
      <span><b>{t.name}</b> {detail}</span>
    </button>
  </li>;
}
function Details({ template }: { template: Template }) {
  const { store } = useApp(); const [avatarId, setAvatarId] = useState(''); const task = useTask();
  const project = useMemo(() => projectFromTemplate(template, avatarId || null), [template, avatarId]);
  return <><p className="muted">{template.summary} Replace the text in [brackets] with your own.</p>
    <ol className="pg-scenes">{project.scenes.map((s, i) => <li key={s.id}><div className="pg-thumb"><SceneThumb project={project} scene={i} placeholder /></div><p className="small muted">{s.script}</p></li>)}</ol>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    <div className="pg-row"><AvatarSelect value={avatarId} onChange={setAvatarId} /><Button variant="primary" disabled={task.busy} onClick={() => void task.run(() => openNew(store, project))}>Use template</Button></div></>;
}
