/** A lost connection, a reload or a cancel must never lead to paying twice without the user agreeing. */
import type { JobLog } from '@openheygen/contracts';
import { expect, it } from 'vitest';
import { elevenlabs } from '../src/adapters/elevenlabs.ts';
import { fal } from '../src/adapters/fal.ts';
import { imagineart } from '../src/adapters/imagineart.ts';
import { localRunner } from '../src/adapters/local-runner.ts';
import { baseUrl } from '../src/http.ts';
import { blob, bytes, context, failure, json, server, settle, useFastClock } from './helpers.ts';

useFastClock();
const API = 'https://api.imagine.art/v1'; const Q = 'https://queue.fal.run'; const JOB = '/veed/fabric-1.0/requests/r1'; const RUN = 'http://127.0.0.1:7717/v1';
const DROP = new TypeError('Failed to fetch');
const request = { photo: blob('image/png'), audio: blob('audio/mpeg'), durationSec: 5, resolution: '720p' as const };
function log(resume?: string) {
  const events: string[] = [];
  const job: JobLog = { ...(resume ? { resume } : {}), sending: async () => { events.push('sending'); }, accepted: async (t) => { events.push(`accepted ${t}`); }, over: async () => { events.push('over'); } };
  return { events, job };
}
const done = json({ data: { status: 'completed', videos: [{ url: 'https://out.example-cdn.com/v.mp4' }] } });
function ia(routes: Parameters<typeof server>[0], resume?: string) {
  const s = server({
    [`POST ${API}/assets/files/uploads`]: json({ data: { id: 'f', upload_url: 'https://bucket.example-storage.com/put' } }), 'PUT https://bucket.example-storage.com/': new Response(''),
    [`GET ${API}/assets/files/f/status`]: json({ data: { status: 'finished' } }), [`POST ${API}/video/generate`]: json({ data: { id: 'g1' } }),
    [`GET ${API}/generations/g1/status`]: done, 'GET https://out.example-cdn.com/': bytes('video/mp4'), ...routes,
  });
  const l = log(resume); const c = context(s.fetch, { apiKey: 'SECRET' }); c.ctx.job = l.job;
  return { ...s, ...c, ...l, run: imagineart.talkingPhoto!.animate(request, c.ctx) };
}

it('records the job before it is paid for, and its ticket after', async () => {
  const t = ia({}); await settle(t.run); expect(t.events).toEqual(['sending', 'accepted g1']);
});
it('waits out five minutes without a connection and sends nothing twice', async () => {
  const from = Date.now(); const t = ia({ [`GET ${API}/generations/g1/status`]: () => (Date.now() - from < 300_000 ? DROP : done) });
  await settle(t.run); expect(t.to(`POST ${API}/video/generate`)).toHaveLength(1); expect(t.progress.some((p) => /Connection lost/.test(p.note ?? ''))).toBe(true);
});
it('keeps the ticket when the connection never comes back', async () => {
  const t = ia({ [`GET ${API}/generations/g1/status`]: DROP }); const e = await failure(t.run);
  expect(e.code).toBe('network'); expect(e.message).toMatch(/not pay for it twice/); expect(t.events).not.toContain('over');
});
it('collects an earlier job without uploading or paying', async () => {
  const t = ia({}, 'g1'); await settle(t.run); expect(t.calls.filter((c) => c.method !== 'GET')).toEqual([]); expect(t.events).toEqual([]);
});
it('asks before replacing a job that can no longer be found', async () => {
  const t = ia({ [`GET ${API}/generations/g1/status`]: json({}, 404) }, 'g1');
  expect((await failure(t.run)).code).toBe('unconfirmed'); expect(t.events).toEqual(['over']); expect(t.to('POST')).toEqual([]);
});
it('closes the record when the request was refused, and keeps it when the answer was lost', async () => {
  const refused = ia({ [`POST ${API}/video/generate`]: json({}, 402) }); await failure(refused.run); expect(refused.events).toEqual(['sending', 'over']);
  for (const reply of [DROP, json({}, 504)]) { const lost = ia({ [`POST ${API}/video/generate`]: reply }); await failure(lost.run); expect(lost.events).toEqual(['sending']); }
});
it('closes the record when the job failed', async () => {
  const t = ia({ [`GET ${API}/generations/g1/status`]: json({ data: { status: 'failed' } }) }); await failure(t.run); expect(t.events.at(-1)).toBe('over');
});

const falRoutes = (over: Parameters<typeof server>[0] = {}) => ({
  [`GET ${Q}${JOB}/status`]: json({ status: 'COMPLETED' }), [`GET ${Q}${JOB}`]: json({ video: { url: 'https://v3.fal.media/v.mp4' } }), 'GET https://v3.fal.media/': bytes('video/mp4'), ...over,
});
it('fal collects an earlier job from its ticket', async () => {
  const s = server(falRoutes()); const c = context(s.fetch, { apiKey: 'K' }); c.ctx.job = log(JSON.stringify([`${JOB}/status`, JOB, `${JOB}/cancel`])).job;
  await settle(fal.talkingPhoto!.animate(request, c.ctx)); expect(s.to('POST')).toEqual([]);
});
it('fal never follows a damaged ticket', async () => {
  for (const bad of ['https://evil.test/x', '//evil.test', '/../x', '@evil.test/x']) {
    const s = server({ 'POST https://rest.fal.ai/': DROP }); const c = context(s.fetch, { apiKey: 'K' }); c.ctx.job = log(JSON.stringify([bad, bad, bad])).job;
    await failure(fal.talkingPhoto!.animate(request, c.ctx)); expect(s.calls.every((x) => x.url.startsWith('https://rest.fal.ai/'))).toBe(true);
  }
});
it('fal says whether movement directions are used', () => {
  const uses = fal.talkingPhoto!.usesMotion!; expect(uses({})).toBe(false); expect(uses({ endpoint: '/veed/fabric-1.0/fast' })).toBe(false); expect(uses({ endpoint: 'fal-ai/other' })).toBe(true);
});
it.each([
  ['kokoro:af_heart', 'fal-ai/kokoro/american-english', { prompt: 'Hello', voice: 'af_heart', speed: 1.1 }, 0.02], ['turbo:Rachel', 'fal-ai/elevenlabs/tts/turbo-v2.5', { text: 'Hello', voice: 'Rachel', speed: 1.1 }, 0.05],
])('fal speaks with %s', async (voiceId, endpoint, body, price) => {
  const job = `${Q}/${endpoint}/requests/r2`;
  const s = server({ [`POST ${Q}/${endpoint}`]: json({ status_url: `${job}/status`, response_url: job, cancel_url: `${job}/cancel` }), [`GET ${job}/status`]: json({ status: 'COMPLETED' }), [`GET ${job}`]: json({ audio: { url: 'https://v3.fal.media/a.mp3' } }), 'GET https://v3.fal.media/': bytes('audio/mpeg') });
  const c = context(s.fetch, { apiKey: 'K' });
  expect((await settle(fal.voice!.speak({ text: 'Hello', voiceId, speed: 1.1 }, c.ctx))).audio.type).toBe('audio/mpeg');
  expect(s.to('POST')[0]!.body).toEqual(body); expect(fal.voice!.estimate({ text: 'x'.repeat(1000), voiceId, speed: 1 }).usd).toBe(price);
  expect((await fal.voice!.listVoices(c.ctx)).some((v) => v.id === voiceId)).toBe(true);
});
it('fal refuses a voice it does not offer, and speeds the models cannot do', async () => {
  const s = server({}); const c = context(s.fetch, { apiKey: 'K' });
  for (const req of [{ voiceId: 'turbo:Nobody', speed: 1 }, { voiceId: 'constructor:x', speed: 1 }, { voiceId: 'turbo:Rachel', speed: 1.5 }]) expect((await failure(fal.voice!.speak({ text: 'Hi', ...req }, c.ctx))).code).toBe('invalid-input');
  expect(s.calls).toEqual([]);
});
it('a voice whose answer was lost stays on record', async () => {
  const s = server({ 'POST https://api.elevenlabs.io/': DROP }); const c = context(s.fetch, { apiKey: 'K' }); const l = log(); c.ctx.job = l.job;
  await failure(elevenlabs.voice!.speak({ text: 'Hi', voiceId: 'v', speed: 1 }, c.ctx)); expect(l.events).toEqual(['sending']);
});

it('the local runner goes back to its job, and starts again if it was restarted', async () => {
  const caps = json({ voice: { available: true }, talkingPhoto: { available: true, minSeconds: 1, maxSeconds: 30, notice: 'Not for sale' } });
  const routes = { [`GET ${RUN}/capabilities`]: caps, [`GET ${RUN}/jobs/j1`]: json({ status: 'done' }), [`GET ${RUN}/jobs/j1/result`]: bytes('video/mp4'), [`POST ${RUN}/talking-photo`]: json({ id: 'j1' }) };
  const a = server(routes); const c = context(a.fetch, { token: 'TOKEN1' }); c.ctx.job = log('j1').job;
  await settle(localRunner.talkingPhoto!.animate(request, c.ctx)); expect(a.to('POST')).toEqual([]); expect(localRunner.notices!()).toEqual(['Not for sale']);
  const b = server({ ...routes, [`GET ${RUN}/jobs/old`]: json({}, 404) }); const d = context(b.fetch, { token: 'TOKEN1' }); d.ctx.job = log('old').job;
  await settle(localRunner.talkingPhoto!.animate(request, d.ctx)); expect(b.to('POST')).toHaveLength(1);
});
it('allows plain http only for this computer', () => {
  for (const ok of ['http://127.0.0.1:7717', 'http://localhost:1234/v1', 'http://[::1]:80', 'https://models.example.com/v1']) expect(() => baseUrl('x', ok)).not.toThrow();
  for (const bad of ['http://models.example.com', 'http://192.168.1.5:8000', 'http://localhost.evil.test', 'http://127.0.0.1.evil.test']) expect(() => baseUrl('x', bad)).toThrow(/https/);
});
