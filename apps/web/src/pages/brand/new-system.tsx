import { Button, Notice } from '@openheygen/ui-theme';
import { useState } from 'react';
import { go } from '../../router.ts';
import { useApp } from '../../services.tsx';
import { StubButton } from '../../stubs/ui.tsx';
import { Page } from '../common/ui.tsx';
import { useTask } from '../common/use-task.ts';
import { StyleArt } from './art.tsx';
import { newKit } from './kits.ts';
import { PURPOSES, styles, type Purpose } from './styles.ts';

const GROUPS = ['Modern', 'Minimal', 'Bold'] as const;
export function NewSystem() {
  const { store } = useApp(); const task = useTask(); const [purpose, setPurpose] = useState<Purpose | ''>('');
  const make = (name: string, colors: string[]) => void task.run(async () => { const kit = newKit(name, colors); await store.brandKits.put(kit); go(`brand/${encodeURIComponent(kit.id)}`); });
  const shown = styles.filter((s) => !purpose || s.fits.includes(purpose));
  return <Page title="New brand system" className="pg-lib bn" back={{ href: '#/brand', label: 'Back to brand systems' }}>
    <div className="bn-filter" role="group" aria-label="What it is for">{[{ value: '' as const, label: 'General' }, ...PURPOSES].map((p) => <button key={p.value} type="button" aria-pressed={purpose === p.value} onClick={() => setPurpose(p.value)}>{p.label}</button>)}</div>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {GROUPS.map((g) => { const list = shown.filter((s) => s.group === g); return list.length ? <section key={g} className="bn-group" aria-label={g}><h2>{g}</h2>
      <ul>{list.map((s) => <li key={s.id}><button type="button" className="bs-card" disabled={task.busy} aria-label={`Start from ${s.name}`} onClick={() => make(s.name, s.colors)}><StyleArt look={s.look} name={s.name} colors={s.colors} /></button></li>)}</ul></section> : null; })}
    <div className="pg-row"><Button disabled={task.busy} onClick={() => make('My brand', ['#ffffff', '#191919', '#00c4ff'])}>Start with plain colours</Button><StubButton stub="brand-website" className="btn">Read it from a website</StubButton>
      <span className="small muted">A style gives you its colours. You can change all of them on the next page.</span></div>
  </Page>;
}
