import type { ExportedVideo } from '@openheygen/contracts';
import type { StudioStore } from '@openheygen/studio-core';
import { download, fileName } from '../common/format.ts';

export const extension = (mime: string) => (mime.includes('mp4') ? 'mp4' : mime.includes('webm') ? 'webm' : 'video');
export async function saveVideo(store: StudioStore, v: ExportedVideo): Promise<void> {
  const asset = await store.assets.get(v.assetId);
  if (!asset) throw new Error('This video file is no longer in the browser. Open its project and export it again.');
  download(asset.blob, fileName(v.title, extension(v.mimeType)));
}
