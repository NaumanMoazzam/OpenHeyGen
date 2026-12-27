import type { Asset } from '@openheygen/contracts';
import { isGeneratedAsset } from '@openheygen/studio-core';
import { Button } from '@openheygen/ui-theme';
import { ImagePlus } from 'lucide-react';
import { useState } from 'react';
import { cleanPicture, PICTURE_TYPES } from '../../pages/common/photo.ts';
import { useApp, useAssetUrl, useCollection } from '../../services.tsx';
import { FileButton } from '../controls.tsx';
import { pictureBox, useEditor } from '../context.tsx';

export default function MediaPanel() {
  const { store } = useApp(); const { state, scene, element, project, avatars } = useEditor(); const swap = element?.type === 'image' ? element : null; const assets = useCollection('assets'); const [chosenId, setChosen] = useState<string | null>(null);
  // Avatar photos stay out: they were agreed to for the avatar, not as pictures to place in a video.
  const photos = new Set(avatars.map((a) => a.photoAssetId)); const pictures = assets?.filter((a) => a.kind === 'image' && !photos.has(a.id) && !isGeneratedAsset(a)); const chosen = pictures?.find((a) => a.id === chosenId);
  const upload = async (files: File[]) => { for (const f of files) { const asset = await store.addAsset({ kind: 'image', name: f.name, blob: await cleanPicture(f) }); setChosen(asset.id); } };
  return <>
    <FileButton multiple accept={PICTURE_TYPES.join(',')} icon={<ImagePlus size={16} />} onFiles={upload}>Upload pictures</FileButton>
    <p className="small muted">JPEG, PNG or WebP, up to 20 MB each. Pictures stay in this browser.</p>
    {pictures?.length ? <div className="ed-masonry">{pictures.map((a) => <Picture key={a.id} asset={a} chosen={a.id === chosenId} onPick={() => setChosen(a.id)} />)}</div> : pictures ? <p className="small muted">No pictures yet. Upload one to use it in a scene.</p> : null}
    {chosen ? <div className="ed-dock"><p className="ed-clip small">{chosen.name}</p>
      {swap && swap.assetId !== chosen.id ? <Button block variant="primary" onClick={() => { const { w, h } = pictureBox(project, chosen, swap.w); state.updateElement(scene.id, swap.id, { assetId: chosen.id, name: chosen.name.slice(0, 40), w, h, x: swap.x + (swap.w - w) / 2, y: swap.y + (swap.h - h) / 2 }); }}>Replace the selected picture</Button> : null}
      <Button block variant={swap && swap.assetId !== chosen.id ? 'default' : 'primary'} onClick={() => state.addElements(scene.id, [{ id: crypto.randomUUID(), type: 'image', name: chosen.name.slice(0, 40), assetId: chosen.id, from: 0, to: 1, ...pictureBox(project, chosen) }])}>Add to scene</Button>
      <Button block onClick={() => state.updateScene(scene.id, { background: { kind: 'image', assetId: chosen.id } })}>Use as background</Button></div> : null}
  </>;
}
function Picture({ asset, chosen, onPick }: { asset: Asset; chosen: boolean; onPick: () => void }) {
  const url = useAssetUrl(asset.id);
  return <button type="button" className="ed-picture" aria-pressed={chosen} aria-label={asset.name} title={asset.name} onClick={onPick}>{url ? <img src={url} alt="" width={asset.width} height={asset.height} /> : null}</button>;
}
