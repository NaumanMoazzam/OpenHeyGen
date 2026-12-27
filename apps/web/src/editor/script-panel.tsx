/** The left card: one block per scene, and a button for the next one. */
import type { Scene } from '@openheygen/contracts';
import { createScene } from '@openheygen/studio-core';
import { Button, MenuItem, Modal, Popover } from '@openheygen/ui-theme';
import { ArrowDown, ArrowUp, ChevronRight, CirclePause, CloudUpload, Copy, Mic, PencilLine, Plus, Sparkles, SlidersHorizontal, Trash2, TriangleAlert, Upload, UserRound } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject, type TextareaHTMLAttributes } from 'react';
import { useApp, useAssetUrl } from '../services.tsx';
import { useStub } from '../stubs/ui.tsx';
import { RecordingPill, useSceneAudio } from './audio.tsx';
import { PROBLEM_LABEL, useEditor } from './context.tsx';
import { NotesButton } from './notes.tsx';
import { addSceneAfter } from './strip.tsx';
import { TimedScript, useTimedWords } from './timing.tsx';
import { VoicePill, VoiceSettingsButton } from './voice.tsx';
import { insertPause } from './words.ts';

/** Grows with its text. field-sizing does this in CSS, but not in every browser yet. */
function GrowingText(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const grow = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; };
    grow(); let width = el.clientWidth;
    const watch = new ResizeObserver(() => { if (el.clientWidth !== width) { width = el.clientWidth; grow(); } }); watch.observe(el);
    // Another font can change how many lines there are.
    let live = true; void document.fonts?.ready.then(() => { if (live) grow(); });
    return () => { live = false; watch.disconnect(); };
  }, [props.value]);
  return <textarea ref={ref} rows={1} data-doc {...props} />;
}

/** Where the cursor last was in each script, for the pause button above them. */
type Cursors = RefObject<Map<string, number>>;
const scriptId = (sceneId: string) => `ed-script-${sceneId}`;
const putCursor = (sceneId: string, at: number) => requestAnimationFrame(() => { const el = document.getElementById(scriptId(sceneId)) as HTMLTextAreaElement | null; el?.focus(); el?.setSelectionRange(at, at); });
/** A scene that is deleted takes the focus with it, so the scene that is selected next gets it. */
const toOptions = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('.ed-scene.on .ed-more')?.focus());

export function ScriptPanel({ addNarration }: { addNarration: boolean }) {
  const [choosing, setChoosing] = useState(addNarration);
  const { state, project, scene } = useEditor(); const { toast } = useApp(); const cursors: Cursors = useRef(new Map()); const audio = useSceneAudio(scene);
  const mute = scene.audioAssetId ? 'Pauses are for generated voices. This scene uses a recording.' : scene.script.trim() ? null : 'Write a script first, then add pauses to it.';
  const pause = () => {
    const next = insertPause(scene.script, cursors.current.get(scene.id) ?? scene.script.length);
    if (next.script === scene.script) toast('There is already a pause here. Put the cursor after another word.'); else state.updateScene(scene.id, { script: next.script }, { caret: next.cursor });
    state.select(scene.id); cursors.current.set(scene.id, next.cursor); putCursor(scene.id, next.cursor);
  };
  return <section className="ed-script" aria-label="Script">
    <div className="ed-script-head"><h2>Script</h2>
      <button type="button" className="ed-mini" aria-label="Add a pause" aria-disabled={mute !== null} title={mute ?? 'Puts "…" after the word at the cursor. Most voices pause there. How long depends on the voice.'} onClick={() => (mute ? toast(mute) : pause())}><CirclePause size={16} /></button><i aria-hidden="true" /><NotesButton /></div>
    <ol>{project.scenes.map((s, i) => <SceneBlock key={s.id} scene={s} index={i} cursors={cursors} />)}</ol>
    <div className="ed-script-foot"><button type="button" className="ed-addscene" onClick={() => { addSceneAfter(state, project.scenes.at(-1)!.id); putCursor(state.getSnapshot().sceneId, 0); }}><Plus size={16} aria-hidden="true" />Add scene</button>
      <button type="button" className="ed-mic" aria-label="Record your voice" title="Record your voice for the selected scene" onClick={audio.record}><Mic size={17} /></button></div>
    <Modal title="Add narration" open={choosing} onClose={() => setChoosing(false)}>
      <p>Choose a recording for this scene. You can add a different recording to each scene.</p>
      <div className="pg-row">
        <Button onClick={() => { setChoosing(false); audio.upload(); }}><Upload size={16} />Upload audio</Button>
        <Button variant="primary" onClick={() => { setChoosing(false); audio.record(); }}><Mic size={16} />Record your voice</Button>
      </div>
    </Modal>
    {audio.dialogs}
  </section>;
}

function SceneBlock({ scene, index, cursors }: { scene: Scene; index: number; cursors: Cursors }) {
  const { state, scene: current, element, project, live, avatars, openTool, problems, fix } = useEditor(); const stub = useStub();
  const avatar = avatars.find((a) => a.id === scene.avatarId); const photo = useAssetUrl(avatar?.photoAssetId); const n = index + 1;
  const row = useRef<HTMLLIElement>(null); const here = current.id === scene.id;
  // Choosing a scene in the strip or while playing brings its words into view.
  useEffect(() => { if (here) row.current?.scrollIntoView({ block: 'nearest' }); }, [here]);
  const audio = useSceneAudio(scene); const words = useTimedWords(live.scenes[index] ?? scene);
  const select = () => { if (current.id !== scene.id) state.select(scene.id); };
  const issues = (problems.get(scene.id) ?? []).filter((p) => p.code !== 'no-script');
  const timed = current.id === scene.id && element && words.length ? element : null; const label = `Script for scene ${n}`; const empty = !scene.script && !scene.audioAssetId;
  const edit = (at: number) => { state.select(scene.id); cursors.current.set(scene.id, at); putCursor(scene.id, at); };
  const warnings = issues.map((p) => <button key={p.code} type="button" className="ed-issue" title={p.message} onClick={() => fix(p, scene.id)}><TriangleAlert size={12} />{PROBLEM_LABEL[p.code]}. <u>Fix</u></button>);
  return <li ref={row} className={`ed-scene ${here ? 'on' : ''}`} aria-label={`Scene ${n}`} onPointerDown={select} onFocus={select}>
    <div className="ed-who">
      <button type="button" className="ed-face" aria-label={avatar ? `Avatar of scene ${n}: ${avatar.name}. Change it` : `Choose an avatar for scene ${n}`} title={avatar ? avatar.name : 'Choose an avatar'} onClick={() => { state.select(scene.id); openTool('avatar', avatar ? null : 'replace'); }}><i>{photo ? <img src={photo} alt="" /> : <UserRound size={12} />}</i></button>
      <Popover menu label={`Scene ${n} options`} className="ed-more" width={210} trigger={<ChevronRight size={14} />}>{(close) => { const then = (job: () => void) => () => { close(); job(); }; return <>
        <MenuItem icon={<Upload size={15} />} onClick={then(audio.upload)}>Upload audio</MenuItem>
        <MenuItem icon={<Mic size={15} />} onClick={then(audio.record)}>Record your voice</MenuItem>
        <MenuItem icon={<SlidersHorizontal size={15} />} data-stub="studio-voice-director" onClick={then(() => stub('studio-voice-director'))}>Voice director</MenuItem>
        <MenuItem icon={<Plus size={15} />} onClick={then(() => addSceneAfter(state, scene.id))}>Add a scene below</MenuItem>
        <MenuItem icon={<Copy size={15} />} onClick={then(() => state.addScene(createScene(scene), scene.id))}>Duplicate</MenuItem>
        <MenuItem icon={<ArrowUp size={15} />} disabled={index === 0} onClick={then(() => state.moveScene(scene.id, -1))}>Move up</MenuItem>
        <MenuItem icon={<ArrowDown size={15} />} disabled={index === project.scenes.length - 1} onClick={then(() => state.moveScene(scene.id, 1))}>Move down</MenuItem>
        <MenuItem icon={<Trash2 size={15} />} danger disabled={project.scenes.length === 1} onClick={then(() => { state.removeScene(scene.id); toOptions(); })}>Delete</MenuItem>
      </>; }}</Popover>
    </div>
    <div className="ed-scene-body">
      {timed ? <TimedScript scene={scene} element={timed} words={words} label={label} onEdit={edit} />
        : <div className="ed-write"><GrowingText id={scriptId(scene.id)} className="ed-text" aria-label={label} dir="auto" placeholder={scene.audioAssetId ? 'Type what the recording says, for captions' : 'Type what the avatar should say'} value={scene.script}
          onSelect={(e) => { cursors.current.set(scene.id, e.currentTarget.selectionEnd); }} onChange={(e) => { cursors.current.set(scene.id, e.target.selectionEnd); state.updateScene(scene.id, { script: e.target.value }, { key: `script:${scene.id}`, caret: e.target.selectionEnd }); }} /><PencilLine size={16} aria-hidden="true" /></div>}
      {empty ? null : warnings}
      {empty ? <><div className="ed-start"><button type="button" onClick={audio.upload}><CloudUpload size={14} aria-hidden="true" />Upload audio</button><button type="button" onClick={() => { state.select(scene.id); openTool('ai', 'script'); }}><Sparkles size={14} aria-hidden="true" />Script writer</button></div>{warnings}</>
        : <div className="ed-scene-foot">{scene.audioAssetId ? <RecordingPill scene={scene} /> : <VoicePill scene={scene} />}<VoiceSettingsButton scene={scene} /></div>}
    </div>
    {audio.dialogs}
  </li>;
}
