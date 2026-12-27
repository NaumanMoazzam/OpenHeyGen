/**
 * Slots for the apps. The page around a module (back link, title, room for the tool) is finished; the module itself comes from a contributor.
 * To fill a slot: put the module in modules/<page>/index.tsx with a default export that takes no props, and set `Module` here:
 * Module: lazy(() => import('./podcast/index.tsx')). Then remove its entry from stubs/apps.ts.
 */
import type { ComponentType, LazyExoticComponent } from 'react';
import type { StubId } from '../stubs/index.ts';

export interface ModuleSlot { title: string; /** What the page says while the slot is empty. */ stub: StubId; Module?: LazyExoticComponent<ComponentType> }
/** The key is the page name in features.ts. */
export const modules: Record<string, ModuleSlot> = {
  podcast: { title: 'Video podcast', stub: 'app-podcast' },
  cinematic: { title: 'Cinematic shots', stub: 'app-cinematic' },
  card: { title: 'AI business card', stub: 'app-card' },
  remix: { title: 'Video remix', stub: 'app-remix' },
  upscale: { title: 'Upscale images and videos', stub: 'app-upscale' },
  interactive: { title: 'Interactive video', stub: 'app-interactive' },
  clipping: { title: 'AI clipping', stub: 'app-clipping' },
  integrations: { title: 'Integrations', stub: 'app-integrations' },
};
