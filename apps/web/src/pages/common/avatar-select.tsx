import type { Avatar } from '@openheygen/contracts';
import { hasConsent } from '@openheygen/studio-core';
import { MenuItem, Modal, Popover } from '@openheygen/ui-theme';
import { ChevronDown, Plus, ScanFace, UserRound } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { go } from '../../router.ts';
import { useAssetUrl, useCollection } from '../../services.tsx';
import { CreateAvatar } from '../avatars/create-avatar.tsx';
import { availableStarters, type Starter } from '../avatars/starters.ts';

function Portrait({ avatar }: { avatar?: Avatar }) {
  const url = useAssetUrl(avatar?.photoAssetId);
  return url ? <img src={url} alt="" /> : <UserRound size={16} aria-hidden="true" />;
}

export function AvatarSelect({ value, onChange, className = 'btn pg-chip pg-avatar-choice' }: {
  value: string; onChange: (id: string) => void; className?: string;
}) {
  const avatars = useCollection('avatars') ?? [];
  const [adding, setAdding] = useState<Starter | 'new' | null>(null);
  const choices = availableStarters(avatars);
  const selected = avatars.find((a) => a.id === value && hasConsent(a));
  return <>
    <Popover menu label={`Avatar: ${selected?.name ?? 'choose later'}`} className={className} width={286}
      trigger={<><Portrait avatar={selected} /><span>{selected?.name ?? 'Avatar'}</span><ChevronDown size={14} /></>}>
      {(close) => <>
        <MenuItem checked={!selected} icon={<UserRound size={18} />} hint="Pick a presenter in Studio" onClick={() => { onChange(''); close(); }}>Choose later</MenuItem>
        {avatars.map((a) => <MenuItem key={a.id} checked={selected?.id === a.id} disabled={!hasConsent(a)}
          hint={!hasConsent(a) ? 'Confirm permission in Avatars' : undefined} icon={<Portrait avatar={a} />}
          onClick={() => { onChange(a.id); close(); }}>{a.name}</MenuItem>)}
        {choices.length > 0 && <>
          <hr />
          <div className="pg-menu-label">AI-generated presenters</div>
          {choices.map((person) => <MenuItem key={person.id} icon={<img src={person.photo} alt="" />}
            onClick={() => { close(); setAdding(person); }}>{person.name}</MenuItem>)}
        </>}
        <hr />
        <MenuItem icon={<Plus size={18} />} onClick={() => { close(); setAdding('new'); }}>Create an avatar</MenuItem>
        {avatars.length > 0 && <MenuItem icon={<ScanFace size={18} />} onClick={() => { close(); go('avatars'); }}>Manage avatars</MenuItem>}
      </>}
    </Popover>
    {adding && createPortal(<Modal title="Create an avatar" open onClose={() => setAdding(null)} width={1012} bare>
      <CreateAvatar initial={adding === 'new' ? undefined : adding} saveLabel="Save and use avatar" onSaved={(avatar) => { onChange(avatar.id); setAdding(null); }} />
    </Modal>, document.body)}
  </>;
}
