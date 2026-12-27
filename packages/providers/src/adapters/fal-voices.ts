/** Voices of the two speech models offered through fal. Lists and prices read 2026-12-26 from each model's llms.txt on fal.ai. */
import type { Voice } from '@openheygen/contracts';

export interface SpeechModel { endpoint: string; usdPer1000: number; body(text: string, voice: string, speed: number): Record<string, unknown> }
const SPEECH_MODELS: Record<string, SpeechModel> = {
  kokoro: { endpoint: 'fal-ai/kokoro/american-english', usdPer1000: 0.02, body: (prompt, voice, speed) => ({ prompt, voice, speed }) },
  turbo: { endpoint: 'fal-ai/elevenlabs/tts/turbo-v2.5', usdPer1000: 0.05, body: (text, voice, speed) => ({ text, voice, speed }) },
};

const KOKORO = 'af_heart af_alloy af_aoede af_bella af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa'.split(' ');
const TURBO = 'Aria Roger Sarah Laura Charlie George Callum River Liam Charlotte Alice Matilda Will Jessica Eric Chris Brian Daniel Lily Rachel Bill Adam'.split(' ');
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const VOICES: Voice[] = [
  ...KOKORO.map((v): Voice => ({ id: `kokoro:${v}`, name: `${title(v.slice(3))} (Kokoro)`, language: 'English (US)', gender: v.startsWith('af_') ? 'female' : 'male', description: '$0.02 per 1,000 letters' })),
  ...TURBO.map((v): Voice => ({ id: `turbo:${v}`, name: `${v} (Turbo)`, language: '32 languages', description: '$0.05 per 1,000 letters' })),
];
/** The model and the name it knows the voice by, or null for a voice that is not offered. */
export function speechModel(voiceId: string): { model: SpeechModel; voice: string } | null {
  const [key = '', voice = ''] = voiceId.split(':'); const model = SPEECH_MODELS[key];
  return model && VOICES.some((v) => v.id === voiceId) ? { model, voice } : null;
}
