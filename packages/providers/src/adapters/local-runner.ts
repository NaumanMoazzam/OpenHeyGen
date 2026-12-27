/** Talks to apps/runner on the user's own computer. */
import { ProviderError, type ProviderAdapter, type RunContext, type TalkingPhotoStage, type Voice, type VoiceStage } from '@openheygen/contracts';
import { at, baseUrl, checked, createClient, isGone, mimeOf, poll, secretFrom, setting, textAt, type Client } from '../http.ts';

const ID = 'local-runner'; const NAME = 'The local runner';
const URL_DEFAULT = 'http://127.0.0.1:7717';

function connect(ctx: RunContext): Client {
  const token = secretFrom(ctx, 'token', ID, 'local runner', 'token');
  return createClient({
    id: ID, name: NAME, ctx, base: baseUrl(ID, setting(ctx, 'url', URL_DEFAULT)), headers: { Authorization: `Bearer ${token}` }, secret: token,
    timeoutMs: 600_000,
    unreachable: 'Could not reach the local runner. Start it on this computer, allow this page with --allow-origin, and say yes if your browser asks to use the local network.',
    detail: (b) => textAt(b, 'error.message'),
    explain: (status) => status === 401 ? { code: 'auth', message: 'The local runner did not accept your token. Copy the one it shows when it starts.' } : undefined,
  });
}

interface Capabilities { voice: boolean; talkingPhoto: boolean; /** Licence limits of the installed models. */ notices: string[] }
/** Until the runner says otherwise. Its models decide the real limits, so prepare() and each call to it refresh these. */
const limits = { maxChars: 1000, minSeconds: 1, maxSeconds: 30 };
let licences: string[] = [];
async function capabilities(c: Client): Promise<Capabilities> {
  const reply = await c.get('/v1/capabilities');
  const num = (path: string, old: number) => { const n = at(reply, path); return typeof n === 'number' && n >= 0 ? n : old; };
  limits.maxChars = num('voice.maxChars', limits.maxChars) || limits.maxChars;
  limits.minSeconds = num('talkingPhoto.minSeconds', limits.minSeconds);
  limits.maxSeconds = num('talkingPhoto.maxSeconds', limits.maxSeconds) || limits.maxSeconds;
  return { voice: at(reply, 'voice.available') === true, talkingPhoto: at(reply, 'talkingPhoto.available') === true, notices: licences = ['voice.notice', 'talkingPhoto.notice'].flatMap((p) => textAt(reply, p) ?? []).map(c.clean) };
}

const voice: VoiceStage = {
  get maxChars() { return limits.maxChars; },
  async listVoices(ctx) {
    const c = connect(ctx);
    if (!(await capabilities(c)).voice) throw c.fail('unsupported', 'Your local runner has no voices yet. Follow its setup guide to add one.');
    const list = at(await c.get('/v1/voices'), 'voices');
    if (!Array.isArray(list)) throw c.fail('unknown', 'The local runner sent a voice list this app could not read. Update the runner.');
    return (list as unknown[]).flatMap((v): Voice[] => {
      const id = textAt(v, 'id');
      return id ? [{ id, name: textAt(v, 'name') ?? id, language: textAt(v, 'language'), gender: textAt(v, 'gender'), description: textAt(v, 'description'), previewUrl: textAt(v, 'previewUrl') }] : [];
    });
  },
  async speak({ text, voiceId, speed }, ctx) {
    const c = connect(ctx);
    if (!text.trim()) throw c.fail('invalid-input', 'Write a script first.');
    if (!(await capabilities(c)).voice) throw c.fail('unsupported', 'Your local runner cannot make voices yet. Follow its setup guide to add this.');
    if (text.length > limits.maxChars) throw c.fail('invalid-input', `Your local runner takes up to ${limits.maxChars} characters at a time. Try again: the script will be split to fit.`);
    ctx.onProgress?.({ phase: 'running' });
    return { audio: await c.postForBlob('/v1/voice', { text, voiceId, speed }, 'audio/wav') };
  },
  estimate: () => ({ usd: 0, note: 'Free. It runs on your computer.' }),
};

const talkingPhoto: TalkingPhotoStage = {
  get minSeconds() { return limits.minSeconds; },
  get maxSeconds() { return limits.maxSeconds; },
  resolutions: ['480p', '720p'],
  async animate(req, ctx) {
    const c = connect(ctx);
    if (!(await capabilities(c)).talkingPhoto) throw c.fail('unsupported', 'Your local runner has no talking photo model yet. Follow its setup guide to add one.');
    if (req.durationSec < limits.minSeconds || req.durationSec > limits.maxSeconds)
      throw c.fail('invalid-input', `Your local runner makes ${limits.minSeconds} to ${limits.maxSeconds} seconds at a time, and this part is ${req.durationSec.toFixed(1)}. Try again: longer scenes will be split to fit.`);
    const form = new FormData();
    const add = (field: string, file: Blob, type: string) => form.append(field, file, `${field}.${mimeOf(file, type).split('/')[1]?.replace(/\W.*/, '') || 'bin'}`);
    add('photo', req.photo, 'image/jpeg'); add('audio', req.audio, 'audio/wav');
    form.append('resolution', req.resolution); form.append('prompt', req.motionPrompt?.trim() ?? '');
    ctx.onProgress?.({ phase: 'uploading' });
    const start = async () => {
      const id = c.need(await c.postForm('/v1/talking-photo', form), 'id');
      await ctx.job?.accepted(id);
      return id;
    };
    const resume = ctx.job?.resume; let id = resume ?? await start();
    // A runner that was restarted has forgotten its jobs. Starting again is free.
    if (resume) await c.get(`/v1/jobs/${encodeURIComponent(resume)}`).catch(async (e: unknown) => { if (!isGone(e)) throw e; id = await start(); });
    const job = `/v1/jobs/${encodeURIComponent(id)}`;
    ctx.onProgress?.({ phase: 'queued' });
    try {
      await poll(c, {
        everyMs: 1500, timeoutMs: 6 * 3_600_000, patienceMs: 120_000, timeoutMessage: 'The local runner did not finish within 6 hours, so the job was stopped. Try a shorter scene or 480p.',
        step: async () => {
          const reply = await c.get(job); const status = textAt(reply, 'status');
          if (status === 'done') return true;
          if (status === 'failed') {
            await ctx.job?.over();
            const said = textAt(reply, 'error.message') ?? textAt(reply, 'error');
            throw c.fail('unknown', `The local runner could not make this video. ${said ? `It said: ${c.clean(said)}` : 'Look at its window for the reason.'}`);
          }
          ctx.onProgress?.({ phase: status === 'running' ? 'running' : 'queued' });
          return undefined;
        },
      });
      ctx.onProgress?.({ phase: 'downloading' });
      return { video: await c.getBlob(`${job}/result`, 'video/mp4') };
    } catch (e) {
      if (e instanceof ProviderError && (e.code === 'cancelled' || e.code === 'timeout')) { c.tellToStop(job, 'DELETE'); await ctx.job?.over(); }
      throw e;
    }
  },
  estimate: () => ({ usd: 0, note: 'Free. It runs on your computer, and the time depends on your hardware.' }),
};

export const localRunner: ProviderAdapter = {
  manifest: {
    id: ID, name: 'Local runner', location: 'local', stages: ['voice', 'talking-photo'], worksInBrowser: true,
    tagline: 'Free and private. Runs AI models you install on your own computer.',
    credentials: [
      { key: 'token', label: 'Token', secret: true, required: true, help: 'The runner shows this when it starts.' },
      { key: 'url', label: 'Address', secret: false, required: false, defaultValue: URL_DEFAULT, placeholder: URL_DEFAULT },
    ],
    dataSent: 'Your script, voice audio, photo and motion description go to the runner at the address you set. At the default address they stay on this computer.',
  },
  check: (ctx) => checked(async () => {
    const c = connect(ctx); const health = await c.get('/v1/health');
    if (at(health, 'ok') !== true) throw c.fail('unknown', 'Something answered at that address, but it is not a working local runner. Check the address.');
    const has = await capabilities(c); const version = textAt(health, 'version');
    const state = (on: boolean, what: string) => `${what}: ${on ? 'ready' : 'not set up'}.`;
    return [`Connected${version ? ` to version ${c.clean(version)}` : ''}.`, state(has.voice, 'Voice'), state(has.talkingPhoto, 'Talking photo'), ...has.notices].join(' ');
  }),
  prepare: async (ctx) => { await capabilities(connect(ctx)); },
  notices: () => licences,
  voice, talkingPhoto,
};
