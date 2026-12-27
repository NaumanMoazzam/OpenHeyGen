import type { Project } from '@openheygen/contracts';
import { Button, IconButton, Modal, Notice } from '@openheygen/ui-theme';
import { ArrowRight, ChevronDown, Link2, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppPage } from '../modules/frame.tsx';
import { useRoute } from '../router.ts';
import { useApp, useProjects } from '../services.tsx';
import { StubButton, useStub } from '../stubs/ui.tsx';
import { plural } from './common/format.ts';
import { SceneThumb } from './common/scene-thumb.tsx';
import { DataNote, SetupNotice } from './common/sources.tsx';
import { Loading, SearchBox } from './common/ui.tsx';
import { progressText, useTask } from './common/use-task.ts';
import { LanguagePicker } from './translate/language-picker.tsx';
import { Review, type Result } from './translate/review.tsx';
import './common/cards.css';
import './translate/translate.css';

export default function Translate() {
  const app = useApp(); const projects = useProjects(); const wanted = useRoute().query.get('project') ?? ''; const stub = useStub();
  const [projectId, setProjectId] = useState(wanted); const [languages, setLanguages] = useState<string[]>([]); const [choosing, setChoosing] = useState(false); const [over, setOver] = useState(false);
  const [done, setDone] = useState<{ project: Project; results: Result[] } | null>(null); const review = useRef<HTMLElement>(null);
  const task = useTask(); const source = app.bound('translate');
  const choose = (id: string) => { setProjectId(id); setDone(null); setChoosing(false); };
  useEffect(() => { if (wanted) choose(wanted); }, [wanted]);
  const project = projects?.find((p) => p.id === projectId);
  const spoken = project?.scenes.filter((s) => s.script.trim()) ?? [];
  const translate = () => task.run(async (ctx) => {
    const stage = source?.adapter.translate;
    if (!project || !source || !stage) throw new Error('Choose a translation source in AI sources first.');
    const results: Result[] = [];
    for (const language of languages) {
      const { texts } = await stage.translate({ texts: spoken.map((s) => s.script), targetLanguage: language }, { credentials: source.credentials, ...ctx });
      if (texts.length !== spoken.length) throw new Error(`The translation to ${language} came back incomplete. Try again.`);
      results.push({ language, texts: Object.fromEntries(spoken.map((s, i) => [s.id, texts[i] ?? ''])) });
      // Shown one by one, so that a language that fails does not cost the ones before it.
      setDone({ project, results: [...results] });
    }
  });
  const show = () => { review.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); review.current?.focus({ preventScroll: true }); };

  return <AppPage title="Translate a video" name="Translate" className="tr">
    <nav className="tr-pills" aria-label="Translation"><a href="#/translate" aria-current="page">Translate</a><a href="#/glossary">Glossary and rules</a></nav>
    <form className="tr-form" onSubmit={(e) => { e.preventDefault(); void translate(); }}>
      <div>Original language<StubButton stub="translate-source" className="tr-field" aria-label="Original language: found automatically"><span>Auto-detect</span><ChevronDown size={16} aria-hidden="true" /></StubButton></div><ArrowRight size={18} aria-hidden="true" />
      <div>Translate to<LanguagePicker value={languages} onChange={setLanguages} /></div>
      <div>Lips<StubButton stub="translate-engine" className="tr-field" aria-label="Lips: not changed"><span>Original</span><ChevronDown size={16} aria-hidden="true" /></StubButton></div>
      <Button type="submit" variant="primary" aria-label={spoken.length ? `Translate ${plural(spoken.length, 'scene')}` : undefined} disabled={!source || !spoken.length || !languages.length || task.busy}>Translate</Button></form>
    {project ? <SetupNotice stage="translate" purpose="Translating" /> : null}
    {task.busy ? <div className="pg-row"><span role="status">{progressText(task.progress, 'Working...')}</span><Button variant="quiet" onClick={task.cancel}>Cancel</Button></div> : null}
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {!projects ? <Loading /> : project ? <>
      {spoken.length ? null : <Notice tone="warn">This project has no script yet. <a href={`#/studio/${project.id}`}>Open it in the studio</a> and write one.</Notice>}
      <section className="tr-card" aria-label="Chosen project"><div className="tr-top"><i><SceneThumb project={project} /></i><h2>{project.title}</h2><span>{plural(spoken.length, 'scene')} with a script</span></div>
        <div className="tr-picture"><SceneThumb project={project} /><IconButton label="Choose something else" disabled={task.busy} onClick={() => choose('')}><X size={17} /></IconButton></div>
        <div className="tr-end"><StubButton stub="translate-advanced" className="btn btn-quiet"><SlidersHorizontal size={16} aria-hidden="true" />Advanced settings</StubButton><Button disabled={!done} title={done ? undefined : 'Translate first'} onClick={show}>Review script</Button></div></section>
      <DataNote stage="translate" />{done ? <p className="small muted">Translating again replaces the text below, including your edits.</p> : null}</> : <>
      <section className={`tr-drop ${over ? 'tr-over' : ''}`} aria-label="Video to translate" onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); stub('translate-file'); }}>
        <h2>Choose what to translate</h2><p>A project from this browser is copied into the new language.</p><p>Your original stays as it is.</p>
        <div><StubButton stub="translate-file" className="btn btn-primary">Browse local files</StubButton><Button onClick={() => setChoosing(true)}>Select an existing project</Button></div></section>
      <div className="tr-or">OR</div><StubButton stub="translate-link" className="tr-field tr-link"><Link2 size={16} aria-hidden="true" /><span>Use the address of a video</span></StubButton><SetupNotice stage="translate" purpose="Translating" /></>}
    {done ? <Review ref={review} project={done.project} results={done.results} task={task} onEdit={(r) => setDone({ ...done, results: done.results.map((x) => (x.language === r.language ? r : x)) })} /> : null}
    <p className="small muted">Translating a finished video file is not built yet. It will need the local runner, because this page cannot do that work.</p>
    <Modal title="Select a project" open={choosing} onClose={() => setChoosing(false)} width={560}>{choosing ? <Chooser projects={projects ?? []} onPick={choose} /> : null}</Modal>
  </AppPage>;
}
function Chooser({ projects, onPick }: { projects: Project[]; onPick: (id: string) => void }) {
  const [query, setQuery] = useState(''); const shown = projects.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.updatedAt - a.updatedAt);
  if (!projects.length) return <><p>There are no projects to translate yet. Create one first.</p><div className="pg-row"><a className="btn" href="#/home">Create a video</a></div></>;
  return <><SearchBox label="Search projects" value={query} onChange={setQuery} />{shown.length ? <ul className="tr-list">{shown.map((p) => <li key={p.id}><button type="button" onClick={() => onPick(p.id)}><i><SceneThumb project={p} /></i><span>{p.title}</span><small>{plural(p.scenes.length, 'scene')}</small></button></li>)}</ul> : <p className="muted">No projects match.</p>}</>;
}
