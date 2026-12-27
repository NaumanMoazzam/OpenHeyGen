import { chunkSentences, parseScript } from './script-text.ts';

export interface Panel { id: string; text: string }
export type Split = 'auto' | 'paragraph' | 'sentence';
export const panel = (text = ''): Panel => ({ id: crypto.randomUUID(), text });

/** Respect explicit scene boundaries. Long paragraphs can also be divided at sentence breaks. */
export function storyboard(text: string, split: Split): string[] {
  const paragraphs = parseScript(text);
  if (split === 'paragraph') return paragraphs;
  if (split === 'sentence') {
    const sentences = new Intl.Segmenter(undefined, { granularity: 'sentence' });
    return paragraphs.flatMap((p) => Array.from(sentences.segment(p), (s) => s.segment.trim()).filter(Boolean));
  }
  return paragraphs.flatMap((p) => {
    const grouped = chunkSentences(p, 35);
    // Preserve unusual input such as a line made entirely of punctuation.
    return grouped.join('').replace(/\s/g, '') === p.replace(/\s/g, '') ? grouped : [p];
  });
}

export function movePanel(items: Panel[], index: number, delta: 1 | -1): Panel[] {
  const dest = index + delta;
  if (!items[index] || !items[dest]) return items;
  const copy = items.slice();
  copy.splice(dest, 0, ...copy.splice(index, 1));
  return copy;
}

/** Return the original list if either half would be empty. */
export function splitPanel(items: Panel[], index: number, at: number): Panel[] {
  const item = items[index];
  if (!item) return items;
  const before = item.text.slice(0, at).trimEnd();
  const after = item.text.slice(at).trimStart();
  if (!before.trim() || !after.trim()) return items;
  return items.toSpliced(index, 1, { ...item, text: before }, panel(after));
}
