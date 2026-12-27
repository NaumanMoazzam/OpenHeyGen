/** What the agent works from, how it is handed over from other pages, and how it becomes scenes. */
import type { Aspect, RunContext, VoiceChoice } from '@openheygen/contracts';
import type { BoundProvider } from '@openheygen/studio-core';
import { go } from '../../router.ts';
import { chunkSentences, parseScript } from '../common/script-text.ts';

export const STYLES = [
  { id: 'explainer', name: 'Explainer', guide: 'Clear hook, three concise points, friendly close.' },
  { id: 'product', name: 'Product launch', guide: 'Problem, crisp demo walkthrough, clear call to action.' },
  { id: 'training', name: 'Training', guide: 'Step-by-step instructional tone with a short recap.' },
  { id: 'social', name: 'Social short', guide: 'Fast opening hook, punchy lines, short runtime.' },
] as const;
export const LENGTHS = [15, 30, 60, 120] as const;
export const lengthName = (s: number) => (s < 60 ? `${s} seconds` : `${s / 60} ${s === 60 ? 'minute' : 'minutes'}`);

export interface Brief { text: string; aspect?: Aspect; seconds?: number; avatarId?: string | null; voice?: VoiceChoice | null; brandKitId?: string | null }
let waiting: Brief | null = null;
/** Opens the agent page with this brief filled in. It stays in memory, because an address ends up in the browser history. */
export function handBrief(brief: Brief): void { waiting = brief; go('agent'); }
export const waitingBrief = () => waiting;
export function forgetBrief(): void { waiting = null; }

export interface PlanRequest { text: string; style: (typeof STYLES)[number]['id']; seconds: number }
/** With a script source the brief is written out as scenes. Without one its own words are only divided, and nothing is sent anywhere. */
export async function planScenes({ text, style, seconds }: PlanRequest, source: BoundProvider | null, ctx: Omit<RunContext, 'credentials'>): Promise<string[]> {
  const brief = text.trim(); const writer = source?.adapter.script;
  if (!writer) {
    const parts = parseScript(brief); const divided = parts.length > 1 ? parts : chunkSentences(brief, 35);
    return divided.length ? divided : [brief];
  }
  const { name, guide } = STYLES.find((s) => s.id === style)!;
  const { scenes } = await writer.write({ instruction: `Style: ${name} (${guide})\nBrief:\n${brief}`, targetSeconds: seconds }, { credentials: source.credentials, ...ctx });
  const written = scenes.map((s) => s.trim()).filter(Boolean);
  if (!written.length) throw new Error('No scenes came back. Add more detail, then try again.');
  return written;
}
