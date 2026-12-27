import { Captions, type LucideIcon } from 'lucide-react';
import { icons } from '../../icons.ts';
export type Launch = 'studio' | 'captions' | 'audio' | 'importScript';
export type Start = (target: Launch) => void;
interface Workflow { label: string; hint: string; icon: LucideIcon; target: Launch | `#/${string}` }

export const workflows = {
  studio: { label: 'AI Studio', hint: 'Start with an empty scene', icon: icons.studio, target: 'studio' },
  agent: { label: 'Video Agent', hint: 'Plan and arrange scenes', icon: icons.agent, target: '#/agent' },
  photo: { label: 'Photo to video', hint: 'Create a presenter from a portrait', icon: icons.photo, target: '#/avatars?new=video' },
  audio: { label: 'Audio to video', hint: 'Upload or record narration', icon: icons.audio, target: 'audio' },
  templates: { label: 'Templates', hint: 'Choose an editable layout', icon: icons.templates, target: '#/templates' },
  importScript: { label: 'Import a script', hint: 'Text, Markdown or subtitle file', icon: icons.import, target: 'importScript' },
  captions: { label: 'Captions', hint: 'Time and style subtitles', icon: Captions, target: 'captions' },
  translate: { label: 'Translate a project', hint: 'Review a copy in another language', icon: icons.translate, target: '#/translate' },
  voice: { label: 'Voices', hint: 'Find and preview a voice', icon: icons.voice, target: '#/voices' },
  brand: { label: 'Brand systems', hint: 'Set colours and logos', icon: icons.brand, target: '#/brand' },
  projects: { label: 'Projects', hint: 'Edit a saved draft or restore a backup', icon: icons.projects, target: '#/projects' },
  videos: { label: 'Exports', hint: 'Play and download finished videos', icon: icons.videos, target: '#/videos' },
  sources: { label: 'AI sources', hint: 'Connect local and hosted models', icon: icons.sources, target: '#/settings' },
} satisfies Record<string, Workflow>;
export type WorkflowId = keyof typeof workflows;
