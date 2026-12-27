import type { Avatar } from '@openheygen/contracts';
import { Chip, EmptyState, Modal, Notice } from '@openheygen/ui-theme';
import { ArrowLeft, Clapperboard, ImagePlus, Pencil, Plus, ScanFace, Shirt, ShieldCheck, Sparkles, Trash2, Video } from 'lucide-react';
import { useState } from 'react';
import { go, useRoute } from '../router.ts';
import { useApp, useCollection, useProjects } from '../services.tsx';
import { StubButton, useStub } from '../stubs/ui.tsx';
import { Confirm, Photo } from './avatars/confirm.tsx';
import { BASIS } from './avatars/consent.tsx';
import { CreateAvatar, type FirstVideo } from './avatars/create-avatar.tsx';
import { Guide } from './avatars/guide.tsx';
import { Pop } from './avatars/pop.tsx';
import { PillTabs, Sheet, useTitle } from './avatars/sheet.tsx';
import { CardMenu } from './common/card-menu.tsx';
import { plural } from './common/format.ts';
import { draftProject, openNew, removeUnusedAssets } from './common/projects.ts';
import { parseScript } from './common/script-text.ts';
import { Loading, RenameForm, SearchBox } from './common/ui.tsx';
import { useUndo } from './common/undo.tsx';
import { useTask } from './common/use-task.ts';

/** With no avatars yet, or when asked for, this is the page that makes one. Otherwise it lists them. */
export default function Avatars() {
  const { store } = useApp(); const avatars = useCollection('avatars'); const wanted = useRoute().query.get('new'); const undo = useUndo();
  const start = (a: Avatar, { script, voice }: FirstVideo) => openNew(store, draftProject({ title: `Video with ${a.name}`, avatarId: a.id, voice, scripts: parseScript(script) }));
  return <>{!wanted && !avatars ? <Loading /> : wanted || !avatars?.length
    ? <Create key={wanted} listed={Boolean(avatars?.length)} startsVideo={wanted === 'video'} begin={wanted === 'generate' ? 'generate' : 'first'} onSaved={(a, first) => { if (wanted === 'video' || first.script || first.voice) return start(a, first); go('avatars'); }} />
    : <List avatars={avatars} onStart={(a) => start(a, { script: '', voice: null })} offerUndo={undo.offer} />}{undo.bar}</>;
}
function Create({ listed, ...rest }: { listed: boolean; startsVideo: boolean; begin: 'first' | 'generate'; onSaved: (a: Avatar, first: FirstVideo) => void | Promise<void> }) {
  useTitle('New avatar');
  return <div className="mk-page">{listed ? <a className="mk-leave" href="#/avatars"><ArrowLeft size={16} aria-hidden="true" />Back to avatars</a> : null}<h1 className="sr-only">New avatar</h1><CreateAvatar withScript {...rest} /></div>;
}
function List({ avatars, onStart, offerUndo }: { avatars: Avatar[]; onStart: (a: Avatar) => Promise<void>; offerUndo: ReturnType<typeof useUndo>['offer'] }) {
  const { store } = useApp(); const projects = useProjects(); const stub = useStub();
  const [tab, setTab] = useState<'mine' | 'how'>('mine'); const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState<Avatar | null>(null); const [renaming, setRenaming] = useState<string | null>(null);
  const task = useTask(); const text = query.trim().toLowerCase(); const shown = avatars.filter((a) => a.name.toLowerCase().includes(text));
  const pick = (a: Avatar) => { if (a.consent.attestedAt) void task.run(() => onStart(a)); else setConfirming(a); };
  const remove = (a: Avatar) => task.run(async () => {
    const uses = projects?.filter((p) => p.scenes.some((s) => s.avatarId === a.id)).length ?? 0;
    await store.avatars.remove(a.id);
    offerUndo({ label: `Deleted "${a.name}"${uses ? `. ${plural(uses, 'project')} used it and will need another avatar` : ''}`, key: a.id, undo: () => store.avatars.put(a), finish: () => removeUnusedAssets(store, [a.photoAssetId]) });
  });
  return <Sheet title="Avatars" intro="Choose an avatar to start a new video with it.">
    <div className="ppl-bar"><PillTabs label="Show" value={tab} onChange={setTab} options={[{ value: 'mine', label: 'My avatars' }, { value: 'how', label: 'How it works' }]} />
      {tab === 'mine' ? <SearchBox label="Search avatars" value={query} onChange={setQuery} /> : null}
      <Pop label="New avatar" className="ppl-pill" trigger={<><Plus size={16} aria-hidden="true" />New avatar</>}>{() => <div className="ppl-menu">
        <a href="#/avatars?new=1"><ImagePlus size={18} aria-hidden="true" />Upload a photo</a><a href="#/avatars?new=generate"><Sparkles size={18} aria-hidden="true" />Generate a person</a>
        <StubButton stub="avatar-from-video"><Video size={18} aria-hidden="true" />Learn from a video</StubButton></div>}</Pop></div>
    {task.error ? <Notice tone="danger">{task.error}</Notice> : null}
    {tab === 'how' ? <Guide /> : <ul className="ppl-grid">{text ? null : <li className="ppl-new"><a href="#/avatars?new=1"><i><Plus size={24} aria-hidden="true" /></i><span>Add an avatar</span></a></li>}
      {text && !shown.length ? <li className="ppl-fill"><EmptyState icon={<ScanFace />} title="No avatars match">Try another name.</EmptyState></li> : shown.map((a) => { const confirmed = Boolean(a.consent.attestedAt); return <li key={a.id} data-key={a.id} className="ppl-card">
        <button type="button" className="ppl-photo" aria-label={confirmed ? `New video with ${a.name}` : `Confirm permission for ${a.name}`} onClick={() => pick(a)}><Photo avatar={a} /></button>
        <div className="ppl-name">{renaming === a.id ? <RenameForm label="Avatar name" value={a.name} onCancel={() => setRenaming(null)} onSave={(name) => void task.run(async () => { await store.avatars.put({ ...a, name }); setRenaming(null); })} /> : <b title={a.name}>{a.name}</b>}
          {confirmed ? <small>{BASIS[a.consent.basis].label}</small> : <Chip tone="warn">Needs confirmation</Chip>}</div>
        <CardMenu name={a.name} className="ppl-more" actions={[
          confirmed ? { label: 'New video', icon: Clapperboard, onSelect: () => pick(a) } : { label: 'Confirm permission', icon: ShieldCheck, onSelect: () => pick(a) },
          { label: 'Rename', icon: Pencil, onSelect: () => setRenaming(a.id) },
          { label: 'Add a look', icon: Shirt, onSelect: () => stub('avatar-look') },
          { label: 'Delete', icon: Trash2, danger: true, onSelect: () => void remove(a) },
        ]} />
      </li>; })}</ul>}
    <Modal title="Confirm permission" open={confirming !== null} onClose={() => setConfirming(null)} width={1012} bare>{confirming ? <Confirm key={confirming.id} avatar={confirming} onDone={() => setConfirming(null)} /> : null}</Modal>
  </Sheet>;
}
