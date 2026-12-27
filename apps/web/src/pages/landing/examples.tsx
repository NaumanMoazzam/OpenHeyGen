import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface Example { title: string; type: string; image: string; prompt: string; lines: string[] }
export const examples: Example[] = [
  {
    title: 'Welcome to the team', type: 'Onboarding', image: 'avatar-presenter',
    prompt: 'Welcome a new teammate and walk them through their first day.',
    lines: ['Welcome to the team. I’m glad you’re here.', 'Let’s start with a quick tour of the studio.', 'Then we’ll meet the people behind your first project.'],
  },
  {
    title: 'The midnight zone', type: 'Short lesson', image: 'hero-ocean',
    prompt: 'Explain how deep-sea explorers find their way in the dark.',
    lines: ['A kilometre below the waves, sunlight disappears.', 'Our little explorer has two ways to see.', 'It can switch on its lights or listen for echoes.'],
  },
  {
    title: 'A quieter morning', type: 'Product launch', image: 'hero-commercial',
    prompt: 'Introduce a compact espresso machine for a quiet morning ritual.',
    lines: ['Good espresso starts long before the first sip.', 'Grind your beans, fill the basket and press once.', 'The rest of the morning is yours.'],
  },
  {
    title: 'Behind the lens', type: 'Tutorial', image: 'model-cinema',
    prompt: 'Show a new photographer how to soften a portrait background.',
    lines: ['Want the background to fall out of focus?', 'Start with a wide aperture and move a little closer.', 'Now give your subject some space behind them.'],
  },
  {
    title: 'Inside our workshop', type: 'Founder story', image: 'hero-studio',
    prompt: 'Take viewers behind the scenes of a small design workshop.',
    lines: ['This used to be an empty warehouse.', 'We built our first desk right here by the window.', 'Today it’s where we test every new design.'],
  },
];

export const picture = (sample: Example) => `./showcase/${sample.image}.jpg`;
const wrapped = (index: number) => (index + examples.length) % examples.length;

/** A silent, timed script preview. It never synthesises a person or submits a generation. */
export function Examples({ index, onChange, onUse, frozen }: {
  index: number; onChange: (i: number) => void; onUse?: (sample: Example) => void; frozen: boolean;
}) {
  const sample = examples[index]!;
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [line, setLine] = useState(0);
  const [hovering, setHovering] = useState(false);
  const touch = useRef(0);
  const choose = (next: number) => { setLine(0); onChange(wrapped(next)); };
  useEffect(() => {
    if (paused || frozen || hovering) return;
    const timer = setTimeout(() => {
      if (line + 1 < sample.lines.length) setLine(line + 1);
      else { setLine(0); onChange(wrapped(index + 1)); }
    }, 3200);
    return () => clearTimeout(timer);
  }, [frozen, hovering, index, line, onChange, paused, sample]);
  const side = (step: number) => {
    const other = examples[wrapped(index + step)]!;
    const Icon = step === 1 ? ChevronRight : ChevronLeft;
    return <button type="button" className="example-peek" aria-label={`Show ${other.title}`} onClick={() => choose(index + step)}>
      <img src={picture(other)} alt="" /><span><Icon size={20} aria-hidden="true" /></span>
    </button>;
  };
  return <section className="examples" aria-label="Example scripts" aria-roledescription="carousel"
    onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}
    onTouchStart={(e) => { touch.current = e.touches[0]!.clientX; }}
    onTouchEnd={(e) => { const delta = e.changedTouches[0]!.clientX - touch.current; if (Math.abs(delta) > 60) choose(index + (delta > 0 ? -1 : 1)); }}
    onKeyDown={(e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); choose(index + (e.key === 'ArrowRight' ? 1 : -1)); }
    }}>
    <div className="example-strip">
      {side(-1)}
      <div className="example-active" role="group" aria-label={`${index + 1} of ${examples.length}, ${sample.title}`}>
        <img key={sample.image} src={picture(sample)} alt="" fetchPriority="high" />
        <div className="example-top">
          <span>{sample.type}</span>
          <button type="button" aria-label={paused ? 'Play examples' : 'Pause examples'} onClick={() => { setHovering(false); setPaused(!paused); }}>
            {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
          </button>
        </div>
        <div className="example-script" key={sample.image + line}><span>{sample.lines[line]}</span></div>
        <div className="example-foot">
          <strong>{sample.title}</strong>
          <button type="button" disabled={!onUse} onClick={() => onUse?.(sample)}>Use script <ArrowRight size={16} /></button>
        </div>
      </div>
      {side(1)}
    </div>
    <div className="example-navigation">
      <button type="button" aria-label="Previous example" onClick={() => choose(index - 1)}><ArrowLeft size={19} /></button>
      {examples.map(({ title }, i) => <button type="button" key={title} className="example-index" aria-current={index === i ? 'true' : undefined}
        aria-label={`Preview ${title}`} onClick={() => choose(i)}><i /></button>)}
      <button type="button" aria-label="Next example" onClick={() => choose(index + 1)}><ArrowRight size={19} /></button>
    </div>
  </section>;
}
