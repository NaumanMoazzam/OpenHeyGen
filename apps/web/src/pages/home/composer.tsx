import type { Aspect, VoiceChoice } from '@openheygen/contracts';
import { MenuItem, Notice, Popover } from '@openheygen/ui-theme';
import { ArrowUp, AudioLines, ChevronDown, FileText, Paperclip, Plus, Settings2, SwatchBook, TextAlignStart, UserRound, WandSparkles } from 'lucide-react';
import { useState } from 'react';
import { useApp, useAssetUrl, useCollection, useProjects } from '../../services.tsx';
import { useFrame } from '../../shell/frame.ts';
import { useStub } from '../../stubs/ui.tsx';
import { handBrief } from '../agent/brief.ts';
import { draftProject, openNew } from '../common/projects.ts';
import { parseScript, titleFrom } from '../common/script-text.ts';
import { useVoices, voiceChoice } from '../common/sources.tsx';
import { ASPECTS } from '../common/ui.tsx';
import { useTask } from '../common/use-task.ts';
import { templates } from '../templates-data.ts';

const STARTERS = [{ label: 'Course lesson', template: 'short-lesson' }, { label: 'Product tour', template: 'product-tour' }];
/** A script goes in, a project comes out. Everything chosen here can be changed in the studio. */
export function Composer() {
  const app = useApp(); const { store } = app; const { openImport } = useFrame(); const stub = useStub(); const task = useTask();
  const avatars = useCollection('avatars')?.filter((a) => a.consent.attestedAt) ?? []; const kits = useCollection('brandKits') ?? []; const projects = useProjects();
  const [text, setText] = useState(''); const [mode, setMode] = useState<'script' | 'agent'>('script'); const [aspect, setAspect] = useState<Aspect>('16:9');
  const [picked, setPicked] = useState<{ avatar?: string | null; voice?: VoiceChoice | null; kit?: string | null }>({});
  const source = app.bound('voice')?.adapter.manifest.id;
  // The voice used last, as long as it still comes from the chosen source.
  const last = [...projects ?? []].sort((a, b) => b.updatedAt - a.updatedAt).flatMap((p) => p.scenes.map((s) => s.voice)).find((v) => v && v.providerId === source) ?? null;
  const avatar = picked.avatar === null ? undefined : avatars.find((a) => a.id === picked.avatar) ?? avatars[0]; const voice = picked.voice === undefined ? last : picked.voice; const kit = kits.find((k) => k.id === picked.kit);
  const face = useAssetUrl(avatar?.photoAssetId); const empty = !text.trim(); const agent = mode === 'agent';
  const send = () => agent ? handBrief({ text: text.trim(), aspect, avatarId: avatar?.id ?? null, voice, brandKitId: kit?.id ?? null }) : void task.run(() => openNew(store, { ...draftProject({ title: titleFrom(text), aspect, scripts: parseScript(text), avatarId: avatar?.id ?? null, voice }), brandKitId: kit?.id ?? null }));
  const add = (script: string) => { setMode('script'); setText((t) => (t.trim() ? `${t.trim()}\n\n${script}` : script)); };
  return <>
    <form className="hm-box" onSubmit={(e) => { e.preventDefault(); if (!empty && !task.busy) send(); }}>
      <div className="hm-chips">
        <Popover menu label={`Avatar: ${avatar?.name ?? 'none'}`} className="hm-chip" trigger={<><i className="hm-round">{face ? <img src={face} alt="" /> : <UserRound size={18} aria-hidden="true" />}</i><Words title={avatar?.name ?? 'No avatar'} text="Avatar" /></>}>{(close) => <>
          <MenuItem checked={!avatar} onClick={() => { setPicked((p) => ({ ...p, avatar: null })); close(); }}>No avatar</MenuItem>
          {avatars.map((a) => <MenuItem key={a.id} checked={a.id === avatar?.id} onClick={() => { setPicked((p) => ({ ...p, avatar: a.id })); close(); }}>{a.name}</MenuItem>)}<a role="menuitem" className="ui-menu-item" href="#/avatars?new=1">Create an avatar</a></>}</Popover>
        <Popover menu label={`Voice: ${voice?.name ?? 'none'}`} className="hm-chip" trigger={<><i className="hm-round hm-tint"><AudioLines size={18} aria-hidden="true" /></i><Words title={voice?.name ?? 'Choose later'} text="Voice" /></>}>{(close) => <VoiceRows value={voice} onPick={(v) => { setPicked((p) => ({ ...p, voice: v })); close(); }} />}</Popover>
        <Popover menu label={`Brand system: ${kit?.name ?? 'none'}`} className="hm-chip" trigger={<><i>{kit ? <span className="hm-swatch">{kit.colors.slice(0, 3).map((c, i) => <span key={i} style={{ background: c }} />)}</span> : <SwatchBook size={18} aria-hidden="true" />}</i><Words title={kit?.name ?? 'None'} text="Brand system" /></>}>{(close) => <>
          <MenuItem checked={!kit} onClick={() => { setPicked((p) => ({ ...p, kit: null })); close(); }}>None</MenuItem>
          {kits.map((k) => <MenuItem key={k.id} checked={k.id === kit?.id} onClick={() => { setPicked((p) => ({ ...p, kit: k.id })); close(); }}>{k.name}</MenuItem>)}<a role="menuitem" className="ui-menu-item" href="#/brand">Open brand systems</a></>}</Popover>
      </div>
      <textarea aria-label={agent ? 'Describe the video' : 'Your script'} maxLength={20_000} value={text} onChange={(e) => setText(e.target.value)} placeholder={agent ? 'Who the video is for, what it should cover, and the tone' : 'Type or paste your script. A blank line starts a new scene.'}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      <div className="hm-tools">
        <Popover menu label="Add" className="icon-btn hm-add" trigger={<Plus size={20} aria-hidden="true" />}>{(close) => <>
          <MenuItem icon={<FileText size={17} aria-hidden="true" />} onClick={() => { close(); openImport(); }}>Import a script</MenuItem><MenuItem icon={<Paperclip size={17} aria-hidden="true" />} onClick={() => { close(); stub('home-attach'); }}>Pictures and documents</MenuItem></>}</Popover>
        <Popover menu label="Video shape" className="icon-btn" width={210} trigger={<Settings2 size={18} aria-hidden="true" />}>{(close) => ASPECTS.map(({ value, name, icon: Icon }) => <MenuItem key={value} icon={<Icon size={17} aria-hidden="true" />} checked={value === aspect} onClick={() => { setAspect(value); close(); }}>{`${name} ${value}`}</MenuItem>)}</Popover>
        <Popover menu label={`Mode: ${agent ? 'agent' : 'script'}`} className="hm-mode" trigger={<><TextAlignStart size={16} aria-hidden="true" />{agent ? 'Agent' : 'Script'}<ChevronDown size={14} aria-hidden="true" /></>}>{(close) => <>
          <MenuItem icon={<TextAlignStart size={17} aria-hidden="true" />} hint="Spoken word for word" checked={!agent} onClick={() => { setMode('script'); close(); }}>Script</MenuItem><MenuItem icon={<WandSparkles size={17} aria-hidden="true" />} hint="Plans the scenes for you to change" checked={agent} onClick={() => { setMode('agent'); close(); }}>Agent</MenuItem></>}</Popover>
        <button type="submit" className="icon-btn hm-send" aria-label={agent ? 'Send to the agent' : 'Start video'} title={agent ? 'Send to the agent' : 'Start video'} disabled={empty || task.busy}><ArrowUp size={18} aria-hidden="true" /></button>
      </div>
    </form>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    <ul className="hm-pills">
      {STARTERS.map(({ label, template }) => { const found = templates.find((t) => t.id === template); return found ? <li key={label}><button type="button" onClick={() => add(found.scenes.map((s) => s.script).join('\n\n'))}>{label}</button></li> : null; })}
      <li><a href="#/brand">Use a brand system</a></li><li><button type="button" aria-haspopup="dialog" onClick={openImport}>Import a script</button></li><li><a href="#/translate">Translate a video</a></li></ul>
  </>;
}
function Words({ title, text }: { title: string; text: string }) { return <span><b>{title}</b><small>{text}</small></span>; }
/** Asks the chosen source for its voices only once the list is opened. */
function VoiceRows({ value, onPick }: { value: VoiceChoice | null; onPick: (v: VoiceChoice | null) => void }) {
  const { source, voices, loading, error } = useVoices(); const id = source?.adapter.manifest.id;
  return <><MenuItem checked={!value} onClick={() => onPick(null)}>Choose later</MenuItem>
    {loading ? <p role="status">Getting the voice list</p> : error ? <p role="alert">{error}</p> : voices && !voices.length ? <p>This source has no voices.</p> : null}
    {id ? voices?.map((v) => <MenuItem key={v.id} hint={v.language} checked={v.id === value?.voiceId && id === value.providerId} onClick={() => onPick(voiceChoice(id, v))}>{v.name}</MenuItem>) : null}
    <a role="menuitem" className="ui-menu-item" href={id ? '#/voices' : '#/settings?stage=voice'}>{id ? 'Listen to voices' : 'Set up a voice source'}</a></>;
}
