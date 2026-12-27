import type { CSSProperties } from 'react';
/** The project's own pictures in public/showcase, all 1280 by 720. */
const FILES = { presenter: 'avatar-presenter', maker: 'hero-studio', coffee: 'hero-commercial', ocean: 'hero-ocean', lens: 'model-cinema' } as const;
export type PhotoName = keyof typeof FILES;
export function Photo({ of, style }: { of: PhotoName; style?: CSSProperties }) {
  return <img src={`./showcase/${FILES[of]}.jpg`} width={1280} height={720} loading="lazy" decoding="async" alt="" style={style} />;
}
type Box = [x: number, y: number, w: number, h: number];
export interface ShotOptions { box?: Box; round?: number; turn?: number; filter?: string }
/** Places a part of a picture on a drawing of w by h units. The part is given as left, top and width on a picture 640 wide, its height follows from the box. */
export const shotsOn = (w: number, h: number) => function shot(of: PhotoName, [left, top, width]: [number, number, number], { box = [0, 0, w, h], round = 0, turn = 0, filter }: ShotOptions = {}) {
  const [x, y, bw, bh] = box; const height = (width * bh) / bw; const part = (n: number, whole: number) => `${(100 * n) / whole}%`;
  return <span key={`${of}${x}-${y}`} className="ap-shot" style={{ left: part(x, w), top: part(y, h), width: part(bw, w), height: part(bh, h), borderRadius: round ? `${part(round, bw)} / ${part(round, bh)}` : undefined, rotate: turn ? `${turn}deg` : undefined }}>
    <Photo of={of} style={{ width: part(640, width), height: part(360, height), left: part(-left, width), top: part(-top, height), filter }} /></span>;
};
