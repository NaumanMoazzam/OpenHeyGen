import type { Aspect } from '@openheygen/contracts';
import { MenuItem, Popover } from '@openheygen/ui-theme';
import { ChevronDown, Clock, FileText, Plug, Settings2, WandSparkles } from 'lucide-react';
import { go } from '../../router.ts';
import { useApp } from '../../services.tsx';
import { ASPECTS } from './ui.tsx';

const formats: Record<Aspect, string> = {
  '16:9': 'Landscape for presentations', '9:16': 'Portrait for short videos', '1:1': 'Square for social posts',
};

export function FormatPicker({ value, onChange, className = 'btn pg-chip' }: {
  value: Aspect; onChange: (aspect: Aspect) => void; className?: string;
}) {
  const shape = ASPECTS.find((a) => a.value === value) ?? ASPECTS[0]!;
  return <Popover menu label={`Aspect ratio: ${value}`} className={className} width={278}
    trigger={<><shape.icon size={16} />{value}<ChevronDown size={14} /></>}>
    {(close) => ASPECTS.map(({ value: ratio, icon: Icon }) =>
      <MenuItem key={ratio} icon={<Icon size={19} />} checked={ratio === value} hint={formats[ratio]}
        onClick={() => { onChange(ratio); close(); }}>{ratio}</MenuItem>)}
  </Popover>;
}

export function ScriptMode({ writing, onChange, className = 'btn pg-chip' }: {
  writing: boolean; onChange: (enabled: boolean) => void; className?: string;
}) {
  const writer = useApp().bound('script');
  return <Popover menu label={`Script mode: ${writing ? 'AI writer' : 'Original text'}`} width={304} className={className}
    trigger={<>{writing ? <WandSparkles size={16} /> : <FileText size={16} />}<span>{writing ? 'AI writer' : 'Script'}</span><ChevronDown size={14} /></>}>
    {(close) => <>
      <MenuItem icon={<FileText size={19} />} checked={!writing} hint="Split scenes with blank lines."
        onClick={() => { onChange(false); close(); }}>Original text</MenuItem>
      {writer?.adapter.script && <MenuItem icon={<WandSparkles size={19} />} checked={writing} hint={`Draft scenes with ${writer.adapter.manifest.name}`}
        onClick={() => { onChange(true); close(); }}>AI writer</MenuItem>}
      <hr />
      <MenuItem icon={writer ? <Settings2 size={19} /> : <Plug size={19} />} hint={writer ? 'Change your writing model' : 'Draft scenes from a short prompt'}
        onClick={() => { close(); go('settings?stage=script'); }}>{writer ? 'Writer settings' : 'Connect an AI writer'}</MenuItem>
    </>}
  </Popover>;
}

const lengths = [15, 30, 60, 120, 180];
export function DurationPicker({ value, onChange, className = 'btn pg-chip' }: {
  value: number; onChange: (seconds: number) => void; className?: string;
}) {
  const label = (seconds: number) => seconds < 60 ? seconds + ' sec' : seconds / 60 + ' min';
  return <Popover menu label={'Target duration: ' + label(value)} className={className} width={190}
    trigger={<><Clock size={15} />{label(value)}<ChevronDown size={14} /></>}>
    {(close) => lengths.map((seconds) => <MenuItem key={seconds} checked={value === seconds}
      onClick={() => { onChange(seconds); close(); }}>{label(seconds)}</MenuItem>)}
  </Popover>;
}

export function validVideoOptions(draft: { aspect: string; seconds: number }) {
  return Object.hasOwn(formats, draft.aspect) && lengths.includes(draft.seconds);
}
