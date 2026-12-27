import type { Scene } from '@openheygen/contracts';
import { createScene, layerTiming } from '@openheygen/studio-core';
import { describe, expect, it } from 'vitest';
import { insertPause, rangeCue, timedWords, wordRange } from './words.ts';

const scene = (script: string, words: Array<[string, number, number]> = []): Scene => ({ ...createScene(), script, take: words.length
  ? { inputHash: '', segments: [], durationSec: 10, createdAt: 1, talkingPhotoProviderId: null, words: words.map(([text, start, end]) => ({ text, start, end })) } : null });

describe('words of a scene', () => {
  it('uses the times from the take, and keeps the spaces', () => {
    expect(timedWords(scene('Hi  big\nworld', [['Hi', 1, 2], ['big', 3, 4], ['world', 5, 9]]))).toEqual([
      { text: 'Hi', gap: '', at: 0, start: 0.1, end: 0.2 }, { text: 'big', gap: '  ', at: 4, start: 0.3, end: 0.4 }, { text: 'world', gap: '\n', at: 8, start: 0.5, end: 0.9 }]);
  });
  it('estimates when the take says other words, and for text without spaces', () => {
    const words = timedWords(scene('One two three four.', [['Uno', 0, 1]])); expect(words.map((w) => w.text)).toEqual(['One', 'two', 'three', 'four.']); expect(words.at(-1)!.end).toBeCloseTo(1);
    const script = '今天天气很好，我们去公园。'; expect(timedWords(scene(script)).map((w) => w.gap + w.text).join('')).toBe(script);
    expect(timedWords(scene('  '))).toEqual([]);
  });
  it('turns words into times and back', () => {
    const sample = scene('One two three four five.');
    const words = timedWords(sample);
    const times = (range: [number, number]) => layerTiming(sample, { from: 0, to: 1, cue: rangeCue(words.length, range) });
    for (const range of [[0, 4], [1, 3], [2, 2], [0, 0], [4, 4]] as Array<[number, number]>) expect(wordRange(words, times(range))).toEqual(range);
    expect(times([0, 4])).toMatchObject({ from: 0, to: 1 });
    const { from, to } = times([2, 2]); expect(to).toBeGreaterThan(from);
  });
});
describe('pauses', () => {
  it('go after the word at the cursor, once', () => {
    expect(insertPause('Hello world', 5)).toEqual({ script: 'Hello… world', cursor: 7 }); expect(insertPause('Hello world', 2).script).toBe('Hello… world'); expect(insertPause('Hello world', 6).script).toBe('Hello… world');
    expect(insertPause('Hello', 5)).toEqual({ script: 'Hello… ', cursor: 7 }); expect(insertPause('Hello… world', 6).script).toBe('Hello… world'); expect(insertPause('Hello', 0).script).toBe('Hello'); expect(insertPause('今天很好', 2).script).toBe('今天…很好');
  });
});
