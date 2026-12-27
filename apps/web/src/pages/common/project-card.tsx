import type { Project } from '@openheygen/contracts';
import { Pencil } from 'lucide-react';
import type { DragEvent, ReactNode } from 'react';
import { AI_LABEL } from '@openheygen/studio-core';
import { relativeTime } from './format.ts';
import { SceneThumb } from './scene-thumb.tsx';
import './cards.css';

interface CardProps {
  /** Its id, so that the focus can find it. */ itemKey: string; name: string; art: ReactNode; /** Where the picture leads. Without it the card cannot be opened. */ href?: string; open?: ReactNode; tag?: ReactNode; meta: ReactNode;
  /** Replaces the name, for renaming. */ title?: ReactNode; /** The menu, at the top right of the picture. */ menu?: ReactNode;
  picked?: boolean; onPick?: () => void; onDragStart?: (e: DragEvent) => void; children?: ReactNode;
}
/** A picture with a name under it. On hover it shows a tick box, a round open button and its menu; a touch screen always shows them. */
export function LibraryCard({ itemKey, name, art, href, open, tag, meta, title, menu, picked, onPick, onDragStart, children }: CardProps) {
  return <li data-key={itemKey} className={`lc ${picked ? 'lc-on' : ''}`} draggable={onDragStart ? true : undefined} onDragStart={onDragStart}>
    <div className="lc-art">{href ? <a href={href} aria-label={`Open ${name}`} draggable={false}>{art}<i className="lc-open" aria-hidden="true">{open ?? <Pencil size={18} />}</i></a> : <span>{art}</span>}
      {tag ? <span className="lc-tag">{tag}</span> : null}
      {onPick ? <label className="lc-pick"><input type="checkbox" checked={picked ?? false} onChange={onPick} aria-label={`Select ${name}`} /></label> : null}{menu}</div>
    {title ?? (href ? <a className="lc-name" href={href} tabIndex={-1} draggable={false} title={name}>{name}</a> : <span className="lc-name" title={name}>{name}</span>)}
    <p className="lc-meta">{meta}</p>{children}
  </li>;
}
export function ProjectCard({ project, ready, openable = true, meta, ...rest }: { project: Project; ready?: boolean; openable?: boolean } & Omit<CardProps, 'itemKey' | 'name' | 'art' | 'href' | 'tag' | 'meta'> & { meta?: ReactNode }) {
  const wide = project.aspect === '16:9';
  // Keep the status and disclosure legible beside small thumbnails, clear of the captions.
  const details = [ready === undefined ? null : ready ? 'Ready' : 'Draft', project.aiLabel !== false && AI_LABEL].filter(Boolean);
  return <LibraryCard itemKey={project.id} name={project.title} href={openable ? `#/studio/${project.id}` : undefined}
    art={<span className={wide ? 'lc-fill' : 'lc-fit'}><SceneThumb project={project} cropped /></span>}
    meta={<>{details.length ? <span className="lc-details">{details.join(' · ')}</span> : null}{meta ?? 'Edited ' + relativeTime(project.updatedAt)}</>}
    {...rest} />;
}
