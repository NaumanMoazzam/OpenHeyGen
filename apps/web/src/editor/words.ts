/** Script text as words with times, so an element can start and stop on a word. Pure, no React. */
import type { LayerCue, Scene } from '@openheygen/contracts';
import { scriptTrack } from '@openheygen/studio-core';

/** start and end are fractions of the scene, like an element's from and to. */
export interface TimedWord { text: string; /** Spaces and line breaks before it. */ gap: string; /** Where it starts in the script. */ at: number; start: number; end: number }
export type WordRange = [first: number, last: number];

/** Keep the script handles on the same clock and text as the layer picker and export. */
export function timedWords(scene: Scene): TimedWord[] {
  const { duration, words } = scriptTrack(scene);
  let from = 0;
  return words.map((w) => {
    const at = scene.script.indexOf(w.text, from);
    const gap = scene.script.slice(from, at);
    from = at + w.text.length;
    return { text: w.text, gap, at, start: w.start / duration, end: w.end / duration };
  });
}

const SAME = 1e-6;
/** The words on screen first and last while an element shows. */
export function wordRange(words: readonly TimedWord[], { from, to }: { from: number; to: number }): WordRange {
  const first = Math.max(0, words.findLastIndex((w) => w.start <= from + SAME)); const end = to >= 1 ? -1 : words.findIndex((w) => w.end >= to - SAME);
  return [first, Math.max(first, end < 0 ? words.length - 1 : end)];
}
/** Snapping a handle to the outermost word includes the silence at that edge. */
export function rangeCue(count: number, [first, last]: WordRange): LayerCue {
  return { start: first === 0 ? null : first, end: last === count - 1 ? null : last };
}

export const PAUSE = '…';
const JOINED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;
/** Puts a pause after the word the cursor is in. No source takes a real pause mark, but voices usually stop at an ellipsis. */
export function insertPause(script: string, cursor: number): { script: string; cursor: number } {
  let at = Math.min(script.length, Math.max(0, cursor));
  while (at < script.length && /\S/u.test(script[at]!) && at > 0 && /\S/u.test(script[at - 1]!) && !JOINED.test(script[at - 1]!)) at++;
  const before = script.slice(0, at).trimEnd(); const after = script.slice(before.length);
  if (!before || before.endsWith(PAUSE)) return { script, cursor: at };
  const space = /^\s/u.test(after) || JOINED.test(before.at(-1)!) ? '' : ' ';
  return { script: `${before}${PAUSE}${space}${after}`, cursor: before.length + PAUSE.length + (space || /^\s/u.test(after) ? 1 : 0) };
}
