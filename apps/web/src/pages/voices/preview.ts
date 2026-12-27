import { useEffect, useRef, useState } from 'react';
import { useTask } from '../common/use-task.ts';

type Sound = string | Blob;
/** Plays one sample at a time. Samples that had to be created are kept until the page is left, so they are paid for once. */
export function usePreview() {
  const [playing, setPlaying] = useState<string | null>(null); const [loading, setLoading] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null); const made = useRef(new Map<string, string>());
  const { run, cancel, error, fail } = useTask();
  useEffect(() => { const urls = made.current; return () => { audio.current?.pause(); urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); }; }, []);
  const toggle = async (id: string, load: (ctx: Parameters<Parameters<typeof run>[0]>[0]) => Promise<Sound>) => {
    audio.current?.pause(); setPlaying(null);
    if (playing === id || loading === id) { cancel(); setLoading(null); return; }
    setLoading(id);
    const sound = made.current.get(id) ?? await run(load);
    setLoading((l) => (l === id ? null : l));
    if (!sound) return;
    const url = typeof sound === 'string' ? sound : URL.createObjectURL(sound);
    if (typeof sound !== 'string') made.current.set(id, url);
    const el = audio.current ??= new Audio(); el.src = url;
    el.onended = () => setPlaying(null);
    try { await el.play(); setPlaying(id); } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) fail('This sample could not be played. Check your sound settings, then try again.'); }
  };
  return { playing, loading, error, toggle };
}
