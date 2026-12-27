import type { BrandKit } from '@openheygen/contracts';
import { Notice } from '@openheygen/ui-theme';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { go, useRoute } from '../router.ts';
import { useApp, useAssetUrl, useCollection } from '../services.tsx';
import { StyleArt } from './brand/art.tsx';
import { copyKit } from './brand/kits.ts';
import { NewSystem } from './brand/new-system.tsx';
import { System } from './brand/system.tsx';
import { CardMenu } from './common/card-menu.tsx';
import { plural } from './common/format.ts';
import { removeUnusedAssets } from './common/projects.ts';
import { Loading, Page } from './common/ui.tsx';
import { useUndo } from './common/undo.tsx';
import { useTask } from './common/use-task.ts';
import './common/cards.css';
import './brand/brand.css';

/** brand = the list, brand/new = styles to start from, brand/<id> = one system. */
export default function Brand() { const { id } = useRoute(); return id === 'new' ? <NewSystem /> : id ? <System key={id} id={id} /> : <List />; }

function List() {
  const { store } = useApp(); const kits = useCollection('brandKits'); const undo = useUndo(); const task = useTask();
  const remove = (k: BrandKit) => task.run(async () => {
    await store.brandKits.remove(k.id);
    undo.offer({ label: `Deleted "${k.name}"`, key: k.id, undo: () => store.brandKits.put(k), finish: () => removeUnusedAssets(store, k.logoAssetId ? [k.logoAssetId] : []) });
  });
  return <Page title="Brand systems" className="pg-lib">
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {!kits ? <Loading /> : <ul className="bs-grid"><li><a className="bs-card bs-new" href="#/brand/new"><i><Plus size={20} aria-hidden="true" /></i>New brand system</a></li>
      {kits.map((k) => <li key={k.id} data-key={k.id}><Card kit={k} /><div className="bs-row"><div><h2 title={k.name}>{k.name}</h2><p>{plural(k.colors.length, 'colour')}, {k.logoAssetId ? 'with a logo' : 'no logo'}</p></div>
        <CardMenu name={k.name} actions={[{ label: 'Open', icon: Pencil, onSelect: () => go(`brand/${encodeURIComponent(k.id)}`) }, { label: 'Make a copy', icon: Copy, onSelect: () => void task.run(() => store.brandKits.put(copyKit(k))) }, { label: 'Delete', icon: Trash2, danger: true, onSelect: () => void remove(k) }]} /></div></li>)}</ul>}
    {kits && !kits.length ? <p className="muted">Save your colours and logo once, then pick them in the studio.</p> : null}
    {undo.bar}
  </Page>;
}
function Card({ kit }: { kit: BrandKit }) {
  const url = useAssetUrl(kit.logoAssetId);
  return <button type="button" className="bs-card" aria-label={`Open ${kit.name}`} onClick={() => go(`brand/${encodeURIComponent(kit.id)}`)}><StyleArt look="panel" name={kit.name} colors={kit.colors} />{url ? <img src={url} alt="" /> : null}</button>;
}
