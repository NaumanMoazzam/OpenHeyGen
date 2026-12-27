import type { Avatar } from '@openheygen/contracts';
import { Modal } from '@openheygen/ui-theme';
import { Plus, TriangleAlert, X } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useAssetUrl } from '../../services.tsx';
import { CreateAvatar } from '../avatars/create-avatar.tsx';

function Face({ avatar }: { avatar: Avatar }) { const url = useAssetUrl(avatar.photoAssetId); return url ? <img src={url} alt="" /> : null; }

export type AvatarWindow = 'pick' | 'new';
/** The plus tile and, beside it, the avatar the video starts with. */
export function AvatarTiles({ avatars, chosen, onOpen, onRemove }: { avatars: Avatar[] | undefined; chosen: Avatar | null; onOpen: (w: AvatarWindow) => void; onRemove: () => void }) {
  return <div className="av-tiles">
    <button type="button" className="av-add" aria-label={avatars?.length ? 'Choose an avatar' : 'Add an avatar'} title={avatars?.length ? 'Choose an avatar' : 'Add an avatar'} aria-haspopup="dialog" onClick={() => onOpen(avatars?.length ? 'pick' : 'new')}><Plus size={20} aria-hidden="true" /></button>
    {chosen ? <div className="av-face" title={chosen.name}><Face avatar={chosen} /><span className="sr-only">{chosen.name} is the avatar</span><button type="button" aria-label={`Remove ${chosen.name}`} title="Remove" onClick={onRemove}><X size={10} strokeWidth={3} aria-hidden="true" /></button></div> : null}</div>;
}
/** The windows behind the tiles. A new avatar is a form of its own, so these must stay outside the form with the tiles. */
export function AvatarWindows({ avatars, chosen, open, onOpen, onPick }: { avatars: Avatar[] | undefined; chosen: Avatar | null; open: AvatarWindow | null; onOpen: Dispatch<SetStateAction<AvatarWindow | null>>; onPick: (id: string) => void }) {
  const pick = (id: string) => { onPick(id); onOpen(null); }; 
  // Closing one can report itself after the next one is open.
  const closed = (w: AvatarWindow) => () => onOpen((now) => (now === w ? null : now));
  return <><Modal title="Choose an avatar" open={open === 'pick'} onClose={closed('pick')} width={640}>
      <ul className="av-choose"><li><button type="button" onClick={() => onOpen('new')}><i><Plus size={24} aria-hidden="true" /></i><b>New avatar</b></button></li>
        {avatars?.map((a) => { const allowed = Boolean(a.consent.attestedAt); return <li key={a.id}><button type="button" aria-pressed={a.id === chosen?.id} disabled={!allowed} onClick={() => pick(a.id)}><i><Face avatar={a} />{allowed ? null : <TriangleAlert size={18} aria-hidden="true" />}</i><b title={a.name}>{a.name}</b>{allowed ? null : <small>Needs confirmation</small>}</button></li>; })}</ul>
      {avatars?.some((a) => !a.consent.attestedAt) ? <p className="small muted">Avatars with a warning sign need your confirmation first. <a href="#/avatars">Open Avatars</a></p> : null}
    </Modal>
    <Modal title="New avatar" open={open === 'new'} onClose={closed('new')} width={1012} bare><CreateAvatar onSaved={(a) => pick(a.id)} /></Modal>
  </>;
}
