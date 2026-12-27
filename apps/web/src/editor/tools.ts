/** Tool registry. Adding a tool = one file in panels/ and one line here. */
import { Captions, CircleUserRound, Image, Layers, LayoutPanelLeft, MousePointerClick, Music2, Palette, Shapes, Sparkles, Video, type LucideIcon } from 'lucide-react';
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface Tool { id: string; label: string; icon: LucideIcon; /** Sits at the bottom of the rail, away from the others. */ pinned?: boolean; Panel: LazyExoticComponent<ComponentType> }
export const tools = [
  { id: 'avatar', label: 'Avatar', icon: CircleUserRound, Panel: lazy(() => import('./panels/avatar.tsx')) },
  { id: 'brand', label: 'Brand', icon: Palette, Panel: lazy(() => import('./panels/brand.tsx')) },
  { id: 'ai', label: 'AI tools', icon: Sparkles, Panel: lazy(() => import('./panels/ai.tsx')) },
  { id: 'media', label: 'Media', icon: Image, Panel: lazy(() => import('./panels/media.tsx')) },
  { id: 'elements', label: 'Elements', icon: Shapes, Panel: lazy(() => import('./panels/elements.tsx')) },
  { id: 'music', label: 'Music', icon: Music2, Panel: lazy(() => import('./panels/music.tsx')) },
  { id: 'captions', label: 'Captions', icon: Captions, Panel: lazy(() => import('./panels/captions.tsx')) },
  { id: 'recorder', label: 'Screen recorder', icon: Video, Panel: lazy(() => import('./panels/recorder.tsx')) },
  { id: 'templates', label: 'Templates', icon: LayoutPanelLeft, Panel: lazy(() => import('./panels/templates.tsx')) },
  { id: 'layers', label: 'Layers', icon: Layers, Panel: lazy(() => import('./panels/layers.tsx')) },
  { id: 'interactivity', label: 'Interactivity', icon: MousePointerClick, pinned: true, Panel: lazy(() => import('./panels/interactivity.tsx')) },
] as const satisfies Tool[];
export type ToolId = (typeof tools)[number]['id'];
