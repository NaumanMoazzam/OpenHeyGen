import type { Aspect } from '@openheygen/contracts';
import { Notice } from '@openheygen/ui-theme';
import { ChevronDown, Hourglass, KeyRound, PenLine, Sparkles, Zap, type LucideIcon } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useApp, useCollection } from '../../services.tsx';
import type { Settings } from '../../settings.ts';
import { StubButton } from '../../stubs/ui.tsx';
import { draftProject, openNew } from '../common/projects.ts';
import { parseScript, titleFrom } from '../common/script-text.ts';
import { DataNote, sourceState } from '../common/sources.tsx';
import { ASPECTS } from '../common/ui.tsx';
import { progressText, useTask } from '../common/use-task.ts';
import { AvatarTiles, AvatarWindows, type AvatarWindow } from './pick.tsx';

const LENGTHS = [[15, '15 seconds', '15 sec'], [30, '30 seconds', '30 sec'], [60, '1 minute', '1 min'], [120, '2 minutes', '2 min'], [180, '3 minutes', '3 min']] as const;
const RESOLUTIONS: Array<Settings['resolution']> = ['480p', '720p'];
/** Script or idea in, project out. */
export function Composer() {
  const app = useApp(); const { store, settings } = app; const avatars = useCollection('avatars'); const id = useId();
  // The newest avatar is filled in until the person picks another one, or none.
  const [text, setText] = useState(''); const [picked, setPicked] = useState<string | null>();
  const [seconds, setSeconds] = useState(0); const [aspect, setAspect] = useState<Aspect>('16:9'); const [write, setWrite] = useState(true); const [open, setOpen] = useState<AvatarWindow | null>(null);
  const task = useTask();
  const usable = avatars?.filter((a) => a.consent.attestedAt) ?? [];
  const avatar = (picked === undefined ? [...usable].sort((a, b) => b.createdAt - a.createdAt)[0] : usable.find((a) => a.id === picked)) ?? null;
  const writer = app.bound('script'); const state = sourceState(app, 'script'); const drafting = writer !== null && write; const empty = !text.trim();
  const face = app.bound('talking-photo')?.adapter; const still = !face || face.manifest.location === 'browser';
  const begin = (scripts: string[]) => openNew(store, draftProject({ title: titleFrom(text), aspect, avatarId: avatar?.id ?? null, scripts }));
  const start = () => task.run(async (ctx) => {
    const stage = writer?.adapter.script;
    if (!drafting || !stage) return begin(parseScript(text));
    const { scenes } = await stage.write({ instruction: text.trim(), ...(seconds ? { targetSeconds: seconds } : {}) }, { credentials: writer.credentials, ...ctx });
    const scripts = scenes.map((s) => s.trim()).filter(Boolean);
    if (!scripts.length) throw new Error('No scenes came back. Add more detail, then try again.');
    // Leaving or cancelling must not open the studio later.
    if (!ctx.signal.aborted) await begin(scripts);
  });
  const shape = ASPECTS.find((a) => a.value === aspect)!;
  const [InfoIcon, info, action] = state.kind === 'none' ? [Sparkles, 'AI drafts need a script source', 'Set up'] : state.kind === 'incomplete' ? [KeyRound, `${state.provider.manifest.name} needs its key`, 'Add key']
    : drafting ? [Sparkles, `${state.provider.manifest.name} writes the draft`, 'Change'] : [PenLine, 'Your words are used as written', 'Sources'];
  return <>
    <form className="av-card" onSubmit={(e) => { e.preventDefault(); if (!empty && !task.busy) void start(); }}>
      <label className="av-label" htmlFor={id}>{drafting ? 'Describe the video' : 'Your script'}</label>
      <textarea id={id} rows={1} maxLength={20_000} value={text} onChange={(e) => setText(e.target.value)} placeholder={drafting ? 'Who it is for, what to cover, and the tone' : 'Type or paste it here. A blank line starts a new scene.'}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      <AvatarTiles avatars={avatars} chosen={avatar} onOpen={setOpen} onRemove={() => setPicked(null)} />
      <label className="av-switch"><input type="checkbox" role="switch" checked={drafting} disabled={!writer} aria-describedby={`${id}-info`} onChange={(e) => setWrite(e.target.checked)} />Write the script with AI</label>
      <div className="av-options">
        <Choice label={`Video shape: ${shape.name}`} icon={shape.icon} iconSize={18} value={aspect} onChange={(v) => setAspect(v as Aspect)}>{ASPECTS.map((a) => <option key={a.value} value={a.value}>{a.name}</option>)}</Choice>
        <Choice label="Animation resolution" text={settings.resolution} className="av-res" value={settings.resolution} onChange={(v) => app.updateSettings({ resolution: v as Settings['resolution'] })}>{RESOLUTIONS.map((r) => <option key={r} value={r} disabled={face?.talkingPhoto?.resolutions.includes(r) === false}>{r}{still ? ' (only for moving faces)' : ''}</option>)}</Choice>
        <StubButton stub="avatar-shot" className="av-choice" aria-label="Kind of shot: speaking"><Zap size={16} aria-hidden="true" />Speaking<ChevronDown size={14} aria-hidden="true" /></StubButton>
        <Choice label="Length" icon={Hourglass} text={(drafting && LENGTHS.find(([s]) => s === seconds)?.[2]) || 'Auto'} value={drafting ? String(seconds) : '0'} onChange={(v) => setSeconds(Number(v))}>
          <option value="0">{drafting ? 'Auto' : 'Auto, as long as your script'}</option>{LENGTHS.map(([s, name]) => <option key={s} value={s} disabled={!drafting}>About {name}{drafting ? '' : ' (AI drafts only)'}</option>)}</Choice>
      </div>
      <div className="av-send">
        {task.busy ? <div className="av-info"><span role="status">{progressText(task.progress, drafting ? 'Writing your scenes...' : 'Opening the studio...')}</span><button type="button" onClick={task.cancel}>Cancel</button></div>
          : <div className="av-info"><InfoIcon size={16} aria-hidden="true" /><span id={`${id}-info`}>{info}</span><a href="#/settings?stage=script">{action}</a></div>}
        <button type="submit" className="av-go" disabled={empty || task.busy}>{drafting ? 'Draft scenes' : 'Start video'}</button></div>
    </form>
    <AvatarWindows avatars={avatars} chosen={avatar} open={open} onOpen={setOpen} onPick={setPicked} />
    <p className="av-help"><span>Looking for a picture or a clip?</span><a href="#/creative">Go to creative studio</a></p>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {drafting ? <DataNote stage="script" /> : null}
  </>;
}
/** Looks like a small menu button. The real select lies on top, so keyboards, phones and screen readers get the native one. */
function Choice({ label, icon: Icon, iconSize = 16, text, className = '', value, onChange, children }: { label: string; icon?: LucideIcon; iconSize?: number; text?: string; className?: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return <label className={`av-choice ${className}`} title={label}>{Icon ? <Icon size={iconSize} aria-hidden="true" /> : null}{text ? <span aria-hidden="true">{text}</span> : null}<ChevronDown size={14} aria-hidden="true" />
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{children}</select></label>;
}
