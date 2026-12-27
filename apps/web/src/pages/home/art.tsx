/** Pictures for the idea cards: the project's own photos, a wash on the side of the words, and small shapes. */
import type { CSSProperties, ReactNode } from 'react';
import { Photo, type PhotoName } from '../apps/photo.tsx';

export type ArtKind = 'face' | 'slides' | 'photo' | 'talk' | 'lesson' | 'lens' | 'film' | 'sound' | 'tiles';
const w = (o: number) => ({ fill: '#fff', fillOpacity: o });
const NIGHT = 'linear-gradient(90deg, rgb(20 20 45 / .86) 12%, rgb(20 20 45 / .5) 52%, rgb(20 20 45 / .08))';
/** Grows a picture from one of its edges, which moves what it shows to the other side. */
const from = (x: string, y: string, scale: number): CSSProperties => ({ objectPosition: '50% 20%', transformOrigin: `${x} ${y}`, transform: `scale(${scale})` });
const cell = (of: PhotoName, left: number, top: number, width: number, height: number, i: number, at = '50% 20%') => <i key={i} style={{ position: 'absolute', left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, borderRadius: 8, overflow: 'hidden' }}><Photo of={of} style={{ objectPosition: at }} /></i>;
/** A word that looks projected on the wall, with a glow of its own colour. */
const sign = (x: number, y: number, size: number, text: string, fill: string) => <text x={x} y={y} fontSize={size} fontWeight="700" fill={fill} fillOpacity=".9" style={{ filter: `drop-shadow(0 0 ${size / 6}px ${fill})` }}>{text}</text>;
const WALL: PhotoName[] = ['presenter', 'ocean', 'maker', 'coffee', 'maker', 'lens', 'ocean', 'presenter', 'coffee'];

const SCENES: Record<ArtKind, { back: ReactNode; wash: string; dark?: true; draw?: ReactNode }> = {
  face: { dark: true, back: <Photo of="presenter" style={from('0%', '10%', 1.38)} />, wash: 'linear-gradient(100deg, #d5ee5a 22%, rgb(213 238 90 / .72) 50%, rgb(213 238 90 / .12) 85%)' },
  slides: { back: <Photo of="coffee" style={from('100%', '40%', 1.5)} />, wash: NIGHT, draw: <g transform="rotate(-8 230 100)"><rect x="196" y="34" width="120" height="76" rx="5" {...w(0.5)} /><rect x="178" y="56" width="120" height="76" rx="5" {...w(0.72)} /><rect x="160" y="80" width="126" height="80" rx="5" fill="#fff" /><path d="M174 142v-18M190 142v-32M206 142v-24" stroke="#a9b4c4" strokeWidth="9" /><path d="M222 142v-42" stroke="#00c4ff" strokeWidth="9" /><path d="M240 104h32M240 118h24" stroke="#c3c9d3" strokeWidth="5" strokeLinecap="round" /></g> },
  photo: { back: [0, 1, 2].map((i) => cell('presenter', i * 33.5, -4, 32.7, 108, i, '50% 0%')), wash: 'linear-gradient(90deg, rgb(120 20 80 / .74) 10%, rgb(190 50 130 / .34) 55%, rgb(190 50 130 / .1))' },
  talk: { dark: true, back: <Photo of="presenter" style={from('0%', '0%', 1.22)} />, wash: 'linear-gradient(90deg, rgb(232 236 241 / .94) 16%, rgb(232 236 241 / .66) 46%, rgb(232 236 241 / .06) 80%)', draw: <><radialGradient id="hm-signs"><stop offset=".45" stopColor="#1b1e2b" stopOpacity=".8" /><stop offset="1" stopColor="#1b1e2b" stopOpacity="0" /></radialGradient><ellipse cx="274" cy="82" rx="88" ry="98" fill="url(#hm-signs)" />{sign(240, 62, 31, '你好', '#7fdcff')}{sign(233, 94, 20, 'Bonjour', '#d9a8ff')}{sign(245, 126, 24, 'Hola', '#7fdcff')}</> },
  lesson: { dark: true, back: <Photo of="coffee" style={{ objectPosition: '50% 30%', transform: 'scaleX(-1)' }} />, wash: 'linear-gradient(90deg, rgb(255 246 236 / .95) 18%, rgb(255 246 236 / .68) 46%, rgb(255 246 236 / .02) 80%)' },
  lens: { back: <Photo of="lens" style={from('0%', '50%', 1.2)} />, wash: 'linear-gradient(90deg, rgb(0 0 0 / .55) 10%, transparent 60%)' },
  film: { back: <Photo of="ocean" />, wash: 'linear-gradient(90deg, rgb(4 26 40 / .72) 12%, rgb(4 26 40 / .1) 70%)', draw: <><rect x="206" y="44" width="98" height="76" rx="8" fill="none" stroke="#5ee0ff" strokeWidth="3" /><path d="M206 132v14M304 132v14M214 139h82" stroke="#fff" strokeOpacity=".8" strokeWidth="2.500" strokeLinecap="round" /></> },
  sound: { back: <Photo of="maker" style={from('0%', '0%', 1.28)} />, wash: 'linear-gradient(90deg, rgb(25 20 16 / .82) 14%, rgb(25 20 16 / .4) 50%, rgb(25 20 16 / .05))', draw: <>{[14, 26, 40, 22, 34, 48, 28, 16].map((h, i) => <rect key={i} x={236 + i * 9} y={148 - h / 2} width="5" height={h} rx="2.500" {...w(0.92)} />)}</> },
  tiles: { back: <><i style={{ position: 'absolute', inset: 0, background: 'linear-gradient(91deg, #14142d, #335561)' }} />{WALL.map((of, i) => cell(of, 53 + (i % 3) * 15.6, 6 + Math.floor(i / 3) * 31, 14.2, 28, i))}</>, wash: 'linear-gradient(90deg, rgb(20 20 45 / .6) 40%, transparent 75%)' },
};
/** 'dark' when the words on a picture have to be dark. */
export const inkOf = (kind: ArtKind) => (SCENES[kind].dark ? 'dark' : undefined);
export function Art({ kind }: { kind: ArtKind }) {
  const { back, wash, draw } = SCENES[kind];
  return <span className="hm-pic" aria-hidden="true">{back}<i style={{ position: 'absolute', inset: 0, background: wash }} />{draw ? <svg viewBox="0 0 320 190" preserveAspectRatio="xMaxYMid slice">{draw}</svg> : null}</span>;
}
