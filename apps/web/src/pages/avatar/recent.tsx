import type { Project } from '@openheygen/contracts';
import { relativeTime } from '../common/format.ts';
import { SceneThumb } from '../common/scene-thumb.tsx';

export function RecentCard({ project }: { project: Project }) {
  return <li><a className="av-card-link" href={`#/studio/${project.id}`} aria-label={`Open ${project.title}`}><span><SceneThumb project={project} /></span><b title={project.title}>{project.title}</b><small>{relativeTime(project.updatedAt)}</small></a></li>;
}
