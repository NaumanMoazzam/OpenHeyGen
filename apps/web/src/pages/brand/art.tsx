import type { CSSProperties } from 'react';
import { Photo, type PhotoName } from '../apps/photo.tsx';
import type { Look } from './styles.ts';

const paint = (c: string[]): CSSProperties => ({ '--c1': c[0] ?? '#ffffff', '--c2': c[1] ?? '#191919', '--c3': c[2] ?? c[1] ?? '#00c4ff', '--c4': c[3] ?? c[0] ?? '#ffffff', '--c5': c[4] ?? c[1] ?? '#191919' }) as CSSProperties;
/** A small drawn title card in the colours of a system. Sizes follow the width of the card. */
export function StyleArt({ look, name, colors }: { look: Look; name: string; colors: string[] }) {
  return <span className={`ba ba-${look}`} style={paint(colors)} aria-hidden="true"><i /><b>{name}</b><em /></span>;
}
export type FrameKind = 'cover' | 'claim' | 'compare' | 'lower' | 'steps' | 'close';
export const FRAMES: Array<{ kind: FrameKind; name: string; note: string }> = [
  { kind: 'cover', name: 'Cover', note: 'presenter with a title' }, { kind: 'claim', name: 'Big statement', note: 'one line, nothing else' }, { kind: 'compare', name: 'Comparison', note: 'two sides' },
  { kind: 'lower', name: 'Name card', note: 'over the presenter' }, { kind: 'steps', name: 'Steps', note: 'three lines in order' }, { kind: 'close', name: 'Ending', note: 'logo and a last line' },
];
/** The picture is as tall as the frame at 100, and wider than it needs to be, so the person stands beside the words. */
const person = (of: PhotoName, size: number, left: number, top: number) => <u><Photo of={of} style={{ width: `${size}%`, height: `${size}%`, left: `${left}%`, top: `${top}%` }} /></u>;
/** One example frame of a system. The people are the project's own example pictures. */
export function FrameArt({ kind, colors, logo }: { kind: FrameKind; colors: string[]; logo?: string }) {
  const mark = logo ? <img src={logo} alt="" /> : <s />;
  return <span className={`bf bf-${kind}`} style={paint(colors)} aria-hidden="true">{
    kind === 'cover' ? <>{person('presenter', 124, 0, -4)}<small>Your topic</small><b>A strong opening</b></> : kind === 'claim' ? <b>Say one thing,<br />and say it well</b>
      : kind === 'compare' ? <><span><small>Before</small><b>The old way</b></span><span><small>After</small><b>The new way</b></span></> : kind === 'lower' ? <>{person('maker', 124, 0, -3)}<span><b>Name</b><small>What they do</small></span></>
        : kind === 'steps' ? <><b>How it works</b><ol><li>First step</li><li>Second step</li><li>Third step</li></ol></> : <>{mark}<b>Thank you</b><small>Where to find you</small></>}</span>;
}
