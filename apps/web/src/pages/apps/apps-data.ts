/** Everything in the app library. An unfinished app still opens its page, which says what is missing. */
import type { ToolId } from '../../editor/tools.ts';
import type { ArtKind } from './art.tsx';

export type Group = 'create' | 'enhance' | 'edit' | 'interactive';
/** 'studio' opens a new project, with a tool beside it when one is named. 'script-file' opens the window that reads one. */
export type Target = { href: string } | { studio: ToolId | null } | 'script-file';
export interface AppItem { id: ArtKind; title: string; text: string; group: Group; /** Also shown under this filter. */ also?: Group; /** Only shown under the filter of its group, because the create menu has it too. */ extra?: true; isNew?: boolean; target: Target }
/** The marked word sits between the first two parts. The last part is the second line. */
export const groups: Array<{ id: Group; label: string; heading: [string, string, string, string] }> = [
  { id: 'create', label: 'Create', heading: ['Apps to ', 'create', ' a video', 'from wherever you begin.'] },
  { id: 'enhance', label: 'Enhance', heading: ['Apps to ', 'enhance', '', 'what you already have.'] },
  { id: 'edit', label: 'Edit', heading: ['Apps to ', 'edit', ', cut', 'and reuse your content'] },
  { id: 'interactive', label: 'Interactive', heading: ['Apps that ', 'answer', '', 'the people who watch.'] },
];
export const apps: AppItem[] = [
  { id: 'creative', title: 'Creative studio', text: 'One place to make clips, pictures, voices and music from a short description.', group: 'create', isNew: true, target: { href: '#/creative' } },
  { id: 'agent', title: 'Video agent', text: 'Describe an idea and let an agent plan the video.', group: 'create', target: { href: '#/agent' } },
  { id: 'podcast', title: 'Video podcast', text: 'A talk between two avatars, from a topic or script.', group: 'create', isNew: true, target: { href: '#/podcast' } },
  { id: 'slides', title: 'PPT/PDF to video', text: 'Turn a PowerPoint or PDF file into scenes.', group: 'create', target: { href: '#/slides' } },
  { id: 'cinematic', title: 'Cinematic shots', text: 'Your avatar in a new place, with a moving camera.', group: 'create', target: { href: '#/cinematic' } },
  { id: 'studio', title: 'AI studio', text: 'Build a video scene by scene, from an empty one.', group: 'create', target: { studio: null } },
  { id: 'card', title: 'AI business card', text: 'A card with your avatar that greets people and answers from notes you wrote.', group: 'create', also: 'interactive', isNew: true, target: { href: '#/card' } },
  { id: 'photo', title: 'Photo to video', text: 'Add one photo and make it the presenter of a video.', group: 'create', extra: true, target: { href: '#/avatars?new=video' } },
  { id: 'remix', title: 'Video remix', text: 'Give a clip a new look or another avatar.', group: 'enhance', isNew: true, target: { href: '#/remix' } },
  { id: 'upscale', title: 'Upscale images and videos', text: 'Make pictures and videos larger and sharper.', group: 'enhance', target: { href: '#/upscale' } },
  { id: 'interactive', title: 'Interactive video', text: 'Let viewers choose what they see next.', group: 'enhance', also: 'interactive', target: { href: '#/interactive' } },
  { id: 'template', title: 'Templates', text: 'Put your words into a layout that is ready.', group: 'enhance', target: { href: '#/templates' } },
  { id: 'clipping', title: 'AI clipping', text: 'Cut a long video into short clips worth sharing.', group: 'edit', target: { href: '#/clipping' } },
  { id: 'translate', title: 'Translate videos', text: 'Copy a project into another language.', group: 'edit', target: { href: '#/translate' } },
  { id: 'batch', title: 'Batch mode', text: 'Set up several videos at once, with a different script or avatar in each.', group: 'edit', target: { href: '#/batch' } },
  { id: 'script', title: 'Import a script', text: 'Turn a text, Markdown or subtitle file into scenes.', group: 'edit', extra: true, target: 'script-file' },
];
export const featured: ArtKind[] = ['translate', 'slides', 'creative'];
