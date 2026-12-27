import { FRAME_SIZE, type Aspect } from '@openheygen/contracts';
import { avatarKey, buildTimeline, drawFrame, loadFrameFonts } from '@openheygen/studio-core';
import { Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAssetUrl } from '../../services.tsx';
import { draftProject } from '../common/projects.ts';
import { parseScript } from '../common/script-text.ts';

const clock = (sec: number) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');

/** Rehearse the actual script without saving a project, requesting audio, or animating anyone. */
export function ScriptPreview({ text, aspect, photo, fallback }: {
  text: string; aspect: Aspect; photo?: string; fallback: string;
}) {
  const project = useMemo(() => draftProject({ aspect, scripts: parseScript(text) }), [text, aspect]);
  const timeline = useMemo(() => buildTimeline(project), [project]);
  const { duration, sceneStarts } = timeline;
  const canvas = useRef<HTMLCanvasElement>(null);
  const url = useAssetUrl(photo);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const position = Math.min(time, duration);
  const index = Math.max(0, sceneStarts.findLastIndex((start) => start <= position));
  const frame = FRAME_SIZE[aspect];
  useEffect(() => {
    let active = true;
    setImage(null);
    const picture = new Image();
    picture.src = url ?? fallback;
    void picture.decode().then(() => { if (active) setImage(picture); }).catch(() => {});
    return () => { active = false; };
  }, [url, fallback]);
  useEffect(() => { setPlaying(false); setTime(0); }, [project]);
  useEffect(() => {
    const paint = () => {
      const ctx = canvas.current?.getContext('2d');
      if (ctx) drawFrame(ctx, project, index, position - sceneStarts[index]!, { get: (key) => key === avatarKey(index) ? image ?? undefined : undefined });
    };
    paint();
    if (!playing) {
      let live = true;
      void loadFrameFonts(project.scenes[index]!.script).then(() => { if (live) paint(); });
      return () => { live = false; };
    }
  }, [image, index, position, project, sceneStarts, playing]);
  useEffect(() => {
    if (!playing) return;
    const origin = performance.now() - (position >= duration ? 0 : position) * 1000;
    let frameId: number;
    const tick = (now: number) => {
      const next = (now - origin) / 1000;
      setTime(Math.min(duration, next));
      if (next < duration) frameId = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frameId = requestAnimationFrame(tick);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', hide);
    return () => { cancelAnimationFrame(frameId); document.removeEventListener('visibilitychange', hide); };
  }, [duration, playing]);

  const seek = (seconds: number) => { setPlaying(false); setTime(seconds); };
  return <section className="script-preview" id="script-preview" aria-label="Script preview">
    <div className="script-film">
      <canvas ref={canvas} role="img" aria-label={`Scene ${index + 1} with estimated captions`} width={frame.width} height={frame.height} />
      <div>
        <button type="button" aria-label={playing ? 'Pause script preview' : 'Play script preview'} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </button>
        <input aria-label="Preview position" type="range" min={0} max={duration} step={0.01} value={position}
          aria-valuetext={clock(position)} onChange={(e) => seek(Number(e.target.value))} />
        <span>{clock(position)} / {clock(duration)}</span>
      </div>
    </div>
    <div className="script-list">
      <h2>Script preview</h2>
      <p>Silent preview with estimated timing.{!url && ' This sample photo won’t be saved.'}</p>
      <ol>{project.scenes.map((scene, i) => <li key={scene.id}>
        <button type="button" aria-current={index === i ? 'true' : undefined} onClick={() => seek(sceneStarts[i]!)}>
          <span>Scene {i + 1}</span><time>{clock(sceneStarts[i]!)}</time>
          <span dir="auto">{scene.script}</span>
        </button>
      </li>)}</ol>
    </div>
  </section>;
}
