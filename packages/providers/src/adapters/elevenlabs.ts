/**
 * Docs, read 2026-12-25: https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps,
 * /docs/api-reference/voices/search, /docs/eleven-api/resources/errors. Prices: https://elevenlabs.io/pricing/api
 */
import type { ProviderAdapter, RunContext, Voice, VoiceStage, WordTiming } from '@openheygen/contracts';
import { at, checked, createClient, roundUsd, secretFrom, setting, submit, textAt, type Client } from '../http.ts';

const ID = 'elevenlabs'; const NAME = 'ElevenLabs';
const MODEL = 'eleven_multilingual_v2';
/** The smallest limit among the models a user can pick, so any choice works. */
const MAX_CHARS = 5000;

function connect(ctx: RunContext): Client {
  const key = secretFrom(ctx, 'apiKey', ID, NAME);
  return createClient({
    id: ID, name: NAME, ctx, base: 'https://api.elevenlabs.io', headers: { 'xi-api-key': key }, secret: key,
    detail: (b) => textAt(b, 'detail.message') ?? textAt(b, 'detail.0.msg') ?? textAt(b, 'detail'),
    explain: (_status, b) => {
      const code = textAt(b, 'detail.code') ?? textAt(b, 'detail.status') ?? '';
      if (/^(insufficient_credits|quota_exceeded)$/.test(code)) return { code: 'balance', message: `You have run out of ${NAME} credits. Add more, or shorten the script.` };
      if (/permissions$/.test(code)) return { code: 'auth', message: `This key is missing a permission. In ${NAME}, allow it to read voices and use text to speech.` };
      if (code === 'voice_not_found') return { code: 'invalid-input', message: `${NAME} no longer has this voice. Choose another one.` };
      return undefined;
    },
  });
}

/** Joins per-character times into words. Returns undefined if the reply does not line up. */
export function toWords(alignment: unknown): WordTiming[] | undefined {
  const chars = at(alignment, 'characters'); const starts = at(alignment, 'character_start_times_seconds'); const ends = at(alignment, 'character_end_times_seconds');
  if (!Array.isArray(chars) || !Array.isArray(starts) || !Array.isArray(ends) || !chars.length || chars.length !== starts.length || chars.length !== ends.length) return undefined;
  const words: WordTiming[] = [];
  let open: WordTiming | undefined;
  for (let i = 0; i < chars.length; i++) {
    const [ch, start, end] = [chars[i], starts[i], ends[i]] as unknown[];
    if (typeof ch !== 'string' || typeof start !== 'number' || typeof end !== 'number') return undefined;
    if (!ch.trim()) { open = undefined; continue; }
    if (open) { open.text += ch; open.end = Math.max(open.end, end); } else words.push(open = { text: ch, start, end });
  }
  return words;
}

function toBlob(base64: string): Blob | undefined {
  try { return new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' }); } catch { return undefined; }
}

const voice: VoiceStage = {
  maxChars: MAX_CHARS, speed: { min: 0.7, max: 1.2 },
  async listVoices(ctx) {
    const c = connect(ctx); const voices: Voice[] = []; let token = '';
    for (let page = 0; page < 20; page++) {
      const reply = await c.get(`/v2/voices?page_size=100&include_total_count=false${token && `&next_page_token=${encodeURIComponent(token)}`}`);
      const list = at(reply, 'voices');
      if (!Array.isArray(list)) throw c.fail('unknown', `${NAME} sent a voice list this app could not read. Try again.`);
      for (const v of list as unknown[]) {
        const id = textAt(v, 'voice_id');
        if (id) voices.push({
          id, name: textAt(v, 'name') ?? 'Unnamed voice', language: textAt(v, 'labels.language') ?? textAt(v, 'verified_languages.0.language'),
          gender: textAt(v, 'labels.gender'), description: textAt(v, 'description') ?? textAt(v, 'labels.accent'), previewUrl: textAt(v, 'preview_url'),
        });
      }
      token = at(reply, 'has_more') === true ? textAt(reply, 'next_page_token') ?? '' : '';
      if (!token) break;
    }
    return voices;
  },
  async speak({ text, voiceId, speed, language }, ctx) {
    const c = connect(ctx); const model = setting(ctx, 'model', MODEL);
    if (!text.trim()) throw c.fail('invalid-input', 'Write a script first.');
    if (text.length > MAX_CHARS) throw c.fail('invalid-input', `Shorten the script to ${MAX_CHARS} characters. It has ${text.length}.`);
    // The API would clamp or ignore these, so the user would pay for a speed they did not choose.
    if (speed !== 1 && /^eleven_v[34]/.test(model)) throw c.fail('invalid-input', `The ${model} model cannot change speed. Set the speed to 1, or use ${MODEL}.`);
    if (speed < 0.7 || speed > 1.2) throw c.fail('invalid-input', `${NAME} speaks at 0.7 to 1.2 times normal speed. Change the speed.`);
    const lang = /^([a-z]{2,3})(-|$)/i.exec(language ?? '')?.[1]?.toLowerCase();
    ctx.onProgress?.({ phase: 'running' });
    const reply = await submit(ctx, ID, NAME, () => c.post(`/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`, {
      text, model_id: model, ...(speed !== 1 && { voice_settings: { speed } }),
      // These two models do not take a language code.
      ...(lang && !/^eleven_(multilingual|flash)_v2$/.test(model) && { language_code: lang }),
    }));
    const audio = toBlob(c.need(reply, 'audio_base64'));
    if (!audio?.size) throw c.fail('unknown', `${NAME} sent no usable audio. Try again.`);
    return { audio, words: toWords(at(reply, 'alignment')) };
  },
  estimate: ({ text }) => ({ usd: roundUsd(text.length * 0.08 / 1000), note: 'Approximate: $0.08 per 1,000 characters with the default model. Flash and Turbo models cost about half. Your plan may include credits.' }),
};

export const elevenlabs: ProviderAdapter = {
  manifest: {
    id: ID, name: NAME, location: 'remote', stages: ['voice'], worksInBrowser: true,
    tagline: 'Natural voices with word timing for captions, including voices you cloned there.',
    credentials: [
      { key: 'apiKey', label: 'API key', secret: true, required: true, help: 'Allow only text to speech and reading voices, and set a credit limit.' },
      { key: 'model', label: 'Model', secret: false, required: false, defaultValue: MODEL, placeholder: MODEL, help: 'Version 3 and 4 models cannot change speed.' },
    ],
    dataSent: 'Your script and the chosen voice go to ElevenLabs. Photos are not sent.',
    keyUrl: 'https://elevenlabs.io/app/settings/api-keys', docsUrl: 'https://elevenlabs.io/docs/api-reference/introduction',
  },
  check: (ctx) => checked(async () => { await connect(ctx).get('/v2/voices?page_size=1&include_total_count=false'); return 'The key works. This does not check your credits.'; }),
  voice,
};
