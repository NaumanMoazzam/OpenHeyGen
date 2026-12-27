/** Money and version promises: never pay twice without a yes, and never lose the version the user asked for. */
import 'fake-indexeddb/auto';
import { ProviderError, type JobLog } from '@openheygen/contracts';
import { beforeEach, expect, test } from 'vitest';
import type { GenerateOptions, StudioStore } from '../src/api.ts';
import { estimateScene, generateScene, usesMotion, type GenerateExtras } from '../src/generate.ts';
import { isTakeCurrent } from '../src/hash.ts';
import { openStore } from '../src/store.ts';
import { fakeDecode, fakeFace, fakeVoice, seed } from './helpers.ts';

let store: StudioStore; let n = 0;
beforeEach(async () => { store = await openStore(`paid-${n++}`); });
const run = (o: Partial<GenerateOptions & GenerateExtras> & Pick<GenerateOptions, 'scene' | 'voice' | 'talkingPhoto'>) =>
  generateScene({ store, resolution: '480p', signal: new AbortController().signal, decodeAudio: fakeDecode, ...o });
/** A face source that reports to the job log, and does what the test says each time. */
function tracked(act: (job: JobLog, call: number) => Promise<void>, location: 'remote' | 'local' = 'remote') {
  const face = fakeFace(); let calls = 0; const resumed: Array<string | undefined> = [];
  face.bound.adapter.manifest.location = location;
  face.bound.adapter.talkingPhoto!.animate = async (_req, ctx) => { resumed.push(ctx.job!.resume); await act(ctx.job!, ++calls); return { video: new Blob([`video ${calls}`]) }; };
  return { bound: face.bound, resumed };
}
const lost = () => { throw new ProviderError('face-a', 'network', 'Offline.'); };

test('a job that was accepted is collected on the next try, not started again', async () => {
  const scene = await seed(store); const face = tracked(async (job, call) => { if (call === 1) { await job.sending(); await job.accepted('t1'); lost(); } });
  await expect(run({ scene, voice: fakeVoice().bound, talkingPhoto: face.bound })).rejects.toThrow('Offline.');
  await run({ scene, voice: fakeVoice().bound, talkingPhoto: face.bound });
  expect(face.resumed).toEqual([undefined, 't1']); expect(await store.jobs.list()).toEqual([]);
});

test('asks before sending again when nobody knows whether it arrived', async () => {
  const scene = await seed(store); const face = tracked(async (job, call) => { await job.sending(); if (call === 1) lost(); }); const o = { scene, voice: fakeVoice().bound, talkingPhoto: face.bound };
  await expect(run(o)).rejects.toMatchObject({ code: 'unconfirmed' }); expect(face.resumed).toHaveLength(1);
  await expect(run(o)).rejects.toMatchObject({ code: 'unconfirmed' }); expect(face.resumed).toHaveLength(1);
  await run({ ...o, resend: true }); expect(face.resumed).toHaveLength(2); expect(await store.jobs.list()).toEqual([]);
});

test('a page that closed while sending counts as not knowing', async () => {
  const scene = await seed(store); let stuck!: () => void; const sent = new Promise<void>((r) => { stuck = r; });
  const face = tracked(async (job, call) => { await job.sending(); if (call === 1) { stuck(); await new Promise(() => {}); } }); const o = { scene, voice: fakeVoice().bound, talkingPhoto: face.bound };
  void run(o); await sent;
  await expect(run(o)).rejects.toMatchObject({ code: 'unconfirmed' }); expect(face.resumed).toHaveLength(1);
});

test('a refused or failed job leaves no record, and free local work never asks', async () => {
  const scene = await seed(store); const refused = tracked(async (job, call) => { await job.sending(); if (call === 1) { await job.over(); throw new ProviderError('face-a', 'balance', 'Add funds.'); } }); const o = { scene, voice: fakeVoice().bound, talkingPhoto: refused.bound };
  await expect(run(o)).rejects.toThrow('Add funds.'); await run(o); expect(refused.resumed).toHaveLength(2);
  const other = { ...scene, script: 'Other words.' }; const local = tracked(async (job, call) => { await job.sending(); if (call === 1) lost(); }, 'local');
  await expect(run({ ...o, scene: other, talkingPhoto: local.bound })).rejects.toThrow('Offline.'); await run({ ...o, scene: other, talkingPhoto: local.bound }); expect(local.resumed).toHaveLength(2);
});

test('a new version stays after later changes', async () => {
  const scene = await seed(store); const voice = fakeVoice(); const face = fakeFace(); face.bound.adapter.talkingPhoto!.resolutions = ['480p', '720p'];
  const o = { voice: voice.bound, talkingPhoto: face.bound };
  const first = await run({ scene, ...o }); const again = await run({ scene: { ...scene, take: first }, ...o, fresh: true });
  expect(again.segments[0]!.audioAssetId).not.toBe(first.segments[0]!.audioAssetId);
  const sharper = await run({ scene: { ...scene, take: again }, ...o, resolution: '720p' });
  expect(sharper.segments[0]!.audioAssetId).toBe(again.segments[0]!.audioAssetId); expect(voice.calls).toHaveLength(2); expect(face.calls).toHaveLength(3);
});

test('movement directions cost nothing when the source ignores them', async () => {
  const scene = await seed(store, { motionPrompt: 'nods' }); const face = fakeFace(); const o = { voice: fakeVoice().bound, talkingPhoto: face.bound };
  const used = { ...scene, take: await run({ scene, ...o }) };
  expect(usesMotion(face.bound)).toBe(true); expect(await isTakeCurrent({ ...used, motionPrompt: 'waves' })).toBe(false);
  face.bound.adapter.talkingPhoto!.usesMotion = () => false;
  const ignored = { ...scene, take: await run({ scene, ...o }) }; const changed = { ...ignored, motionPrompt: 'waves' };
  expect(await isTakeCurrent(changed)).toBe(true); const before = face.calls.length; await run({ scene: changed, ...o }); expect(face.calls).toHaveLength(before);
  expect(face.calls.at(-1)).not.toHaveProperty('motionPrompt');
});

test('generated files remember their project', async () => {
  await run({ scene: await seed(store), voice: fakeVoice().bound, talkingPhoto: fakeFace().bound, ownerId: 'p1' });
  expect((await store.assets.list()).filter((a) => a.ownerId === 'p1')).toHaveLength(2);
});

test('a recording is priced by its length once that is known', async () => {
  const scene = await seed(store, { audioAssetId: 'r', voice: null }); const face = fakeFace({ min: 3 }).bound;
  expect(estimateScene(scene, null, face, '480p').usd).toBeNull(); expect(estimateScene(scene, null, face, '480p', 20).usd).toBe(2); expect(estimateScene(scene, null, face, '480p', 1).usd).toBeCloseTo(0.3);
});
