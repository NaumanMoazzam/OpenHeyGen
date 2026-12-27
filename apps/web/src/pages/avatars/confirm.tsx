import type { Avatar } from '@openheygen/contracts';
import { Notice } from '@openheygen/ui-theme';
import { useState } from 'react';
import { useApp, useAssetUrl } from '../../services.tsx';
import { useTask } from '../common/use-task.ts';
import { ConsentFields, consentFrom, NO_CONSENT } from './consent.tsx';

export function Photo({ avatar }: { avatar: Avatar }) {
  const url = useAssetUrl(avatar.photoAssetId);
  return url ? <img src={url} alt="" /> : null;
}
/** For avatars that came from a project file. Consent never travels with a file. */
export function Confirm({ avatar, onDone }: { avatar: Avatar; onDone: () => void }) {
  const { store } = useApp(); const [draft, setDraft] = useState(NO_CONSENT); const task = useTask();
  const consent = consentFrom(draft);
  return <div className="mk"><form className="mk-in" onSubmit={(e) => { e.preventDefault(); if (consent) void task.run(async () => { await store.avatars.put({ ...avatar, consent }); onDone(); }); }}>
    <div className="mk-pic"><Photo avatar={avatar} /></div>
    <div className="mk-form"><h2>Permission<em>for {avatar.name}</em></h2>
      <p>This photo came from an imported project. It cannot be animated until you confirm that you may use it.</p>
      <div className="mk-card mk-who"><ConsentFields value={draft} onChange={setDraft} /></div>
      {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
      <button type="submit" className="mk-go" disabled={!consent || task.busy}>Confirm</button></div>
  </form></div>;
}
