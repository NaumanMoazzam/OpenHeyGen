// @vitest-environment jsdom
/** The frame, home, the avatar page and the app list, with real storage. */
import 'fake-indexeddb/auto';
import { createProject, openStore, type StudioStore } from '@openheygen/studio-core';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { features, sections } from '../features.ts';
import { apps, featured, groups } from '../pages/apps/apps-data.ts';
import { groupByDate } from '../pages/home/groups.ts';
import { AppProvider } from '../services.tsx';
import { loadSettings, saveSettings } from '../settings.ts';
import { setUpBrowser } from '../test/browser.ts';
import { App } from './app.tsx';

let store: StudioStore; let root: Root; let n = 0;
beforeEach(async () => { setUpBrowser(); localStorage.clear(); sessionStorage.clear(); document.body.innerHTML = '<div id="root"></div>'; store = await openStore(`shell-${n++}`); });
afterEach(async () => { await act(async () => root.unmount()); });

async function open(path: string): Promise<void> {
  location.hash = `#/${path}`; root = createRoot(document.getElementById('root')!);
  await act(async () => root.render(<AppProvider store={store}><App /></AppProvider>));
}
async function until<T>(what: string, find: () => T | null | undefined | false | Promise<T | null | undefined | false>): Promise<T> {
  for (let i = 0; i < 400; i++) { const hit = await find(); if (hit) return hit; await act(async () => { await new Promise((r) => { setTimeout(r, 10); }); }); }
  throw new Error(`Never found: ${what}. On screen: ${document.body.textContent?.slice(0, 1000)}`);
}
const nameOf = (e: Element) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim();
const named = (css: string, name: string) => until(`${css} ${name}`, () => [...document.querySelectorAll<HTMLElement>(css)].find((e) => nameOf(e) === name));
const press = async (name: string) => { const b = await named('button', name); expect((b as HTMLButtonElement).disabled).toBe(false); await act(async () => b.click()); };
const addAvatar = async () => {
  const photo = await store.addAsset({ kind: 'image', name: 'p', blob: new Blob(['photo'], { type: 'image/png' }) });
  await store.avatars.put({ id: 'a', name: 'Ada', photoAssetId: photo.id, consent: { basis: 'self', attestedAt: 1 }, createdAt: 1 });
};
const step = () => until('the next step', () => document.querySelector('[aria-current=step] h2')?.textContent);

test('home leads through the steps, using what is really there', async () => {
  await open('home'); expect(await step()).toBe('Create your avatar');
  expect(document.body.textContent).toContain('Add an avatar first');
  await act(addAvatar); await until('step 2', async () => (await step()) === 'Choose a voice');
  expect(document.body.textContent).not.toContain('Add an avatar first');
  await press('Create new video'); await press('Open the studio'); await until('the studio', () => location.hash.startsWith('#/studio/'));
  expect(await store.projects.list()).toHaveLength(1);
});

test('after the first video, home starts from a script and lists recent projects by date', async () => {
  localStorage.setItem('ov.settings', JSON.stringify({ sources: { voice: 'local-runner' } })); sessionStorage.setItem('ov.keys.local-runner', JSON.stringify({ token: 'test' }));
  await addAvatar(); await store.projects.put({ ...createProject('16:9', 'Old one'), updatedAt: Date.now() - 10 * 86_400_000 }); await store.projects.put(createProject('16:9', 'New one'));
  await open('home'); await named('.sh-panel h2', 'Home'); await until('both projects', () => document.querySelectorAll('.sh-recent').length === 2);
  expect([...document.querySelectorAll('.sh-group h3')].map((h) => h.textContent)).toEqual(['Today', 'Previous 30 days']);
  await until('the avatar', () => document.querySelector('.hm-chip')?.textContent?.includes('Ada'));
  const box = document.querySelector<HTMLTextAreaElement>('.hm-box textarea')!; expect((await named('button', 'Start video') as HTMLButtonElement).disabled).toBe(true);
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(box, 'One.\n\nTwo.'); box.dispatchEvent(new Event('input', { bubbles: true })); });
  await press('Start video'); const made = await until('the project', async () => (await store.projects.list()).find((p) => p.title === 'One'));
  expect(made.scenes).toMatchObject([{ script: 'One.', avatarId: 'a' }, { script: 'Two.', avatarId: 'a' }]);
});

test('older projects are grouped by month, with the year when it is not this one', () => {
  const now = new Date(2026, 6, 15, 12).getTime(); const at = (y: number, m: number, d: number) => ({ updatedAt: new Date(y, m, d, 9).getTime() });
  expect(groupByDate([at(2026, 6, 15), at(2026, 6, 14), at(2026, 6, 1), at(2026, 4, 3), at(2025, 4, 3)], now).map((g) => [g.title, g.items.length])).toEqual([['Today', 1], ['Previous 30 days', 2], ['May', 1], ['May 2025', 1]]);
});

test('contributors can outline every unfinished part', async () => {
  await open('home'); await press('Preferences'); const mark = await until('the switch', () => document.querySelector<HTMLInputElement>('.sh-switch input'));
  await act(async () => mark.click()); expect(document.documentElement.hasAttribute('data-show-stubs')).toBe(true); expect(localStorage.getItem('ov.marks')).toBe('1');
  await act(async () => mark.click()); expect(document.documentElement.hasAttribute('data-show-stubs')).toBe(false);
});

test('the script box starts a project with the script, the avatar and the shape', async () => {
  await addAvatar(); await open('avatar');
  const box = await until('the script box', () => document.querySelector<HTMLTextAreaElement>('.av-card textarea')); const start = await named('button', 'Start video') as HTMLButtonElement; expect(start.disabled).toBe(true);
  const set = (e: HTMLTextAreaElement | HTMLSelectElement, value: string) => act(async () => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value')!.set!.call(e, value); e.dispatchEvent(new Event(e instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true })); });
  await set(box, 'First scene.\n\nSecond scene.'); await set(document.querySelector<HTMLSelectElement>('.av-choice select')!, '9:16'); await press('Start video');
  const made = await until('a project', async () => (await store.projects.list())[0]);
  expect(made).toMatchObject({ title: 'First scene', aspect: '9:16', scenes: [{ script: 'First scene.', avatarId: 'a' }, { script: 'Second scene.', avatarId: 'a' }] });
});

test('the second panel can be hidden, stays hidden, and comes back', async () => {
  await open('avatars'); await named('.sh-panel a', 'Voices'); await press('Hide the Manage avatars menu');
  expect(document.querySelector('.sh-panel')).toBeNull(); expect(localStorage.getItem('ov.sidebar')).toBe('1');
  await press('Show the Manage avatars menu'); await named('.sh-panel a', 'Voices'); expect(localStorage.getItem('ov.sidebar')).toBe('0');
});

test('every app opens something that exists', async () => {
  const pages = features.map((f) => f.page);
  for (const { target } of apps) if (typeof target === 'object' && 'href' in target) expect(pages).toContain(/^#\/(\w+)/.exec(target.href)?.[1]);
  expect(sections.every((s) => pages.includes(s.page))).toBe(true); expect(featured.every((id) => apps.some((a) => a.id === id))).toBe(true); expect(apps.every((a) => groups.some((g) => g.id === a.group))).toBe(true);
  await open('apps'); await named('button', 'All apps'); expect(document.querySelectorAll('.ap-create li')).toHaveLength(7); expect(document.querySelectorAll('.ap-edit li')).toHaveLength(3);
  // The create menu has these two as well, so they only show under their own filter.
  await press('Edit'); await press('Open Import a script'); await named('dialog h2', 'Import a script');
});

test('light is the look until someone chooses another one', () => {
  expect(loadSettings().theme).toBe('light');
  // The first versions saved 'system' without asking.
  localStorage.setItem('ov.settings', JSON.stringify({ theme: 'system' })); expect(loadSettings().theme).toBe('light');
  for (const theme of ['system', 'dark'] as const) { saveSettings({ ...loadSettings(), theme }); expect(loadSettings().theme).toBe(theme); }
});
