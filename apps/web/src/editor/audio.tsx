/** Use a recording instead of a generated voice: upload a file or record here. */
import type { Asset, Consent, Scene } from '@openheygen/contracts';
import { decodeAudio, encodeWav, hasConsent } from '@openheygen/studio-core';
import { Button, IconButton, Modal, Notice } from '@openheygen/ui-theme';
import { AudioLines, Mic, Pause, Play, Square, Trash2, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ConsentFields, consentFrom, NO_CONSENT } from '../pages/avatars/consent.tsx';
import { messageOf, useTask } from '../pages/common/use-task.ts';
import { useApp, useCollection } from '../services.tsx';
import { useEditor } from './context.tsx';
import { clock } from './geometry.ts';
import { playSound, stopSound, usePlaying } from './sound.ts';

const MAX_MB = 100;
export async function checkAudio(file: File): Promise<void> {
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`${file.name} is over ${MAX_MB} MB. Choose a shorter or smaller file.`);
  const ok = await decodeAudio(file).then((a) => a.durationSec > 0, () => false);
  if (!ok) throw new Error(`${file.name} could not be read as audio. Use an MP3, WAV or M4A file.`);
}

/** A cloned or borrowed voice can harm someone as much as a borrowed face, so both need an answer first. */
function VoiceConsent({ name, action, onAgree }: { name: string; action: string; onAgree: (consent: Consent) => Promise<void> }) {
  const [draft, setDraft] = useState(NO_CONSENT); const task = useTask(); const consent = consentFrom(draft);
  return <form className="pg-form" onSubmit={(e) => { e.preventDefault(); if (consent) void task.run(() => onAgree(consent)); }}>
    <p className="muted">{name}</p>
    <ConsentFields subject="voice" value={draft} onChange={setDraft} />
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    <Button type="submit" variant="primary" disabled={!consent || task.busy}>{action}</Button>
  </form>;
}

/** Two buttons in the script panel lead here, so the file picker and the windows are shared. */
export function useSceneAudio(scene: Scene): { upload(): void; record(): void; dialogs: ReactNode } {
  const { store, toast } = useApp(); const { state } = useEditor(); const [recording, setRecording] = useState(false); const [ready, setReady] = useState<{ name: string; blob: Blob } | null>(null); const input = useRef<HTMLInputElement>(null);
  const attach = async (consent: Consent) => {
    if (!ready) return;
    const asset = await store.addAsset({ kind: 'audio', ...ready }); await store.assets.put({ ...asset, consent });
    state.updateScene(scene.id, { audioAssetId: asset.id }); setReady(null);
  };
  return { upload: () => input.current?.click(), record: () => setRecording(true), dialogs: <>
    <input ref={input} type="file" accept="audio/*" hidden aria-label="Upload audio" onChange={(e) => {
      const file = e.target.files?.[0]; e.target.value = '';
      if (file) checkAudio(file).then(() => setReady({ name: file.name, blob: file })).catch((x: unknown) => toast(messageOf(x)));
    }} />
    <Modal title="Record your voice" open={recording} onClose={() => setRecording(false)}><Recorder script={scene.script} onUse={async (blob) => { setRecording(false); setReady({ name: 'Recording', blob }); }} /></Modal>
    <Modal title="Before you use this recording" open={ready !== null} onClose={() => setReady(null)}><VoiceConsent name={ready?.name ?? ''} action="Use this recording" onAgree={attach} /></Modal>
  </> };
}

/** Shown in place of the voice when a scene uses a recording. */
export function RecordingPill({ scene }: { scene: Scene }) {
  const { state } = useEditor(); const { store, toast } = useApp(); const asset = useCollection('assets')?.find((a) => a.id === scene.audioAssetId); const [asking, setAsking] = useState(false);
  const key = `recording:${scene.id}`; const playing = usePlaying(key); const name = asset?.name ?? 'Recording';
  return <span className="ed-pill">
    <span className="ed-pill-name" title={`${name}. The script is used only for captions.`}><AudioLines size={12} aria-hidden="true" /> {name}</span>
    <button type="button" className="ed-mini" disabled={!asset} aria-label={playing ? 'Stop the recording' : 'Play the recording'} onClick={() => (playing ? stopSound() : asset && void playSound(key, asset.blob).catch((e: unknown) => toast(messageOf(e))))}>{playing ? <Pause size={13} /> : <Play size={13} />}</button>
    {asset && !hasConsent(asset) ? <button type="button" className="ed-mini ed-bad" aria-label="Confirm whose voice this is" title="Confirm whose voice this is before you use it" onClick={() => setAsking(true)}><TriangleAlert size={13} /></button> : null}
    <button type="button" className="ed-mini" aria-label="Remove the recording" title="Remove the recording and use a generated voice" onClick={() => { stopSound(); state.updateScene(scene.id, { audioAssetId: null }); }}><Trash2 size={12} /></button>
    <Modal title="Whose voice is this?" open={asking} onClose={() => setAsking(false)}><VoiceConsent name={name} action="Confirm" onAgree={async (consent) => { await store.assets.put({ ...(asset as Asset), consent }); setAsking(false); }} /></Modal>
  </span>;
}

type Phase = { kind: 'idle' } | { kind: 'recording'; since: number } | { kind: 'done'; blob: Blob; seconds: number };
function micError(e: unknown): string {
  const name = e instanceof DOMException ? e.name : '';
  if (name === 'NotAllowedError') return 'The microphone is blocked. Allow it in your browser settings for this site, then try again.';
  if (name === 'NotFoundError') return 'No microphone was found. Connect one, then try again.';
  if (name === 'NotReadableError') return 'Another app is using the microphone. Close it, then try again.';
  return messageOf(e);
}
function Recorder({ script, onUse }: { script: string; onUse: (blob: Blob) => Promise<void> }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' }); const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [now, setNow] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null); const open = useRef(true); const playing = usePlaying('recorder');
  const release = () => { recorder.current?.stream.getTracks().forEach((t) => t.stop()); recorder.current = null; };
  useEffect(() => { open.current = true; return () => { open.current = false; release(); stopSound(); }; }, []);
  useEffect(() => { if (phase.kind !== 'recording') return; const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, [phase.kind]);

  const start = async () => {
    setError(null); stopSound(); setBusy(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('This browser cannot record audio. Upload a file instead.');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!open.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      const r = recorder.current = new MediaRecorder(stream); const parts: Blob[] = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = async () => {
        release(); if (!open.current) return;
        // WAV is read by every AI source and has a known length. Browser recordings have neither.
        try { const audio = await decodeAudio(new Blob(parts, { type: r.mimeType })); setPhase({ kind: 'done', blob: encodeWav(audio), seconds: audio.durationSec }); }
        catch { setPhase({ kind: 'idle' }); setError('The recording was empty or could not be read. Check your microphone, then record again.'); }
      };
      r.start(); const since = Date.now(); setNow(since); setPhase({ kind: 'recording', since });
    } catch (e) { release(); setError(micError(e)); } finally { setBusy(false); }
  };
  return <>
    {script.trim() ? <blockquote className="ed-read">{script}</blockquote> : <p className="muted">Tip: write your script first, so you can read it here while you record.</p>}
    {error ? <Notice tone="danger">{error}</Notice> : null}
    <p className="ed-clock" role="timer">{clock(phase.kind === 'recording' ? (now - phase.since) / 1000 : phase.kind === 'done' ? phase.seconds : 0)}</p>
    <div className="ed-row">
      {phase.kind === 'recording' ? <Button variant="primary" onClick={() => recorder.current?.stop()}><Square size={15} />Stop</Button>
        : <Button variant={phase.kind === 'idle' ? 'primary' : 'default'} disabled={busy} onClick={() => void start()}><Mic size={15} />{phase.kind === 'done' ? 'Record again' : 'Start recording'}</Button>}
      {phase.kind === 'done' ? <>
        <IconButton outlined label={playing ? 'Stop' : 'Play the recording'} onClick={() => (playing ? stopSound() : void playSound('recorder', phase.blob).catch((e: unknown) => setError(messageOf(e))))}>{playing ? <Pause size={16} /> : <Play size={16} />}</IconButton>
        <Button variant="primary" disabled={busy} onClick={() => { setBusy(true); onUse(phase.blob).catch((e: unknown) => { setError(messageOf(e)); setBusy(false); }); }}>Use recording</Button>
      </> : null}
    </div>
    <p className="small muted">The recording stays in this browser until you generate. It is then sent to the AI source that animates the photo, if you chose one.</p>
  </>;
}
