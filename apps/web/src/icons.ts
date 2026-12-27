import type { Stage } from '@openheygen/contracts';
import {
  AudioLines, Bot, Clapperboard, FileInput, FilePenLine, Film, FolderOpen, ImagePlay, ImagePlus, Languages,
  LayoutGrid, LayoutTemplate, Mic, Palette, Plug, Speech, UserRound, type LucideIcon,
} from 'lucide-react';

/** A destination keeps its icon across public menus, the workspace and the editor. */
export const stageIcons = {
  voice: AudioLines, 'talking-photo': Speech, script: FilePenLine, translate: Languages, image: ImagePlus,
} satisfies Record<Stage, LucideIcon>;

export const icons = {
  studio: Clapperboard, agent: Bot, photo: ImagePlay, audio: Mic, import: FileInput,
  apps: LayoutGrid, templates: LayoutTemplate, translate: stageIcons.translate, brand: Palette,
  projects: FolderOpen, avatars: UserRound, voice: stageIcons.voice, videos: Film, sources: Plug,
};
