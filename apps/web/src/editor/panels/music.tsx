import type { Asset } from '@openheygen/contracts';
import { isGeneratedAsset } from '@openheygen/studio-core';
import { Button, Slider } from '@openheygen/ui-theme';
import { Music2, Pause, Play, Trash2 } from 'lucide-react';
import { messageOf } from '../../pages/common/use-task.ts';
import { useApp } from '../../services.tsx';
import { checkAudio } from '../audio.tsx';
import { FileButton, percent } from '../controls.tsx';
import { useEditor } from '../context.tsx';
import { clock } from '../geometry.ts';
import { playSound, stopSound, usePlaying } from '../sound.ts';

export default function MusicPanel() {
  const { store } = useApp(); const { state, project, assets } = useEditor(); const { music } = project;
  // Voices stay out, whether they were generated or recorded.
  const spoken = new Set(project.scenes.map((s) => s.audioAssetId)); const tracks = assets?.filter((a) => a.id === music?.assetId || (a.kind === 'audio' && !a.consent && !a.ownerId && !isGeneratedAsset(a) && !spoken.has(a.id)));
  const use = ({ id, name }: Asset) => state.update((p) => ({ ...p, music: { assetId: id, name, volume: p.music?.volume ?? 0.3 } }));
  const add = async ([file]: File[]) => { await checkAudio(file!); use(await store.addAsset({ kind: 'audio', name: file!.name, blob: file! })); };
  return <>
    <FileButton accept="audio/*" icon={<Music2 size={16} />} onFiles={add}>Upload music</FileButton>
    {tracks?.length ? <ul className="ed-tracks">{tracks.map((a) => <Track key={a.id} asset={a} chosen={a.id === music?.assetId} volume={music?.volume ?? 0.3} onUse={() => use(a)} />)}</ul> : null}
    {music ? <div className="ed-stack">
      {tracks && !tracks.some((a) => a.id === music.assetId) ? <p className="small ed-bad">{music.name} is no longer in this browser. Upload it again, or remove it.</p> : null}
      <Slider label="Volume" min={0} max={1} step={0.05} value={music.volume} format={percent} onChange={(volume) => state.update((p) => (p.music ? { ...p, music: { ...p.music, volume } } : p), { key: 'music' })} />
      <Button block className="btn-danger" onClick={() => { stopSound(); state.update((p) => ({ ...p, music: null })); }}><Trash2 size={15} />Remove music</Button>
    </div> : null}
    <p className="small muted">Music plays under the whole video, repeats if it is short, and gets quieter while someone speaks.</p>
    <p className="small muted">There is no music library here. Use music you made or have the right to use.</p>
  </>;
}
function Track({ asset, chosen, volume, onUse }: { asset: Asset; chosen: boolean; volume: number; onUse: () => void }) {
  const { toast } = useApp(); const key = `music:${asset.id}`; const playing = usePlaying(key);
  return <li className={chosen ? 'on' : ''}>
    <button type="button" className="ed-mini" aria-label={playing ? `Stop ${asset.name}` : `Play ${asset.name}`} title={playing ? 'Stop' : 'Play'} onClick={() => (playing ? stopSound() : void playSound(key, asset.blob, volume).catch((e: unknown) => toast(messageOf(e))))}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
    <button type="button" className="ed-track" aria-pressed={chosen} title={chosen ? 'This is the music of the video' : 'Use this music'} onClick={onUse}><b>{asset.name}</b><span>{asset.durationSec ? clock(asset.durationSec) : 'Length unknown'}{chosen ? ', in use' : ''}</span></button>
  </li>;
}
