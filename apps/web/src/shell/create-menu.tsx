import type { Aspect } from '@openheygen/contracts';
import { ChevronRight, Clapperboard, FileText, ImagePlus, Languages, LayoutTemplate, Video, WandSparkles, type LucideIcon } from 'lucide-react';
import { useLayoutEffect, useState, type CSSProperties } from 'react';
import { draftProject, openNew } from '../pages/common/projects.ts';
import { ASPECTS } from '../pages/common/ui.tsx';
import { messageOf } from '../pages/common/use-task.ts';
import { go } from '../router.ts';
import { useApp } from '../services.tsx';
import { useDialog } from './use-dialog.ts';

type Mode = 'create' | 'translate';
const WIDTH = 506; const HEIGHT = 262; const EDGE = 12;
/** Beside the button that opened it, or in the middle when it was opened from the keyboard or there is no room. */
function placeAt(at: DOMRect | undefined): CSSProperties {
  if (!at || innerWidth < WIDTH + 2 * EDGE) return { inset: 0, margin: 'auto' };
  const below = at.bottom + 8; const above = at.top - 8 - HEIGHT;
  return { left: Math.max(EDGE, Math.min(at.left, innerWidth - WIDTH - EDGE)), top: below + HEIGHT + EDGE <= innerHeight ? below : Math.max(EDGE, above) };
}
/** The kinds of work on the left and the ways to start on the right. */
export function CreateMenu({ open, at, onClose, onImport }: { open: boolean; at?: DOMRect; onClose: () => void; onImport: () => void }) {
  const { store, toast } = useApp();
  const [mode, setMode] = useState<Mode>('create'); const [style, setStyle] = useState<CSSProperties>();
  useLayoutEffect(() => {
    if (!open) return;
    setMode('create');
    setStyle(placeAt(at));
  }, [open, at]);
  const visit = (path: string) => { onClose(); go(path); };
  const start = (aspect: Aspect) => { onClose(); openNew(store, draftProject({ aspect })).catch((e: unknown) => toast(`The project was not created. ${messageOf(e)}`)); };
  const tab = (value: Mode, Icon: LucideIcon, label: string) => <button type="button" className="sh-tab" aria-pressed={mode === value} onClick={() => setMode(value)}><i><Icon size={17} aria-hidden="true" /></i><span>{label}</span><ChevronRight size={16} aria-hidden="true" /></button>;
  const item = (Icon: LucideIcon, label: string, onClick: () => void) => <button type="button" className="sh-item" onClick={onClick}><Icon size={17} aria-hidden="true" /><span>{label}</span></button>;
  return <dialog className="sh-flyout" style={style} aria-label="Create" {...useDialog(open, onClose)}>{open ? <div className="sh-flyout-in">
    <div className="sh-col">{tab('create', Video, 'Create a video')}{tab('translate', Languages, 'Translate a video')}</div>
    <div className="sh-col">{mode === 'create' ? <>
      <div className="sh-start">{item(Clapperboard, 'Open the studio', () => start('16:9'))}<span className="sh-shapes">{ASPECTS.map(({ value, name, icon: Icon }) => <button key={value} type="button" aria-label={`Open the studio, ${name} ${value}`} title={`${name} ${value}`} onClick={() => start(value)}><Icon size={15} aria-hidden="true" /></button>)}</span></div>
      {item(WandSparkles, 'Video agent', () => visit('agent'))}
      {item(ImagePlus, 'Photo to video', () => visit('avatars?new=video'))}
      {item(LayoutTemplate, 'Use a template', () => visit('templates'))}
      {item(FileText, 'Import a script', onImport)}
    </> : <>
      {item(Languages, 'Translate a project', () => visit('translate'))}
      <p className="small muted sh-note">Only projects made here can be translated, not finished video files.</p>
    </>}</div>
  </div> : null}</dialog>;
}
