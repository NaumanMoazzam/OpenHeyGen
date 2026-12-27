import { ArrowRight, AudioLines, Check, Lock, UserRound, Video, type LucideIcon } from 'lucide-react';
import { useProgress } from './progress.ts';

interface Step { title: string; short: string; hint: string; icon: LucideIcon; done: boolean; /** Where it is done. Without one it starts a video. */ href?: string; /** Where the result is, once done. */ result: { label: string; href: string }; /** Why it cannot be done yet. */ locked?: string | false }
/** The way to a first video. The next step to do is the wide card. */
export function Steps({ busy, onCreate }: { busy: boolean; onCreate: () => void }) {
  const progress = useProgress();
  if (!progress) return <div className="hm-steps" aria-hidden="true" />;
  const steps: Step[] = [
    { title: 'Create your avatar', short: 'Create avatar', hint: 'One clear photo is enough', icon: UserRound, done: progress.avatar, href: '#/avatars?new=1', result: { label: 'Avatars', href: '#/avatars' } },
    { title: 'Choose a voice', short: 'Choose voice', hint: 'Your computer or your own account', icon: AudioLines, done: progress.voice, href: '#/settings?stage=voice', result: { label: 'Voices', href: '#/voices' } },
    { title: 'Create a video', short: 'Create video', hint: 'Write the script, then pick a look', icon: Video, done: progress.video, result: { label: 'Projects', href: '#/projects' }, locked: !progress.avatar && 'Add an avatar first' },
  ];
  const next = steps.findIndex((s) => !s.done);
  return <ol className="hm-steps" aria-label="Steps to your first video" data-next={next + 1}>{steps.map((s, i) => i === next ? <li key={s.title} className="hm-wide" aria-current="step">
    <Petals /><span className="hm-emblem" aria-hidden="true"><s.icon size={44} strokeWidth={1.5} /></span>
    <div><p>Step {i + 1}</p><h2>{s.title}</h2><span className="hm-hint">{s.hint}</span></div>
    {s.href ? <a className="hm-glass" href={s.href}>Continue</a> : <button type="button" className="hm-glass" disabled={busy} onClick={onCreate}>Continue</button>}
  </li> : <li key={s.title} className="hm-step"><s.icon className="hm-ghost" size={80} strokeWidth={1.75} aria-hidden="true" /><p>Step {i + 1}{s.done ? <span className="sr-only"> (done)</span> : null}</p>
    {s.done ? <a className="hm-do" href={s.result.href}>{s.result.label}<Check size={14} aria-hidden="true" /></a>
      : s.locked ? <span className="hm-do hm-locked" title={s.locked}>{s.short}<Lock size={14} aria-hidden="true" /><span className="sr-only">. {s.locked}</span></span>
        : s.href ? <a className="hm-do" href={s.href}>{s.short}<ArrowRight size={14} aria-hidden="true" /></a>
          : <button type="button" className="hm-do" disabled={busy} onClick={onCreate}>{s.short}<ArrowRight size={14} aria-hidden="true" /></button>}
  </li>)}</ol>;
}
/** Blades around a middle that lies above the card, like a lens closing. Each has a lit edge and a darker side for its thickness. They turn very slowly. */
const BLADE = 'M46 6 188-52 166 82Z';
const BLADES = ['a', 'c', 'b', 'a', 'b'] as const;
function Petals() {
  const tint = (id: string, from: string, to: string) => <linearGradient id={`hm-petal-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>;
  return <svg className="hm-petals" viewBox="-220 -220 440 440" aria-hidden="true"><defs>
    {tint('a', '#8fc8ff', '#ff9ffa')}{tint('b', '#5fe3ff', '#62e39a')}{tint('c', '#7ff0b5', '#35d79a')}{tint('a-side', '#5b8fd8', '#c46fd0')}{tint('b-side', '#23a9cf', '#1fae74')}{tint('c-side', '#3cc489', '#1a9f72')}</defs>
    <g strokeLinejoin="round">{BLADES.map((c, i) => <g key={i} transform={`rotate(${100 + i * 72})`}>
      <path d={BLADE} transform="translate(7 5)" fill={`url(#hm-petal-${c}-side)`} stroke={`url(#hm-petal-${c}-side)`} strokeWidth="24" />
      <path d={BLADE} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="26" /><path d={BLADE} fill={`url(#hm-petal-${c})`} stroke={`url(#hm-petal-${c})`} strokeWidth="23" /></g>)}</g></svg>;
}
