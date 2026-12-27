import type { CaptionSettings } from '@openheygen/contracts';
import { CAPTION_STYLES } from '@openheygen/studio-core';
import { Slider } from '@openheygen/ui-theme';
import type { CSSProperties } from 'react';
import { AiLabelSwitch, percent } from '../controls.tsx';
import { useEditor } from '../context.tsx';

/** Lights up word by word, the way captions follow the voice. */
const SAMPLE = [['Say', 'it', 'in'], ['your', 'words']];
export default function CaptionsPanel() {
  const { state, project } = useEditor(); const { captions } = project;
  const set = (patch: Partial<CaptionSettings>, key?: string) => state.update((p) => ({ ...p, captions: { ...p.captions, ...patch } }), key ? { key } : {});
  return <>
    <label className="ed-switch"><span><b>Show captions</b><span className="small muted">On every scene, from the script</span></span><input type="checkbox" role="switch" checked={captions.enabled} onChange={(e) => set({ enabled: e.target.checked })} /></label>
    <div className="ed-capstyles" role="group" aria-label="Caption style">{CAPTION_STYLES.map((s) => <button key={s.id} type="button" className="ed-capstyle" aria-label={`${s.name} captions`} title={s.name} aria-pressed={captions.enabled && s.id === captions.styleId} onClick={() => set({ styleId: s.id, enabled: true })}>
      <b style={{ '--word': s.highlight, color: s.color, background: s.background ?? undefined, fontWeight: s.weight, textTransform: s.uppercase ? 'uppercase' : undefined, WebkitTextStroke: s.outline ? '3px #000' : undefined, paintOrder: 'stroke fill' } as CSSProperties}>{SAMPLE.map((line, i) => <span key={i}>{line.map((w) => <i key={w}>{w} </i>)}</span>)}</b></button>)}</div>
    {captions.enabled ? <Slider label="Height on screen" min={0.05} max={0.95} step={0.01} value={captions.y} format={(v) => `${percent(v)} down`} onChange={(y) => set({ y }, 'caption-y')} /> : null}
    <p className="small muted">Timing is estimated until a scene is generated. To download captions as a file, open the project menu and choose Export captions.</p>
    <AiLabelSwitch />
  </>;
}
