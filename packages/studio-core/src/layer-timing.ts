/** Script cues resolve against the same scene clock used by captions, preview and export. */
import type { LayerCue, Scene, SceneElement, SceneTake, Word, WordAnchor } from '@openheygen/contracts';
import { estimateWords, sceneDuration, sceneWords } from './captions.ts';
import { tokenize, type Token } from './text.ts';

export interface ScriptTrack {
  words: readonly Word[];
  source: NonNullable<SceneTake['wordTiming']> | 'saved';
  duration: number;
}

const wordKey = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\p{P}/gu, '') || text;
const tracks = new WeakMap<Scene, ScriptTrack>();

/** Scenes are immutable editor snapshots. Resolve once, even when painting many layers per frame. */
export function scriptTrack(scene: Scene): ScriptTrack {
  const cached = tracks.get(scene);
  if (cached) return cached;
  const duration = sceneDuration(scene);
  let words = sceneWords(scene);
  let source: ScriptTrack['source'] = 'estimated';
  if (words === scene.take?.words) {
    // A service may omit punctuation, split words, expand numbers, or return part of the script.
    // Only use its indexes when every word lines up. The picker always shows the user's own text.
    const tokens = tokenize(scene.script);
    const matches = tokens.length === words.length && words.every((w, i) =>
      wordKey(w.text) === wordKey(tokens[i]!.text) && w.start >= (words[i - 1]?.start ?? 0)
      && w.start < w.end && w.end <= duration + 0.001);
    if (matches) {
      source = scene.take.wordTiming ?? 'saved';
      words = words.map((w, i) => ({ ...w, text: tokens[i]!.text, end: Math.min(duration, w.end) }));
    } else words = estimateWords(scene.script, duration);
  }
  const track = { duration, words, source };
  tracks.set(scene, track);
  return track;
}

type Timing = Pick<SceneElement, 'from' | 'to'>;
export function layerTiming(scene: Scene, layer: Pick<SceneElement, 'cue' | 'from' | 'to'>): Timing & { needsReview: boolean } {
  const { cue, from, to } = layer;
  if (!cue) return { from, to, needsReview: false };
  const { words, duration } = scriptTrack(scene);
  const start = cue.start === null ? 0 : typeof cue.start === 'number' ? words[cue.start]?.start : undefined;
  const end = cue.end === null ? duration : typeof cue.end === 'number' ? words[cue.end]?.end : undefined;
  if (start === undefined || end === undefined || start >= end || duration <= 0) return { from, to, needsReview: true };
  return { from: start / duration, to: end / duration, needsReview: false };
}

/** Match a manual interval to the words it covers. A full-scene edge stays at the scene boundary. */
export function cueForTiming(scene: Scene, { from, to }: Timing): LayerCue {
  const { words, duration } = scriptTrack(scene);
  const first = words.findIndex((w) => w.end > from * duration);
  const last = words.findLastIndex((w) => w.start < to * duration);
  const start = from === 0 || !words.length ? null : first < 0 ? words.length - 1 : first;
  return { start, end: to === 1 || !words.length ? null : Math.max(start ?? 0, last) };
}

/** Keep a usable fraction snapshot for old readers, switching back to manual, and deleted words. */
export function setLayerCue(scene: Scene, layer: SceneElement, cue?: LayerCue): SceneElement {
  const { from, to } = layerTiming(scene, cue ? { ...layer, cue } : layer);
  return { ...layer, cue, from, to };
}

/**
 * Copying a layer onto different speech keeps its last manual range. Word positions
 * from the source script have no meaning in the destination, even if they fit.
 */
export function layerForScript(layer: SceneElement, original: string, target: string): SceneElement {
  const { cue } = layer;
  if (!cue || original === target) return layer;
  return { ...layer, cue: {
    start: cue.start === null ? null : 'missing',
    end: cue.end === null ? null : 'missing',
  } };
}

/** A layer that lasts to the scene boundary remains visible on the last frame. */
export function isVisible(layer: SceneElement, fraction: number, timing: Timing = layer): boolean {
  return !layer.hidden && fraction >= timing.from && (fraction < timing.to || timing.to >= 1);
}

export function visibleLayers(scene: Scene, timeSec: number): SceneElement[] {
  const fraction = Math.min(1, Math.max(0, timeSec / (sceneDuration(scene) || 1)));
  return scene.elements.filter((layer) => isVisible(layer, fraction, layer.cue ? layerTiming(scene, layer) : layer));
}

/** Look up the token containing a UTF-16 offset. Whitespace has no index. */
function wordAt(words: readonly Token[], pos: number): WordAnchor {
  let lo = 0; let hi = words.length;
  while (lo < hi) {
    const i = (lo + hi) >>> 1;
    const word = words[i]!;
    if (word.offset > pos) hi = i;
    else if (word.offset + word.text.length <= pos) lo = i + 1;
    else return i;
  }
  return 'missing';
}

function uniqueWords(tokens: readonly Token[]) {
  const indices = new Map<string, number | 'missing'>();
  tokens.forEach((w, i) => {
    const key = wordKey(w.text);
    indices.set(key, indices.has(key) ? 'missing' : i);
  });
  return indices;
}

/**
 * Rebase all cues in one edit. The caret disambiguates repeated text, e.g. deleting the
 * first "go" in "go go". Whole-script replacements have no caret, so keep unchanged ends
 * and only recover unambiguous words in the changed middle. Never guess by nearest index.
 */
export function rebaseCues(before: Scene, after: Scene, caret?: number): Scene {
  if (before.script === after.script || !after.elements.some((layer) => layer.cue)) return after;
  const old = before.script; const next = after.script;
  let left = 0; let right = 0;
  // Preserve text following the caret first, including any identical text on either side.
  if (caret !== undefined && caret >= 0 && caret <= next.length && old.endsWith(next.slice(caret))) right = next.length - caret;
  if (!right && next.endsWith(old) && !next.startsWith(old)) right = old.length;
  const limit = Math.min(old.length, next.length);
  while (left < limit - right && old[left] === next[left]) left++;
  while (right < limit - left && old[old.length - right - 1] === next[next.length - right - 1]) right++;
  const previous = tokenize(old); const current = tokenize(next);
  const delta = next.length - old.length;
  // Most keystrokes move entire tokens. Build the more expensive lookup only for rewritten words.
  let originals: ReturnType<typeof uniqueWords> | undefined;
  let replacements: ReturnType<typeof uniqueWords> | undefined;
  const move = (anchor: WordAnchor): WordAnchor => {
    if (typeof anchor !== 'number') return anchor;
    const word = previous[anchor];
    if (!word) return 'missing';
    const end = word.offset + word.text.length;
    const suffix = old.length - right;
    if (word.offset >= suffix) return wordAt(current, end - 1 + delta);
    if (end <= left) return wordAt(current, word.offset);
    // Follow a partially edited word. A shared period alone does not identify a replacement.
    if (end > suffix && /[^\p{P}]/u.test(old.slice(suffix, end))) return wordAt(current, end - 1 + delta);
    if (word.offset < left && /[^\p{P}]/u.test(old.slice(word.offset, left))) return wordAt(current, word.offset);
    originals ??= uniqueWords(previous);
    replacements ??= uniqueWords(current);
    const key = wordKey(word.text);
    return originals.get(key) === anchor ? replacements.get(key) ?? 'missing' : 'missing';
  };
  const live = after.audioAssetId ? after : { ...after, take: null };
  return { ...after, elements: after.elements.map((layer) => {
    if (!layer.cue) return layer;
    const start = move(layer.cue.start); const end = move(layer.cue.end);
    const reversed = typeof start === 'number' && typeof end === 'number' && start > end;
    return setLayerCue(live, layer, reversed ? { start: 'missing', end: 'missing' } : { start, end });
  }) };
}
