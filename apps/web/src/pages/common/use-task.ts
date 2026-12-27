import { ProviderError, type Progress, type RunContext } from '@openheygen/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';

type TaskContext = Required<Pick<RunContext, 'signal' | 'onProgress'>>;
interface TaskState { busy: boolean; error: string | null; progress: Progress | null; /** What cancelling could not undo, such as a charge. */ warning: string | null }
const IDLE: TaskState = { busy: false, error: null, progress: null, warning: null };

export function messageOf(error: unknown): string {
  if (error instanceof ProviderError || error instanceof Error) return error.message || 'Something went wrong. Try again.';
  return 'Something went wrong. Try again.';
}
/** One cancellable job at a time. Stops when the page is left. */
export function useTask() {
  const [state, setState] = useState(IDLE);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const run = useCallback(async <T,>(work: (ctx: TaskContext) => Promise<T>): Promise<T | undefined> => {
    current.current?.abort();
    const job = new AbortController(); current.current = job;
    const update = (next: TaskState) => { if (current.current === job && !job.signal.aborted) setState(next); };
    setState({ ...IDLE, busy: true });
    try {
      const result = await work({ signal: job.signal, onProgress: (progress) => update({ ...IDLE, busy: true, progress }) });
      if (job.signal.aborted) return undefined;
      update(IDLE);
      return result;
    } catch (e) {
      if (job.signal.aborted && current.current === job && e instanceof ProviderError && /charge/.test(e.message)) setState({ ...IDLE, warning: e.message });
      update({ ...IDLE, error: messageOf(e) });
      return undefined;
    }
  }, []);
  const cancel = useCallback(() => { current.current?.abort(); setState(IDLE); }, []);
  const fail = useCallback((error: string) => setState({ ...IDLE, error }), []);
  return { ...state, run, cancel, fail };
}
const PHASES: Record<Progress['phase'], string> = { uploading: 'Sending', queued: 'Waiting in line', running: 'Working', downloading: 'Getting the result' };
export function progressText(p: Progress | null, fallback: string): string { return p ? p.note || `${PHASES[p.phase]}...` : fallback; }
