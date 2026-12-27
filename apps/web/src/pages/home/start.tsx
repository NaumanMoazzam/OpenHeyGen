import { BRAND } from '@openheygen/ui-theme';
import { ArrowRight } from 'lucide-react';
import { Art, inkOf, type ArtKind } from './art.tsx';
import { Composer } from './composer.tsx';

const CARDS: Array<{ title: [string, string]; link: string; href: string; art: ArtKind }> = [
  { title: ['Create an', 'avatar'], link: 'Go to avatars', href: '#/avatars?new=1', art: 'face' },
  { title: ['PPT/PDF', 'to video'], link: 'Create now', href: '#/slides', art: 'slides' },
  { title: ['Photo', 'to video'], link: 'Try it now', href: '#/avatars?new=video', art: 'photo' },
  { title: ['Translate', 'any video'], link: 'Translate now', href: '#/translate', art: 'talk' },
  { title: ['Start from', 'a template'], link: 'Create yours', href: '#/templates', art: 'lesson' },
  { title: ['Cinematic', 'shots'], link: 'Have a look', href: '#/cinematic', art: 'lens' },
  { title: ['AI clipping', 'of long videos'], link: 'Have a look', href: '#/clipping', art: 'film' },
  { title: ['Video', 'podcast'], link: 'Have a look', href: '#/podcast', art: 'sound' },
  { title: ['Many videos', 'at once'], link: 'Open batch mode', href: '#/batch', art: 'tiles' },
];
/** Home for people who have made something: write first, then ideas. */
export function StartHome() {
  return <div className="hm-start">
    <h1>Start with your words</h1><p className="hm-line">{BRAND.name} turns a script into a video with your avatar.</p>
    <Composer />
    <ul className="hm-grid">{CARDS.map(({ title, link, href, art }) => <li key={href}><a className="hm-art" data-ink={inkOf(art)} href={href}><Art kind={art} /><b>{title[0]}<br />{title[1]}</b><span>{link}<ArrowRight size={16} aria-hidden="true" /></span></a></li>)}</ul>
  </div>;
}
