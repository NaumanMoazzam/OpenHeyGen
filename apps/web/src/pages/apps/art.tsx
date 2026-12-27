import type { ReactNode } from 'react';
import { shotsOn } from './photo.tsx';
/** A picture for each app: the project's own photos with small shapes on top. No real screens and no results. */
export type ArtKind = 'creative' | 'agent' | 'podcast' | 'slides' | 'cinematic' | 'studio' | 'card' | 'photo' | 'remix' | 'upscale' | 'interactive' | 'template' | 'clipping' | 'translate' | 'batch' | 'script';
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const bars = (x: number, y: number, widths: number[], fill: string, gap = 10, h = 5) => widths.map((w, i) => <rect key={`${x}-${i}`} x={x} y={y + i * gap} width={w} height={h} rx={h / 2} fill={fill} />);
const spark = (x: number, y: number, r: number, fill: string) => <path d={`M${x} ${y - r}q${r * .15} ${r * .85} ${r} ${r}q${-r * .85} ${r * .15} ${-r} ${r}q${-r * .15} ${-r * .85} ${-r} ${-r}q${r * .85} ${-r * .15} ${r} ${-r}z`} fill={fill} />;
const W = 236; const H = 112.8; const shot = shotsOn(W, H);
const draw = (shapes: ReactNode, w = W, h = H) => <svg className="ap-draw" viewBox={`0 0 ${w} ${h}`}>{shapes}</svg>;
/** A colour wash over the whole picture, or the ground when there is none. */
const wash = (id: string, from: string, to: string, opacity = 1, w = W, h = H) => <><linearGradient id={`ap-${id}`} x2="1" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient><rect width={w} height={h} fill={`url(#ap-${id})`} fillOpacity={opacity} /></>;
const words = (x: number, y: number, size: number, text: string, fill: string, weight = 700) => <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill}>{text}</text>;
/** Three sheets with a chart. */
const sheets = <><rect x="70" y="20" width="96" height="66" rx="3" fill="#dfe4ea" transform="rotate(-13 118 60)" /><rect x="76" y="18" width="96" height="66" rx="3" fill="#eef1f5" transform="rotate(-4 124 58)" /><g transform="rotate(6 137 60)"><rect x="86" y="22" width="98" height="70" rx="3" fill="#fff" />{bars(95, 31, [46, 32], '#4e5666', 8, 4)}{[14, 22, 18, 30].map((h, i) => <rect key={h} x={96 + i * 13} y={85 - h} width="8" height={h} rx="1.5" fill={i === 3 ? '#00c4ff' : '#a9b4c4'} />)}<circle cx="165" cy="66" r="12" fill="#d6dbe3" /><path d="M165 66V54a12 12 0 0 1 12 12z" fill="#5b6cf9" /></g></>;
/** Words that look projected on the wall: a dark wash that takes the shelf away, a faint panel, and the word with a glow of its own colour. */
const greetings = (id: string, at: Array<[x: number, y: number, size: number, text: string]>, w: number, h: number, washes: Array<[x: number, y: number, rx: number, ry: number]>) => <><radialGradient id={`ap-${id}`}><stop offset=".45" stopColor="#1b1e2b" stopOpacity=".82" /><stop offset="1" stopColor="#1b1e2b" stopOpacity="0" /></radialGradient>
  <rect width={w} height={h} fill="#20232c" fillOpacity=".3" />{washes.map(([x, y, rx, ry]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#ap-${id})`} />)}
  {at.map(([x, y, size, text], i) => { const color = i % 2 ? '#d9a8ff' : '#7fdcff'; return <g key={text} fillOpacity=".88" style={{ filter: `drop-shadow(0 0 ${size / 6}px ${color})` }}>{words(x, y, size, text, color)}</g>; })}</>;

const ART: Record<ArtKind, ReactNode> = {
  creative: shot('ocean', [110, 30, 500]),
  agent: <>{shot('coffee', [40, 20, 500])}{draw(<><rect x="52" y="70" width="132" height="34" rx="6" fill="#fff" />{bars(60, 78, [104, 72], '#8b94a3', 8, 3.5)}<circle cx="174" cy="94" r="5.500" fill="#e58bf5" /><path d="M174 97v-6m-2.500 2.500 2.500-2.500 2.500 2.500" stroke="#fff" strokeWidth="1.300" {...line} />{spark(63, 97.5, 3.5, '#00c4ff')}</>)}</>,
  podcast: <>{shot('maker', [140, 24, 350])}{draw(<><path d="M236 14 196 6l-34 50" stroke="#15171a" strokeWidth="5" {...line} /><circle cx="196" cy="7" r="5" fill="#2b2f36" /><g transform="rotate(34 158 64)"><rect x="149" y="52" width="18" height="33" rx="9" fill="#15171a" /><path d="M149 66h18" stroke="#4b4f57" strokeWidth="2" /><path d="M153 58h10M153 62h10" stroke="#3a3e45" strokeWidth="1.200" /></g></>)}</>,
  slides: <>{shot('coffee', [330, 20, 300])}{draw(<g transform="translate(-8 4)">{sheets}</g>)}</>,
  cinematic: <>{shot('lens', [60, 30, 540])}{draw(<><path d="M0 0h236v8H0zM0 104.800h236v8H0z" fill="#000" /><path d="M20 30V20h10M206 20h10v10M216 83v10h-10M30 93H20V83" stroke="#fff" strokeOpacity=".75" strokeWidth="1.500" {...line} /><circle cx="209" cy="28" r="3" fill="#ff5a5f" /></>)}</>,
  studio: <>{draw(<>{wash('studio', '#e8fbff', '#bfe9ff')}<rect x="30" y="12" width="176" height="101" rx="6" fill="#fff" />{bars(37, 20, [22, 17, 22, 13, 19, 22, 15], '#c3c9d3', 8, 3)}<rect x="66" y="18" width="126" height="68" rx="4" fill="#1d2fbf" />{bars(75, 32, [42, 32], '#ffffff', 10, 6)}{bars(75, 56, [38, 28], '#9fb0ff', 7, 3)}</>)}{shot('presenter', [190, 10, 260], { box: [130, 28, 54, 46], round: 3 })}
    {[0, 1, 2, 3, 4].map((i) => shot((['presenter', 'coffee', 'maker', 'ocean', 'lens'] as const)[i]!, [120, 30, 400], { box: [66 + i * 25.4, 91, 23.4, 13.2], round: 2 }))}{draw([0, 1, 2, 3, 4].map((i) => <circle key={i} cx="199" cy={22 + i * 11} r="1.800" fill="#c3c9d3" />))}</>,
  card: <>{draw(<>{wash('card', '#f3e9dc', '#dcc9b2')}{([[-13, 74, '#fbf7f0'], [13, 162, '#14142d']] as const).map(([r, x, c]) => <rect key={x} x={x - 24} y="22" width="48" height="84" rx="5" fill={c} transform={`rotate(${r} ${x} 64)`} />)}</>)}
    {shot('maker', [240, 24, 160], { box: [56, 33, 36, 40], round: 3, turn: -13 })}{shot('presenter', [250, 40, 130], { box: [144, 33, 36, 40], round: 3, turn: 13 })}
    {draw(<><rect x="88" y="8" width="60" height="100" rx="8" fill="#15171a" /></>)}{shot('presenter', [205, 10, 230], { box: [90.5, 10.5, 55, 62], round: 6 })}{draw(<>{bars(97, 78, [30, 22], '#ffffff', 7, 3.5)}<rect x="97" y="94" width="42" height="8" rx="4" fill="#fff" />{bars(107, 97, [22], '#4e5666', 1, 2)}</>)}</>,
  photo: <>{draw(<>{wash('photo', '#f3a6ff', '#8fdcff')}<rect x="62" y="12" width="72" height="88" rx="5" fill="#fff" transform="rotate(-7 98 56)" /></>)}{shot('presenter', [200, 10, 240], { box: [68, 19, 60, 62], round: 2, turn: -7 })}{draw(<path d="M150 44c6 6 6 18 0 24M160 36c10 11 10 29 0 40M170 28c14 15 14 41 0 56" stroke="#fff" strokeWidth="4" {...line} />)}</>,
  remix: <>{shot('presenter', [130, 10, 190], { box: [0, 0, 118, H], filter: 'grayscale(1) contrast(1.7) brightness(1.45)' })}{shot('presenter', [320, 10, 190], { box: [118, 0, 118, H], filter: 'saturate(1.5) hue-rotate(-12deg)' })}{draw(<path d="M118 0v113" stroke="#fff" strokeWidth="1.500" />)}</>,
  upscale: <>{shot('maker', [170, 20, 150], { box: [0, 0, 118, H], filter: 'blur(3px)' })}{shot('maker', [320, 20, 150], { box: [118, 0, 118, H] })}{draw(<><path d="M118 0v113" stroke="#fff" strokeWidth="1.500" /><circle cx="118" cy="90" r="8" fill="#fff" /><path d="m115.500 87-3 3 3 3m5-6 3 3-3 3" stroke="#232833" strokeWidth="1.500" {...line} /></>)}</>,
  interactive: <>{shot('maker', [30, 20, 420])}{draw(<><linearGradient id="ap-ask"><stop stopColor="#0f1712" stopOpacity=".8" /><stop offset=".62" stopColor="#0f1712" stopOpacity="0" /></linearGradient><rect width="236" height="113" fill="url(#ap-ask)" />{words(14, 38, 11, 'What would you', '#fff')}{words(14, 52, 11, 'like to see next?', '#fff')}<rect x="14" y="63" width="50" height="14" rx="7" fill="#fff" />{words(22, 72.5, 7, 'The basics', '#232833')}<rect x="68" y="63" width="46" height="14" rx="7" fill="#fff" fillOpacity=".25" stroke="#fff" strokeOpacity=".5" strokeWidth=".700" />{words(77, 72.5, 7, 'A demo', '#fff')}</>)}</>,
  template: <>{draw(<>{wash('template', '#cfe0ff', '#f6cffc')}<rect x="42" y="14" width="74" height="42" rx="5" fill="#14142d" />{bars(51, 26, [44, 28], '#8be4ff')}<rect x="42" y="62" width="34" height="38" rx="5" fill="#00c4ff" />{bars(49, 74, [20, 14], '#ffffff', 8, 4)}</>)}{shot('coffee', [90, 40, 250], { box: [82, 62, 34, 38], round: 5 })}{shot('presenter', [200, 10, 240], { box: [122, 14, 72, 86], round: 5 })}</>,
  clipping: <>{shot('ocean', [60, 60, 520], { filter: 'blur(4px) brightness(.45)' })}{[0, 1, 2, 3, 4, 5, 6].map((i) => shot('ocean', [[30, 90, 150], [150, 90, 150], [300, 90, 260], [430, 90, 180], [300, 60, 260], [10, 200, 200], [440, 20, 200]][i] as [number, number, number], { box: [-2 + i * 35, 43, 32, 28], round: 3 }))}
    {draw(<><path d="M0 39h236M0 75h236" stroke="#5b6cf9" strokeWidth="1" />{[66, 136].map((x, i) => <rect key={x} x={x} y="41" width="36" height="32" rx="4.500" fill="none" stroke={i ? '#c08bff' : '#5ee0ff'} strokeWidth="2" />)}<path d="M84 37V20m70 17V20M84 77v14m70-14v14" stroke="#8be4ff" strokeWidth="1.200" strokeDasharray="3 4" {...line} />{words(76, 101, 6, '00:12', '#c5cbe8', 500)}{words(146, 101, 6, '00:31', '#c5cbe8', 500)}</>)}</>,
  translate: <>{shot('presenter', [70, 14, 500])}{draw(greetings('signs', [[14, 44, 25, '你好'], [22, 72, 18, 'Hola'], [162, 42, 17, 'Bonjour'], [168, 70, 19, 'Hallo']], W, H, [[40, 52, 62, 58], [200, 52, 62, 58]]))}</>,
  batch: <>{draw(<>{wash('batch', '#eef2f7', '#c6d3e2')}<rect x="12" y="12" width="92" height="101" rx="4" fill="#fff" />{[0, 1, 2, 3, 4, 5, 6, 7].map((r) => <g key={r}>{bars(19, 21 + r * 11.500, [18], r ? '#c3c9d3' : '#4e5666', 1, 3.5)}{bars(44, 21 + r * 11.500, [52 - (r % 3) * 9], r ? '#dfe3e9' : '#8b94a3', 1, 3.5)}</g>)}{[30, 36, 80, 86].map((y, i) => <path key={y} d={`M104 ${36 + i * 13}C124 ${36 + i * 13} 116 ${y} 134 ${y}`} stroke="#00c4ff" strokeWidth="1.400" {...line} />)}</>)}
    {([['presenter', [200, 10, 240], 134, 10], ['maker', [200, 10, 240], 183, 10], ['maker', [340, 60, 260], 134, 58], ['presenter', [230, 30, 180], 183, 58]] as const).map(([of, part, x, y]) => shot(of, [...part], { box: [x, y, 46, 45], round: 4 }))}</>,
  script: draw(<>{wash('script', '#dfe7ff', '#a9b6ff')}<path d="M66 14h44l20 20v62a7 7 0 0 1-7 7H66a7 7 0 0 1-7-7V21a7 7 0 0 1 7-7z" fill="#fff" /><path d="M110 14v20h20z" fill="#cfd6f7" />{bars(69, 46, [48, 38, 44, 28], '#9aa3c9', 12)}<path d="M140 58h22m-8-8 8 8-8 8" stroke="#5b6cf9" strokeWidth="5" {...line} />{[20, 48, 76].map((y, i) => <rect key={y} x="172" y={y} width="34" height="22" rx="4" fill={['#00c4ff', '#fff', '#f3a6ff'][i]} />)}</>),
};
const frame = (layers: ReactNode) => <span className="ap-art" aria-hidden="true"><span>{layers}</span></span>;
/** 236 by 112.8, the ratio every small card keeps. */
export function Art({ kind }: { kind: ArtKind }) { return frame(ART[kind]); }

const big = shotsOn(320, 201.8);
/** The three cards at the top have a taller picture. The words of the card lie on the left. */
const FEATURED: Partial<Record<ArtKind, ReactNode>> = {
  translate: <>{big('presenter', [0, 12, 545])}{draw(greetings('signs-big', [[240, 74, 33, '你好'], [232, 106, 21, 'Bonjour'], [246, 139, 24, 'Hola']], 320, 201.8, [[274, 100, 92, 104]]), 320, 201.8)}</>,
  slides: <>{big('coffee', [290, 60, 350])}{draw(<g transform="translate(54 44) scale(1.200)">{sheets}</g>, 320, 201.8)}</>,
  creative: big('ocean', [110, 20, 520]),
};
export function FeaturedArt({ kind }: { kind: ArtKind }) { return frame(FEATURED[kind] ?? ART[kind]); }

const wall = shotsOn(331, 163);
/** The banner: a wall of different scenes, cut off at the bottom like a list that goes on. */
export function BannerArt() {
  const tile = (of: Parameters<typeof wall>[0], part: [number, number, number], box: [number, number, number, number]) => wall(of, part, { box, round: 6 });
  return <div className="ap-banner-art">{frame(<>{draw(<><linearGradient id="ap-wall" x2="1" y2="1"><stop stopColor="#ffb36b" /><stop offset="1" stopColor="#f0561d" /></linearGradient><rect x="166" y="135" width="73" height="40" rx="6" fill="url(#ap-wall)" /><circle cx="202" cy="163" r="13" fill="#3d1f12" /></>, 331, 163)}
    {tile('ocean', [280, 50, 300], [13, 15, 74, 45])}{tile('coffee', [105, 46, 210], [13, 63, 74, 108])}{tile('maker', [225, 10, 205], [90, 15, 73, 117])}{tile('lens', [100, 60, 460], [90, 135, 73, 36])}{tile('presenter', [215, 6, 215], [166, 15, 73, 117])}
    {tile('ocean', [40, 90, 240], [242, 15, 76, 49])}{tile('lens', [120, 60, 420], [242, 67, 76, 49])}{tile('maker', [400, 90, 240], [242, 119, 76, 52])}</>)}</div>;
}
