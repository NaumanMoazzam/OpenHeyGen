import { useCollection } from '../../services.tsx';
import { useEditor } from '../context.tsx';
import { KitDots } from '../controls.tsx';

export default function BrandPanel() {
  const { state, project, openTool } = useEditor(); const kits = useCollection('brandKits'); const kit = kits?.find((k) => k.id === project.brandKitId);
  const use = (brandKitId: string | null) => state.update((p) => (p.brandKitId === brandKitId ? p : { ...p, brandKitId }));
  return <>
    {kits?.length ? <div className="ed-cards" role="group" aria-label="Brand system">
      <button type="button" className="ed-kitcard" aria-pressed={!kit} onClick={() => use(null)}><span>No brand system</span></button>
      {kits.map((k) => <button key={k.id} type="button" className="ed-kitcard" aria-pressed={k.id === kit?.id} onClick={() => use(k.id)}><KitDots kit={k} /><span>{k.name}</span></button>)}
    </div> : kits ? <p className="small muted">You have no brand systems yet. Save your colours and logo once, then use them in every video.</p> : null}
    {kit ? <p className="small muted">Its colours are in every colour picker{kit.logoAssetId ? <>, and its logo is in <button type="button" className="ed-link" onClick={() => openTool('elements')}>Elements</button></> : null}.</p> : null}
    <a className="btn btn-block" href="#/brand">{kits?.length ? 'Manage brand systems' : 'Create a brand system'}</a>
  </>;
}
