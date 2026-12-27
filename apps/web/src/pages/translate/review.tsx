import type { Project, VoiceChoice } from '@openheygen/contracts';
import { Button, Field, Notice } from '@openheygen/ui-theme';
import { useState, type Ref } from 'react';
import { go } from '../../router.ts';
import { useApp } from '../../services.tsx';
import { openNew } from '../common/projects.ts';
import { SetupNotice, useVoices, voiceChoice } from '../common/sources.tsx';
import { Loading } from '../common/ui.tsx';
import type { useTask } from '../common/use-task.ts';
import { translatedCopy } from './copy.ts';

export interface Result { language: string; /** By scene id. */ texts: Record<string, string> }
/** Every language is checked on its own and gets its own voice. Nothing is saved before the last button. */
export function Review({ ref, project, results, onEdit, task }: { ref: Ref<HTMLElement>; project: Project; results: Result[]; onEdit: (r: Result) => void; task: ReturnType<typeof useTask> }) {
  const { store, toast } = useApp(); const { voices, source, loading, error } = useVoices(); const [open, setOpen] = useState(results[0]!.language); const [picked, setPicked] = useState<Record<string, string>>({});
  const now = results.find((r) => r.language === open) ?? results[0]!; const voiceId = picked[now.language] ?? '';
  const voiceFor = (language: string): VoiceChoice | null => { const v = voices?.find((x) => x.id === picked[language]); return v && source ? voiceChoice(source.adapter.manifest.id, v) : null; };
  const create = () => task.run(async () => {
    const copies = results.map((r) => translatedCopy(project, r.language, r.texts, voiceFor(r.language)));
    if (copies.length === 1) return openNew(store, copies[0]!);
    for (const c of copies) await store.projects.put(c);
    toast(`Made ${copies.length} translated copies`); go(project.folderId ? `projects/${encodeURIComponent(project.folderId)}` : 'projects');
  });
  return <section ref={ref} className="tr-review pg-stack" tabIndex={-1} aria-label="Check the translation"><h2>Check the translation</h2>
    {results.length > 1 ? <div className="tr-pills" role="group" aria-label="Language to check">{results.map((r) => <button key={r.language} type="button" aria-pressed={r === now} onClick={() => setOpen(r.language)}>{r.language}</button>)}</div> : null}
    <ol className="pg-proof">{project.scenes.map((s, i) => s.id in now.texts ? <li key={s.id} className="card"><div><h3>Scene {i + 1}, original</h3><p>{s.script}</p></div>
      <Field label={`Scene ${i + 1}, ${now.language}`}><textarea className="input" dir="auto" value={now.texts[s.id]} onChange={(e) => onEdit({ ...now, texts: { ...now.texts, [s.id]: e.target.value } })} /></Field></li> : null)}</ol>
    <div className="card pg-panel"><Field label={`Voice for the ${now.language} project`} help={`Pick a voice that speaks ${now.language}. You can change it later in the studio.`}>
      <select className="input" value={voiceId} onChange={(e) => setPicked({ ...picked, [now.language]: e.target.value })}><option value="">Keep the current voices</option>{voices?.map((v) => <option key={v.id} value={v.id}>{[v.name, v.language].filter(Boolean).join(', ')}</option>)}</select></Field>
      {loading ? <Loading label="Getting the voice list" /> : null}{error ? <Notice tone="danger">{error}</Notice> : null}<SetupNotice stage="voice" purpose="Choosing a new voice" />
      <p className="small muted">The copy starts without voice and animation, so you generate those again. Uploaded recordings are removed because they are in the original language. On-screen text is copied unchanged.</p>
      <div className="pg-row"><Button variant="primary" disabled={task.busy} onClick={() => void create()}>{results.length > 1 ? `Create ${results.length} translated copies` : 'Create translated copy'}</Button></div></div>
  </section>;
}
