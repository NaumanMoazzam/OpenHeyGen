import type { Aspect } from '@openheygen/contracts';
import { useApp } from '../../services.tsx';
import { openDraft } from './projects.ts';
import { validVideoOptions } from './script-options.tsx';
import { parseScript, titleFrom } from './script-text.ts';
import { useTabDraft } from './tab-draft.ts';
import { useTask } from './use-task.ts';

const initial = { text: '', avatarId: '', aspect: '16:9' as Aspect, seconds: 30, useWriter: false };

/** Only send a script to a writer after the user selects it. */
export function useComposer() {
  const app = useApp();
  const { draft, patch, clear } = useTabDraft('landing', initial, validVideoOptions);
  const task = useTask();
  const writer = draft.useWriter ? app.bound('script') : null;
  const writing = !!writer?.adapter.script;
  const create = (sample?: { title: string; lines: string[] }) => task.run(async (ctx) => {
    const text = draft.text.trim();
    let scripts = text ? parseScript(text) : sample?.lines ?? [];
    if (text && writer?.adapter.script) {
      const { scenes } = await writer.adapter.script.write({ instruction: text, targetSeconds: draft.seconds }, { credentials: writer.credentials, ...ctx });
      scripts = scenes.map((s) => s.trim()).filter(Boolean);
    }
    if (ctx.signal.aborted) return;
    if (!scripts.length) throw new Error('No script came back. Add more detail or choose the original text.');
    const title = text ? titleFrom(text) : sample?.title ?? 'Untitled video';
    await openDraft(app.store, { title, scripts, avatarId: draft.avatarId, aspect: draft.aspect });
    clear();
  });
  return { draft, patch, task, writing, create };
}
