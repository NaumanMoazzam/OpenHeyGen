import { BRAND, Button, EmptyState, Field, Modal, Notice } from '@openheygen/ui-theme';
import { ArrowLeft, BookA, CircleHelp, CloudUpload, Download, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { StubButton } from '../../stubs/ui.tsx';
import { plural } from '../common/format.ts';
import { SearchBox, Select } from '../common/ui.tsx';
import { useUndo } from '../common/undo.tsx';
import { useTask } from '../common/use-task.ts';
import { Detail } from './detail.tsx';
import { byLetter, filterTerms, languagesOf, newTerm, TERM_LIMIT, termStore, type Rule, type Term } from './terms.ts';
import { useTransfer } from './transfer.tsx';

const RULES: Array<[Rule, string]> = [['say', 'Pronunciation'], ['translate', 'Translation'], ['keep', 'Do not translate']];
const summary = (t: Term) => [t.keep ? 'Do not translate' : '', t.say.length ? plural(t.say.length, 'pronunciation') : '', t.translate.length ? plural(t.translate.length, 'translation') : ''].filter(Boolean).join(', ') || 'No rule yet';

export function Terms() {
  const terms = termStore.use(); const task = useTask(); const undo = useUndo(); const { save, load } = useTransfer(task.run);
  const [query, setQuery] = useState(''); const [rule, setRule] = useState<Rule | ''>(''); const [language, setLanguage] = useState('');
  const [openId, setOpenId] = useState<string | null>(null); const [adding, setAdding] = useState(false); const detail = useRef<HTMLElement>(null);
  useEffect(() => { document.title = `Brand glossary terms - ${BRAND.name}`; scrollTo(0, 0); }, []);
  const shown = filterTerms(terms, { query, rule, language }); const groups = byLetter(shown); const open = shown.find((t) => t.id === openId) ?? groups[0]?.terms[0];
  const change = (t: Term) => task.run(async () => termStore.set(termStore.get().map((x) => (x.id === t.id ? t : x))));
  const remove = (t: Term) => task.run(async () => { const before = termStore.get(); termStore.set(before.filter((x) => x.id !== t.id)); undo.offer({ label: `Deleted "${t.text}"`, key: t.id, undo: async () => termStore.set([...termStore.get().filter((x) => x.id !== t.id), t]) }); });
  // On a phone the open term is under the list, so it has to be brought into view.
  const show = (id: string) => { setOpenId(id); if (matchMedia('(max-width: 1099px)').matches) setTimeout(() => detail.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })); };
  return <div className="gt"><header className="gt-head"><a className="icon-btn" href="#/glossary" aria-label="Back to the overview" title="Back to the overview"><ArrowLeft size={18} aria-hidden="true" /></a><h1>Brand glossary</h1></header>
    <div className="gt-bar"><SearchBox label="Search terms" value={query} onChange={setQuery} />
      <Select label="Rule" value={rule} onChange={(v) => setRule(v as Rule | '')}><option value="">All rules</option>{RULES.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</Select>
      <Select label="Language" value={language} onChange={setLanguage}><option value="">Languages</option>{languagesOf(terms).map((l) => <option key={l}>{l}</option>)}</Select><b role="status">{plural(shown.length, 'term')}</b>
      <div className="gt-actions"><StubButton stub="glossary-tour" className="btn btn-quiet"><CircleHelp size={16} aria-hidden="true" />Take a tour</StubButton><Button variant="primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" />New term</Button>
        <label className="btn btn-quiet pg-file"><CloudUpload size={16} aria-hidden="true" />Import<input type="file" className="sr-only" accept=".json,application/json" onChange={(e) => { load(e.target.files?.[0]); e.target.value = ''; }} /></label><Button variant="quiet" disabled={!terms.length} onClick={save}><Download size={16} aria-hidden="true" />Export</Button></div></div>
    {task.error ? <div className="gt-note"><Notice tone="danger">{task.error}</Notice></div> : null}
    {!open ? <div className="gt-note"><EmptyState icon={<BookA />} title={terms.length ? 'No terms match' : 'No terms yet'}>{terms.length ? 'Try a different word or filter.' : 'Add a name or a word that should always be said or translated the same way.'}</EmptyState></div>
      : <div className="gt-main"><div className="gt-list">{groups.map((g) => <section key={g.letter} aria-label={g.letter}><h2>{g.letter}</h2><ul>{g.terms.map((t) => <li key={t.id}><button type="button" data-key={t.id} aria-current={t === open ? 'true' : undefined} onClick={() => show(t.id)}><b>{t.text}</b><span>{summary(t)}</span></button></li>)}</ul></section>)}</div>
        <Detail key={open.id} ref={detail} term={open} onChange={(t) => void change(t)} onDelete={() => void remove(open)} /></div>}
    <Modal title="New term" open={adding} onClose={() => setAdding(false)} width={440}><NewTerm onDone={(t) => { setAdding(false); setQuery(''); setRule(''); setLanguage(''); setOpenId(t.id); }} /></Modal>
    {undo.bar}
  </div>;
}
function NewTerm({ onDone }: { onDone: (t: Term) => void }) {
  const [text, setText] = useState(''); const [keep, setKeep] = useState(false); const [error, setError] = useState('');
  return <form className="pg-form" onSubmit={(e) => { e.preventDefault(); try { const now = termStore.get(); const t = newTerm(now, text, keep); termStore.set([...now, t]); onDone(t); } catch (x) { setError(x instanceof Error ? x.message : 'The term was not saved. Try again.'); } }}>
    <Field label="Term"><input className="input" data-focus required maxLength={TERM_LIMIT.text} value={text} onChange={(e) => { setText(e.target.value); setError(''); }} /></Field>
    <label className="pg-check"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />Do not translate it</label>
    {error ? <Notice tone="danger">{error}</Notice> : null}<Button type="submit" variant="primary" disabled={!text.trim()}>Add the term</Button></form>;
}
