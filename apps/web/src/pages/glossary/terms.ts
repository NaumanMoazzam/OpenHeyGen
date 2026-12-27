/** Words with a fixed way to say, translate or keep them. Saved in this browser, moved around as a file. */
import { items, key, line, localValue, when } from '../common/local.ts';

/** How to say or translate a term. An empty language means every language. */
export interface Entry { id: string; language: string; text: string }
export interface Term { id: string; text: string; /** Stays as it is in every language. */ keep: boolean; say: Entry[]; translate: Entry[]; createdAt: number }
export type Rule = 'say' | 'translate' | 'keep';
export const TERM_LIMIT = { count: 2000, entries: 50, text: 120, entry: 300, language: 60 } as const;

function readEntries(raw: unknown): Entry[] {
  const seen = new Set<string>(); const out: Entry[] = [];
  for (const e of items(raw)) {
    const id = key(e.id); const text = line(e.text, TERM_LIMIT.entry);
    if (!id || !text || seen.has(id) || out.length >= TERM_LIMIT.entries) continue;
    seen.add(id); out.push({ id, language: line(e.language, TERM_LIMIT.language), text });
  }
  return out;
}
const same = (text: string) => text.toLocaleLowerCase();
export function readTerms(raw: unknown): Term[] {
  const ids = new Set<string>(); const names = new Set<string>(); const out: Term[] = [];
  for (const t of items(raw)) {
    const id = key(t.id); const text = line(t.text, TERM_LIMIT.text);
    if (!id || !text || ids.has(id) || names.has(same(text)) || out.length >= TERM_LIMIT.count) continue;
    ids.add(id); names.add(same(text));
    out.push({ id, text, keep: t.keep === true, say: readEntries(t.say), translate: readEntries(t.translate), createdAt: when(t.createdAt) });
  }
  return out;
}
export const termStore = localValue('ov.glossary', readTerms);

export function newTerm(terms: Term[], name: string, keep: boolean): Term {
  const text = line(name, TERM_LIMIT.text);
  if (!text) throw new Error('Write the term first.');
  if (terms.some((t) => same(t.text) === same(text))) throw new Error(`"${text}" is already in the glossary.`);
  if (terms.length >= TERM_LIMIT.count) throw new Error(`There is room for ${TERM_LIMIT.count} terms. Delete some you no longer need.`);
  return { id: crypto.randomUUID(), text, keep, say: [], translate: [], createdAt: Date.now() };
}
export const ruleOf = (t: Term, rule: Rule): boolean => (rule === 'keep' ? t.keep : t[rule].length > 0);
export const languagesOf = (terms: Term[]): string[] => [...new Set(terms.flatMap((t) => [...t.say, ...t.translate].map((e) => e.language)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
export interface TermFilter { query: string; rule: Rule | ''; language: string }
export function filterTerms(terms: Term[], { query, rule, language }: TermFilter): Term[] {
  const q = same(query.trim());
  return terms.filter((t) => (!q || [t.text, ...t.say.map((e) => e.text), ...t.translate.map((e) => e.text)].some((x) => same(x).includes(q)))
    && (!rule || ruleOf(t, rule)) && (!language || [...t.say, ...t.translate].some((e) => e.language === language)));
}
/** Terms under their first letter. Anything that is not a letter goes under #. */
export function byLetter(terms: Term[]): Array<{ letter: string; terms: Term[] }> {
  const groups = new Map<string, Term[]>();
  for (const t of [...terms].sort((a, b) => a.text.localeCompare(b.text, undefined, { numeric: true }))) {
    const first = [...t.text.normalize('NFD')][0] ?? ''; const letter = /\p{L}/u.test(first) ? first.toLocaleUpperCase() : '#';
    groups.set(letter, [...groups.get(letter) ?? [], t]);
  }
  return [...groups].map(([letter, list]) => ({ letter, terms: list }));
}

const FORMAT = 'talking-video-glossary'; const VERSION = 1;
export const MAX_GLOSSARY_BYTES = 5 * 1024 * 1024;
export const exportTerms = (terms: Term[]): Blob => new Blob([JSON.stringify({ format: FORMAT, version: VERSION, terms: terms.map(({ text, keep, say, translate }) => ({ text, keep, say: say.map(({ language, text: s }) => ({ language, text: s })), translate: translate.map(({ language, text: s }) => ({ language, text: s })) })) }, null, 2)], { type: 'application/json' });
/** Everything gets a new id, so a file can add terms but never replace one that is here. */
export function parseTerms(text: string): Term[] {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { raw = null; }
  const root = items([raw])[0];
  if (root?.format !== FORMAT) throw new Error('This is not a glossary file. Choose a .json file exported from the glossary.');
  if (typeof root.version === 'number' && root.version > VERSION) throw new Error('This file was made by a newer version of the app. Reload the page to update, then try again.');
  if (root.version !== VERSION || !Array.isArray(root.terms)) throw new Error('This glossary file is damaged. Export it again.');
  if (root.terms.length > TERM_LIMIT.count) throw new Error(`This file has more than ${TERM_LIMIT.count} terms, which is the limit.`);
  const fresh = (v: unknown) => items(v).slice(0, TERM_LIMIT.entries).map((e) => ({ language: e.language, text: e.text, id: crypto.randomUUID() }));
  const terms = readTerms(items(root.terms).map((t) => ({ text: t.text, keep: t.keep, say: fresh(t.say), translate: fresh(t.translate), id: crypto.randomUUID(), createdAt: Date.now() })));
  if (!terms.length) throw new Error('There are no terms in this file.');
  return terms;
}
/** A term that is already here stays as it is. */
export function mergeTerms(terms: Term[], incoming: Term[]): { terms: Term[]; added: number; skipped: number } {
  const known = new Set(terms.map((t) => same(t.text)));
  const add = incoming.filter((t) => !known.has(same(t.text)));
  if (terms.length + add.length > TERM_LIMIT.count) throw new Error(`There is room for ${TERM_LIMIT.count} terms, and this file would go over it.`);
  return { terms: [...terms, ...add], added: add.length, skipped: incoming.length - add.length };
}
