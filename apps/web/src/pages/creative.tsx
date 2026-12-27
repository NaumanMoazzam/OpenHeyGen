import { ChevronDown, Crop, Hourglass, Plus, Scaling, Sparkles, Volume2, type LucideIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { AppPage } from '../modules/frame.tsx';
import { StubBanner, StubButton } from '../stubs/ui.tsx';
import './creative/creative.css';

type Kind = 'video' | 'image' | 'voice' | 'music';
const KINDS: Array<{ id: Kind; label: string; ask: string; hint: string; ideas: Array<[name: string, text: string]> }> = [
  { id: 'video', label: 'Video', ask: 'Describe your shot', hint: 'For example: a paper boat drifts down a rainy street, camera close to the water.', ideas: [['Several scenes', 'Three short scenes that follow one object through a day: morning, noon and night.'], ['Product close-up', 'A slow close-up of a ceramic cup on a wooden table, soft window light.'], ['Moving camera', 'The camera glides over a pine forest and rises until the sea comes into view.'], ['Two characters', 'Two paper puppets meet on a small stage and wave to each other.']] },
  { id: 'image', label: 'Image', ask: 'Describe your picture', hint: 'For example: a quiet desk by a window, morning light, no people.', ideas: [['Plain background', 'A soft sand-coloured wall with a gentle shadow, room for text at the left.'], ['Office corner', 'A bright office corner with one plant and an empty chair.'], ['Flat drawing', 'A flat drawing of a city street in three colours.'], ['Landscape', 'Rolling green hills at sunrise with low fog.']] },
  { id: 'voice', label: 'Voice', ask: 'Write what should be said', hint: 'For example: welcome back. Today we look at three small changes.', ideas: [['Welcome', 'Hello, and welcome. Here is what you will learn in the next two minutes.'], ['Reminder', 'A short reminder: the office closes early on Friday.'], ['Calm reading', 'Take a slow breath in. Hold it. Now let it go.'], ['Questions', 'What is it for? Who is it for? And how do you begin?']] },
  { id: 'music', label: 'Music', ask: 'Describe your music', hint: 'For example: slow piano with light rain, calm, no voice.', ideas: [['Calm', 'Slow piano and soft strings, calm, no voice.'], ['Upbeat', 'Light drums and a bright guitar, cheerful, no voice.'], ['Tension', 'Low pulsing notes that grow slowly.'], ['Short intro', 'A five second opening with bells.']] },
];
const CHOICES: Array<[LucideIcon, string]> = [[Hourglass, 'Any length'], [Scaling, '720p'], [Crop, '16:9'], [Volume2, 'Sound on']];

export default function CreativeStudio() {
  const [kind, setKind] = useState<Kind>('video'); const [text, setText] = useState(''); const id = useId();
  const now = KINDS.find((k) => k.id === kind)!;
  return <AppPage title="Creative studio" className="cr">
    <div className="cr-bar"><div role="group" aria-label="What to make">{KINDS.map((k) => <button key={k.id} type="button" aria-pressed={k.id === kind} onClick={() => setKind(k.id)}>{k.label}</button>)}</div>
      <StubButton stub="creative-model" className="cr-model"><i><Sparkles size={22} aria-hidden="true" /></i><span><b>No model yet</b><small>Choose a source</small></span><ChevronDown size={12} aria-hidden="true" /></StubButton></div>
    <div className="cr-card">
      <StubButton stub="creative-reference" className="cr-add" aria-label="Add a reference"><i><Plus size={14} aria-hidden="true" /></i><span aria-hidden="true"><em>{['Add image', 'Add video', 'Add avatar', 'Add reference', 'Add image'].map((t, i) => <b key={i}>{t}</b>)}</em></span></StubButton>
      <label htmlFor={id}>{now.ask}</label>
      <textarea id={id} placeholder={now.hint} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="cr-foot"><div>{CHOICES.map(([Icon, name]) => <StubButton key={name} stub="creative-options" className="cr-choice"><Icon size={12} aria-hidden="true" />{name}<ChevronDown size={10} aria-hidden="true" /></StubButton>)}</div><StubButton stub="creative-make" className="cr-go">Generate</StubButton></div>
    </div>
    <div className="cr-ideas" role="group" aria-label="Ideas to start from">{now.ideas.map(([name, idea]) => <button key={name} type="button" onClick={() => { setText(idea); document.getElementById(id)?.focus(); }}>{name}</button>)}<a href="#/remix">Remix a video<b>New</b></a></div>
    <StubBanner stub="creative-make" />
  </AppPage>;
}
