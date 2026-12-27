import { FRAME_SIZE, type SceneElement, type ShapeElement, type TextElement } from '@openheygen/contracts';
import { Circle, Minus, Square, type LucideIcon } from 'lucide-react';
import { useCollection } from '../../services.tsx';
import { Section } from '../controls.tsx';
import { LayerTiming } from '../layer-timing.tsx';
import { pictureBox, useEditor } from '../context.tsx';

type Preset = Omit<TextElement, 'id' | 'type' | 'from' | 'to' | 'color'>;
const base = { from: 0, to: 1 } as const; const id = () => crypto.randomUUID();

export default function ElementsPanel() {
  const { state, scene, project, brandColors, element } = useEditor(); const kit = useCollection('brandKits')?.find((k) => k.id === project.brandKitId); const logo = useCollection('assets')?.find((a) => a.id === kit?.logoAssetId);
  const { width, height } = FRAME_SIZE[project.aspect]; const unit = Math.min(width, height) / 720; const px = (v: number) => Math.round(v * unit);
  const accent = brandColors[0] ?? '#00c4ff';
  const add = (...elements: SceneElement[]) => state.addElements(scene.id, elements);
  const text = (p: Preset): TextElement => ({ ...base, ...p, id: id(), type: 'text', color: '#191919' });
  const shape = (kind: ShapeElement['shape'], name: string, w: number, h: number): ShapeElement => ({ ...base, id: id(), type: 'shape', name, shape: kind, color: accent, x: 0.5 - w / 2, y: 0.5 - h / 2, w, h });
  // Sizes in frame pixels, so a circle is round and a line equally thick in every video shape.
  const w = (pixels: number) => px(pixels) / width; const h = (pixels: number) => px(pixels) / height;
  const presets: Array<{ label: string; className: string; make: () => TextElement }> = [
    { label: 'Title', className: 'ed-as-title', make: () => text({ name: 'Title', text: 'Your title', size: px(72), weight: 800, align: 'center', x: 0.1, y: 0.1, w: 0.8, h: h(110) }) },
    { label: 'Subtitle', className: 'ed-as-subtitle', make: () => text({ name: 'Subtitle', text: 'Your subtitle', size: px(42), weight: 600, align: 'center', x: 0.1, y: 0.28, w: 0.8, h: h(70) }) },
    { label: 'Text', className: '', make: () => text({ name: 'Text', text: 'Your text', size: px(30), weight: 400, align: 'left', x: 0.1, y: 0.42, w: 0.5, h: h(120), background: '#ffffff' }) },
  ];
  const nameCard = (back: string, stripe: string | null, ink: string) => {
    const left = 0.06; /* Clear of the captions */ const top = 0.6; const wide = Math.min(0.6, w(440));
    const words = (p: Preset): TextElement => ({ ...text(p), color: ink });
    add({ ...base, id: id(), type: 'shape', shape: 'rect', name: 'Name card', color: back, x: left, y: top, w: wide, h: h(112) },
      ...(stripe ? [{ ...base, id: id(), type: 'shape', shape: 'rect', name: 'Name card stripe', color: stripe, x: left, y: top, w: w(8), h: h(112) } as const] : []),
      words({ name: 'Role', text: 'Role or company', size: px(24), weight: 400, align: 'left', x: left + w(28), y: top + h(64), w: wide - w(44), h: h(34) }),
      words({ name: 'Name', text: 'Full name', size: px(38), weight: 800, align: 'left', x: left + w(28), y: top + h(14), w: wide - w(44), h: h(50) }));
  };
  const cards: Array<[label: string, back: string, stripe: string | null, ink: string]> = [['Light name card', '#ffffff', accent, '#191919'], ['Dark name card', '#191919', null, '#ffffff']];
  const shapes: Array<[string, LucideIcon, () => ShapeElement]> = [
    ['Rectangle', Square, () => shape('rect', 'Rectangle', w(320), h(180))], ['Circle', Circle, () => shape('circle', 'Circle', w(200), h(200))], ['Line', Minus, () => shape('line', 'Line', w(360), h(6))],
  ];
  return <>
    {element && <LayerTiming layer={element} />}
    <Section title="Text"><div className="ed-grid3 ed-texts">{presets.map((p) => <button key={p.label} type="button" className={p.className} onClick={() => add(p.make())}>{p.label}</button>)}</div><p className="small muted">Double-click text on the canvas to edit it.</p></Section>
    <Section title="Shapes"><div className="ed-grid3">{shapes.map(([label, Icon, make]) => <button key={label} type="button" className="ed-shape" aria-label={label} title={label} onClick={() => add(make())}><Icon size={44} strokeWidth={1.2} aria-hidden="true" /></button>)}</div></Section>
    <Section title="Name cards"><div className="ed-grid2">{cards.map(([label, back, stripe, ink]) => <button key={label} type="button" className="ed-shape ed-card-tile" aria-label={`${label}: Full name, Role`} title={label} onClick={() => nameCard(back, stripe, ink)}><span style={{ background: back, color: ink, borderLeft: stripe ? `3px solid ${stripe}` : undefined }}><b>Full name</b> Role</span></button>)}</div></Section>
    {kit ? <Section title="Logo">{logo ? <button type="button" className="ed-tilebtn" onClick={() => add({ ...base, id: id(), type: 'image', name: 'Logo', assetId: logo.id, ...pictureBox(project, logo, 0.14), x: 0.82, y: 0.05 })}>Add the {kit.name} logo</button> : <p className="small muted">{kit.name} has no logo. <a href="#/brand">Add one in Brand kit</a>.</p>}</Section> : null}
  </>;
}
