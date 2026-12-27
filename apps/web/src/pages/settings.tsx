import type { Stage } from '@openheygen/contracts';
import { BRAND, Notice, Segmented } from '@openheygen/ui-theme';
import { MonitorUp } from 'lucide-react';
import { useEffect } from 'react';
import { useRoute } from '../router.ts';
import { useApp } from '../services.tsx';
import { STAGE_NAMES } from './common/sources.tsx';
import { Page } from './common/ui.tsx';
import { DangerZone } from './settings/danger-zone.tsx';
import { StageCard, StageSection } from './settings/stage-section.tsx';
import './settings/settings.css';

const STAGES = Object.keys(STAGE_NAMES) as Stage[];
export default function Settings() {
  const { providers, settings, updateSettings } = useApp();
  const wanted = useRoute().query.get('stage');
  useEffect(() => { if (wanted) document.getElementById(`stage-${wanted}`)?.scrollIntoView({ block: 'start' }); }, [wanted]);
  // A source used for several jobs shows its key fields once, at the first of them.
  const firstUse = new Map<string, Stage>();
  for (const s of STAGES) { const id = settings.sources[s]; if (id && !firstUse.has(id)) firstUse.set(id, s); }
  const animator = providers.find((p) => p.manifest.id === settings.sources['talking-photo'])?.talkingPhoto;
  return <Page title="AI sources" intro="Choose what does each job. Nothing is chosen for you, and nothing switches on its own.">
    <Notice>There is no server behind this page. Requests go straight from your browser to the source you choose, using your own key or your own computer.</Notice>
    {STAGES.map((s) => <StageSection key={s} stage={s} keysShownIn={firstUse.get(settings.sources[s] ?? '') ?? s} />)}
    <StageCard slim id="resolution" icon={MonitorUp} title="Animation resolution" about="Higher looks sharper, takes longer and usually costs more. Scenes you already animated stay as they are until you generate them again.">
      <Segmented label="Animation resolution" value={settings.resolution} onChange={(resolution) => updateSettings({ resolution })} options={[{ value: '480p', label: '480p' }, { value: '720p', label: '720p' }]} />
      {animator && !animator.resolutions.includes(settings.resolution) ? <Notice tone="warn">Your animation source does not offer {settings.resolution}. Choose {animator.resolutions.join(' or ')}.</Notice> : null}</StageCard>
    <DangerZone />
    <p className="small muted">{BRAND.name} is an independent open-source project. It is not made, sponsored or approved by any AI source or video service named here. Their names belong to them. <a href="third-party-notices.txt" target="_blank" rel="noopener">Licences of included software</a></p>
  </Page>;
}
