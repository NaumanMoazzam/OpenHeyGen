import { ChevronRight } from 'lucide-react';
import { useProjects } from '../services.tsx';
import { Composer } from './avatar/composer.tsx';
import { RecentCard } from './avatar/recent.tsx';
import { EmptyArt } from './avatars/art.tsx';
import { useTitle } from './avatars/sheet.tsx';
import { Loading } from './common/ui.tsx';
import './avatar/avatar.css';

const RECENT = 3;
export default function AvatarPage() {
  const projects = useProjects(); useTitle('Avatar');
  const recent = projects && [...projects].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, RECENT);
  return <div className="av">
    <h1>What should your avatar say?</h1>
    <Composer />
    <section><header><h2>Recent creations</h2><a href="#/projects">All projects<ChevronRight size={14} aria-hidden="true" /></a></header>
      <div className="av-recent">{!recent ? <Loading /> : recent.length ? <ul>{recent.map((p) => <RecentCard key={p.id} project={p} />)}</ul>
        : <div className="av-none"><EmptyArt /><b>No projects here yet</b><p>Videos you start above are kept here, in this browser.</p></div>}</div></section>
  </div>;
}
