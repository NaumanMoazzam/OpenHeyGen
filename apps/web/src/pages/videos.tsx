import type { ExportedVideo } from '@openheygen/contracts';
import { EmptyState, Notice } from '@openheygen/ui-theme';
import { Clapperboard, Download, Film, Play, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { go } from '../router.ts';
import { useApp, useAssetUrl, useCollection, useProjects } from '../services.tsx';
import { CardMenu } from './common/card-menu.tsx';
import { clock, relativeTime } from './common/format.ts';
import { LibraryCard } from './common/project-card.tsx';
import { removeUnusedAssets } from './common/projects.ts';
import { Loading, Page, SearchBox } from './common/ui.tsx';
import { useUndo } from './common/undo.tsx';
import { useTask } from './common/use-task.ts';
import { extension, saveVideo } from './videos/file.ts';

export default function Videos() {
  const { store } = useApp(); const videos = useCollection('exports'); const projects = useProjects();
  const [query, setQuery] = useState(''); const task = useTask(); const undo = useUndo();
  const remove = (v: ExportedVideo) => task.run(async () => {
    await store.exports.remove(v.id);
    undo.offer({ label: `Deleted "${v.title}"`, key: v.id, undo: () => store.exports.put(v), finish: () => removeUnusedAssets(store, [v.assetId]) });
  });
  const shown = videos?.filter((v) => v.title.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.createdAt - a.createdAt);
  return <Page title="Exported videos" className="pg-lib" beside={videos?.length ? <SearchBox label="Search videos" value={query} onChange={setQuery} /> : undefined}>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {!videos || !shown ? <Loading /> : !videos.length ? <EmptyState icon={<Film />} title="No videos yet" action={<a className="btn" href="#/projects">Go to projects</a>}>Open a project and export it. The finished video appears here.</EmptyState>
      : !shown.length ? <EmptyState icon={<Film />} title="No videos match">Try a different name.</EmptyState>
        : <ul className="lc-grid">{shown.map((v) => <LibraryCard key={v.id} itemKey={v.id} name={v.title} href={`#/watch/${encodeURIComponent(v.id)}`} open={<Play size={18} />} art={<Poster assetId={v.assetId} />} tag={clock(v.durationSec)} meta={`${relativeTime(v.createdAt)}, ${extension(v.mimeType).toUpperCase()}`}
          menu={<CardMenu name={v.title} actions={[
            { label: 'Play', icon: Play, onSelect: () => go(`watch/${encodeURIComponent(v.id)}`) }, { label: 'Download', icon: Download, onSelect: () => void task.run(() => saveVideo(store, v)) },
            ...(projects?.some((p) => p.id === v.projectId) ? [{ label: 'Open project', icon: Clapperboard, onSelect: () => go(`studio/${v.projectId}`) }] : []),
            { label: 'Delete', icon: Trash2, danger: true, onSelect: () => void remove(v) },
          ]} />} />)}</ul>}
    {videos?.length ? <p className="small muted">Videos are kept in this browser only, so download the ones you need.</p> : null}
    {undo.bar}
  </Page>;
}
function Poster({ assetId }: { assetId: string }) {
  const url = useAssetUrl(assetId);
  const preview = useCallback((video: HTMLVideoElement | null) => {
    if (!video || !url) return;
    video.src = url;
    // Stop an in-flight metadata request before useAssetUrl revokes the source.
    return () => {
      video.removeAttribute('src');
      video.load();
    };
  }, [url]);
  return url ? <video ref={preview} muted playsInline preload="metadata" tabIndex={-1} /> : null;
}
