/** The script as words, with a marker where the selected layer appears and one where it disappears. */
import type { Scene, SceneElement } from '@openheygen/contracts';
import { layerTiming, setLayerCue } from '@openheygen/studio-core';
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { useEditor } from './context.tsx';
import { clamp } from './geometry.ts';
import { rangeCue, timedWords, wordRange, type TimedWord, type WordRange } from './words.ts';

type Side = 'from' | 'to';
interface Spot { left: number; top: number; '--tip': string }
const HANDLE = 24;
const ARROW = 13;

/** Separate the hit areas on short words without covering the scene menu. */
function handleSpots(first: HTMLElement, last: HTMLElement, width: number, rtl: boolean) {
  const a = { x: first.offsetLeft + (rtl ? first.offsetWidth : 0), top: first.offsetTop };
  const b = { x: last.offsetLeft + (rtl ? 0 : last.offsetWidth), top: last.offsetTop };
  const [left, right] = rtl ? [b, a] : [a, b];
  const fit = (x: number) => clamp(x - HANDLE / 2, 0, width - HANDLE);
  let startX = fit(left.x);
  let endX = fit(right.x);
  if (left.top === right.top && endX - startX < HANDLE) {
    startX = clamp((startX + endX) / 2 - HANDLE / 2, 0, width - HANDLE * 2);
    endX = startX + HANDLE;
  }
  const start = { top: left.top, left: startX, '--tip': clamp(left.x - startX - 3, 0, HANDLE - ARROW) + 'px' };
  const end = { top: right.top, left: endX, '--tip': clamp(right.x - endX + 3 - ARROW, 0, HANDLE - ARROW) + 'px' };
  return { rtl, from: rtl ? end : start, to: rtl ? start : end };
}

/** onEdit gets a place in the script, for going back to typing there. */
export function TimedScript({ scene, element, words, label, onEdit }: { scene: Scene; element: SceneElement; words: TimedWord[]; label: string; onEdit: (at: number) => void }) {
  const { state, timeline, sceneIndex, live: project } = useEditor();
  const preview = project.scenes[sceneIndex]!;
  const timing = layerTiming(preview, element);
  const [first, last] = wordRange(words, timing);
  const box = useRef<HTMLDivElement>(null); const picked = useRef<Side | null>(null);
  const [spots, setSpots] = useState<{ from: Spot; to: Spot; rtl: boolean } | null>(null);
  const length = (timeline.sceneStarts[sceneIndex + 1] ?? timeline.duration) - (timeline.sceneStarts[sceneIndex] ?? 0);

  // Markers sit on top of the words instead of inside them, so one that is being dragged is never replaced.
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const place = () => {
      const [a, b] = [first, last].map((i) => el.querySelector<HTMLElement>(`[data-word="${i}"]`)); if (!a || !b) return;
      setSpots(handleSpots(a, b, el.clientWidth, getComputedStyle(el).direction === 'rtl'));
    };
    place(); const watch = new ResizeObserver(place); watch.observe(el); return () => watch.disconnect();
  }, [words, first, last]);

  const put = (side: Side, index: number, key?: string) => {
    const next: WordRange = side === 'from' ? [clamp(index, 0, last), last] : [first, clamp(index, first, words.length - 1)];
    if (next[0] === first && next[1] === last) return;
    // Moving one handle preserves a deliberate word choice at the other edge.
    const edges = rangeCue(words.length, next);
    if (element.cue) {
      if (side === 'from') edges.end = element.cue.end;
      else edges.start = element.cue.start;
    }
    const { from, to, cue } = setLayerCue(preview, element, edges);
    state.updateElement(scene.id, element.id, { from, to, cue }, key ? { key, hold: true } : { key: `time:${element.id}` });
  };
  const live = useRef(put); live.current = put;
  const drag = (e: PointerEvent<HTMLElement>, side: Side) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const handle = document.getElementById(`ed-time-${side}`); if (!handle) return;
    handle.focus({ preventScroll: true }); handle.setPointerCapture(e.pointerId); const key = `time-drag:${crypto.randomUUID()}`;
    const onMove = (m: globalThis.PointerEvent) => {
      const word = document.elementsFromPoint(m.clientX, m.clientY).find((x): x is HTMLElement => x instanceof HTMLElement && x.dataset.word !== undefined && Boolean(box.current?.contains(x)));
      if (word) live.current(side, Number(word.dataset.word), key);
    };
    const stop = () => { handle.removeEventListener('pointermove', onMove); handle.removeEventListener('pointerup', stop); handle.removeEventListener('pointercancel', stop); };
    handle.addEventListener('pointermove', onMove); handle.addEventListener('pointerup', stop); handle.addEventListener('pointercancel', stop);
  };
  const keys = (e: KeyboardEvent<HTMLElement>, side: Side) => {
    const at = side === 'from' ? first : last; const on = spots?.rtl ? -1 : 1;
    const to = ({ ArrowRight: at + on, ArrowLeft: at - on, ArrowUp: at - 1, ArrowDown: at + 1, PageUp: at - 10, PageDown: at + 10, Home: 0, End: words.length - 1 } as Record<string, number>)[e.key];
    if (to !== undefined) { e.preventDefault(); put(side, to); }
    else if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); onEdit(words[at]!.at); }
  };
  const click = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement; if (target.closest('.ed-time')) return;
    const word = target.closest<HTMLElement>('[data-word]'); const index = Number(word?.dataset.word);
    if (word && picked.current) put(picked.current, index); else if (index !== first && index !== last) onEdit(word ? words[index]!.at : scene.script.length);
  };
  const handle = (side: Side) => {
    const index = side === 'from' ? first : last; const seconds = (side === 'from' ? timing.from : timing.to) * length;
    return <span key={side} id={`ed-time-${side}`} role="slider" tabIndex={0} className={`ed-time ${side} ${spots?.rtl ? 'rtl' : ''}`} style={spots?.[side]} aria-label={`${element.name} ${side === 'from' ? 'appears' : 'disappears'}`} aria-orientation="horizontal"
      aria-valuemin={1} aria-valuemax={words.length} aria-valuenow={index + 1} aria-valuetext={side === 'from' ? `When "${words[index]!.text}" starts, ${seconds.toFixed(1)} seconds` : index === words.length - 1 && timing.to >= 1 ? 'End of the scene' : `After "${words[index]!.text}", ${seconds.toFixed(1)} seconds`}
      title={`${side === 'from' ? 'Appears here' : 'Disappears after this word'}. Drag it, or press it and then a word.`} onPointerDown={(e) => drag(e, side)} onFocus={() => { picked.current = side; }} onBlur={() => { picked.current = null; }} onKeyDown={(e) => keys(e, side)} />;
  };
  const word = (w: TimedWord, i: number) => <span key={i}>{w.gap}<span data-word={i} className={i === first || i === last ? 'ed-word' : undefined}
    onPointerDown={i !== first && i !== last ? undefined : (e) => drag(e, first !== last ? (i === first ? 'from' : 'to') : e.nativeEvent.offsetX < e.currentTarget.offsetWidth / 2 ? 'from' : 'to')}>{w.text}</span></span>;
  return <div ref={box} className="ed-text ed-timed" dir="auto" role="group" aria-label={`${label}. Set when ${element.name} shows`} onMouseDown={(e) => { if (picked.current) e.preventDefault(); }} onClick={click}>
    {words.slice(0, first).map(word)}<span className="ed-range">{words.slice(first, last + 1).map((w, i) => word(w, first + i))}</span>{words.slice(last + 1).map((w, i) => word(w, last + 1 + i))}{handle('from')}{handle('to')}
  </div>;
}
export const useTimedWords = (scene: Scene): TimedWord[] => useMemo(() => timedWords(scene), [scene]);
