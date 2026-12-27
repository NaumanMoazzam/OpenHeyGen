import { BRAND, Segmented } from '@openheygen/ui-theme';
import { ChevronRight, Info, Monitor, Moon, Plus, Sun } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../services.tsx';
import type { Settings } from '../settings.ts';
import { useFrame } from './frame.ts';
import { marksOn, setMarks } from './marks.ts';
import { useSourceRows } from './top-actions.tsx';

const THEMES: Array<{ value: Settings['theme']; title: string; Icon: typeof Sun }> = [{ value: 'system', title: 'Match device', Icon: Monitor }, { value: 'light', title: 'Light', Icon: Sun }, { value: 'dark', title: 'Dark', Icon: Moon }];
export function Preferences({ onNavigate }: { onNavigate: () => void }) {
  const { settings, updateSettings } = useApp(); const { openCreate } = useFrame(); const rows = useSourceRows(); const [marks, setOn] = useState(marksOn);
  return <div className="sh-prefs">
    <button type="button" className="sh-source" aria-haspopup="dialog" onClick={() => { onNavigate(); openCreate(); }}><Plus size={17} aria-hidden="true" /><span>Create a video</span><kbd>Alt C</kbd></button>
    <h2>Theme</h2><Segmented label="Theme" value={settings.theme} onChange={(theme) => updateSettings({ theme })} options={THEMES.map(({ value, title, Icon }) => ({ value, title, label: <Icon size={16} /> }))} />
    <h2>AI sources</h2>{rows.map(({ stage, label, Icon, ok, text }) => <a key={stage} className="sh-source" href={`#/settings?stage=${stage}`} onClick={onNavigate}><i className={ok ? 'sh-ok' : 'sh-todo'}><Icon size={17} /></i><span>{label}</span><b className={ok ? undefined : 'sh-warn'}>{text}</b><ChevronRight size={15} aria-hidden="true" /></a>)}
    <h2>For contributors</h2><label className="sh-source sh-switch"><span>Mark unfinished parts</span><input type="checkbox" role="switch" checked={marks} onChange={(e) => { setMarks(e.target.checked); setOn(e.target.checked); }} /></label>
    <a className="sh-source" href="#/" onClick={onNavigate}><Info size={17} aria-hidden="true" /><span>About {BRAND.name}</span><ChevronRight className="sh-end" size={15} aria-hidden="true" /></a>
  </div>;
}
