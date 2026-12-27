/** Script text as words with times, so an element can start and stop on a word. Pure, no React. */
import type { Scene } from '@openheygen/contracts';
import { sceneDuration, sceneWords } from '@openheygen/studio-core';

/** start and end are fractions of the scene, like an element's from and to. */
export interface TimedWord { text: string; /** Spaces and line breaks before it. */ gap: string; /** Where it starts in the script. */ at: number; start: number; end: number }
export type WordRange = [first: number, last: number];

function locate(scene: Scene): TimedWord[] | null {
  const { script } = scene; const seconds = sceneDuration(scene); const out: TimedWord[] = []; let from = 0;
  for (const w of sceneWords(scene)) {
    const at = script.indexOf(w.text, from); const gap = script.slice(from, at);
    if (at < 0 || gap.trim()) return null;
    out.push({ text: w.text, gap, at, start: w.start / seconds, end: Math.min(1, w.end / seconds) }); from = at + w.text.length;
  }
  return script.slice(from).trim() ? null : out;
}
/** Real times from the take when its words match the script. Otherwise times come from how long each word takes to say. */
export function timedWords(scene: Scene): TimedWord[] { return locate(scene) ?? locate({ ...scene, take: null }) ?? []; }

const SAME = 1e-6;
/** The words on screen first and last while an element shows. */
export function wordRange(words: readonly TimedWord[], { from, to }: { from: number; to: number }): WordRange {
  const first = Math.max(0, words.findLastIndex((w) => w.start <= from + SAME)); const end = to >= 1 ? -1 : words.findIndex((w) => w.end >= to - SAME);
  return [first, Math.max(first, end < 0 ? words.length - 1 : end)];
}
/** The first word means the start of the scene and the last word its end, so nothing blinks out early. */
export function rangeTimes(words: readonly TimedWord[], [first, last]: WordRange): { from: number; to: number } {
  const from = first <= 0 ? 0 : Math.min(0.999, words[first]!.start);
  return { from, to: last >= words.length - 1 ? 1 : Math.max(from + 0.001, words[last]!.end) };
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
