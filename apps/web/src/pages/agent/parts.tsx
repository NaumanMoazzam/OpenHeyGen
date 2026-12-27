/** The choices around the brief. Each one is a button that opens a short list. */
import type { Aspect, Avatar, BrandKit, VoiceChoice } from '@openheygen/contracts';
import { Popover } from '@openheygen/ui-theme';
import { AudioLines, Check, ChevronDown, CircleUserRound, SlidersHorizontal, SwatchBook, Text, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAssetUrl } from '../../services.tsx';
import { StubButton } from '../../stubs/ui.tsx';
import { useVoices, voiceChoice } from '../common/sources.tsx';
import { ASPECTS } from '../common/ui.tsx';
import { lengthName, LENGTHS, STYLES, type PlanRequest } from './brief.ts';

function Option({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick}><span>{children}</span>{on ? <Check size={16} aria-hidden="true" /> : null}</button>;
}
function Part({ icon: Icon, name, value, picture, children }: { icon: LucideIcon; name: string; value: string; picture?: string | null; children: (close: () => void) => ReactNode }) {
  return <Popover label={`${name}: ${value}`} className="ag-part" width={260} trigger={<><i>{picture ? <img src={picture} alt="" /> : <Icon size={18} aria-hidden="true" />}</i><span><small>{name}</small> <b>{value}</b></span></>}>{(close) => <div className="ag-list">{children(close)}</div>}</Popover>;
}
export function AvatarPart({ avatars, value, onChange }: { avatars: Avatar[]; value: Avatar | undefined; onChange: (id: string | null) => void }) {
  const face = useAssetUrl(value?.photoAssetId);
  return <Part icon={CircleUserRound} name="Avatar" value={value?.name ?? 'Choose later'} picture={face}>{(close) => <><Option on={!value} onClick={() => { onChange(null); close(); }}>Choose later</Option>
    {avatars.map((a) => <Option key={a.id} on={a.id === value?.id} onClick={() => { onChange(a.id); close(); }}>{a.name}</Option>)}<a href="#/avatars?new=1">Create an avatar</a></>}</Part>;
}
export function VoicePart({ value, onChange }: { value: VoiceChoice | null; onChange: (v: VoiceChoice | null) => void }) {
  return <Part icon={AudioLines} name="Voice" value={value?.name ?? 'Choose later'}>{(close) => <Voices value={value} onPick={(v) => { onChange(v); close(); }} />}</Part>;
}
/** Asks the chosen source for its voices only once the list is opened. */
function Voices({ value, onPick }: { value: VoiceChoice | null; onPick: (v: VoiceChoice | null) => void }) {
  const { source, voices, loading, error } = useVoices(); const id = source?.adapter.manifest.id;
  return <><Option on={!value} onClick={() => onPick(null)}>Choose later</Option>
    {loading ? <p role="status">Getting the voice list</p> : error ? <p role="alert">{error}</p> : voices && !voices.length ? <p>This source has no voices.</p> : null}
    {id ? voices?.map((v) => <Option key={v.id} on={v.id === value?.voiceId && id === value.providerId} onClick={() => onPick(voiceChoice(id, v))}>{v.name}</Option>) : null}
    <a href={id ? '#/voices' : '#/settings?stage=voice'}>{id ? 'Listen to voices' : 'Set up a voice source'}</a></>;
}
export function BrandPart({ kits, value, onChange }: { kits: BrandKit[]; value: BrandKit | undefined; onChange: (id: string | null) => void }) {
  return <Part icon={SwatchBook} name="Brand system" value={value?.name ?? 'None'}>{(close) => <><Option on={!value} onClick={() => { onChange(null); close(); }}>None</Option>
    {kits.map((k) => <Option key={k.id} on={k.id === value?.id} onClick={() => { onChange(k.id); close(); }}>{k.name}</Option>)}<a href="#/brand">Open brand systems</a></>}</Part>;
}

export type Choices = Required<Omit<PlanRequest, 'text'>> & { aspect: Aspect };
export function SettingsPart({ value, onChange, writes }: { value: Choices; onChange: (patch: Partial<Choices>) => void; /** A script source is ready, so style and length count. */ writes: boolean }) {
  const group = (name: string, options: ReactNode) => <><h3>{name}</h3><div role="group" aria-label={name}>{options}</div></>;
  return <Popover label="Video settings" className="ag-round" width={304} trigger={<SlidersHorizontal size={17} aria-hidden="true" />}>{() => <div className="ag-set">
    {group('Shape', ASPECTS.map(({ value: v, name }) => <button key={v} type="button" aria-pressed={v === value.aspect} onClick={() => onChange({ aspect: v })}>{name}</button>))}
    {!writes && group('Split scenes', (['auto', 'paragraph', 'sentence'] as const).map((split) =>
      <button key={split} type="button" aria-pressed={value.split === split} onClick={() => onChange({ split })}>
        {{ auto: 'Auto', paragraph: 'Blank lines', sentence: 'Sentences' }[split]}
      </button>))}
    {group('Style', STYLES.map((s) => <button key={s.id} type="button" title={s.guide} disabled={!writes} aria-pressed={s.id === value.style} onClick={() => onChange({ style: s.id })}>{s.name}</button>))}
    {group('Length', LENGTHS.map((s) => <button key={s} type="button" disabled={!writes} aria-pressed={s === value.seconds} onClick={() => onChange({ seconds: s })}>{lengthName(s)}</button>))}
    {writes ? null : <p>Style and length need a script source. <a href="#/settings?stage=script">Choose one in AI sources</a></p>}
  </div>}</Popover>;
}
export function ModePart() {
  return <Popover label="Way of working: storyboard" className="ag-mode" width={260} align="end" trigger={<><Text size={16} aria-hidden="true" />Storyboard<ChevronDown size={14} aria-hidden="true" /></>}>{(close) => <div className="ag-list">
    <Option on onClick={close}>Storyboard<small>All scenes at once, for you to change</small></Option>
    <StubButton stub="agent-chat"><span>Chat<small>Asks you questions first. Not built yet</small></span></StubButton></div>}</Popover>;
}
