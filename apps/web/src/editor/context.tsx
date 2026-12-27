/** What every part of the studio can use. Panels need nothing but useEditor. */
import { FRAME_SIZE, type Asset, type Avatar, type Project, type Scene, type SceneElement } from '@openheygen/contracts';
import type { BoundProvider, FrameImages, SceneProblem, Timeline } from '@openheygen/studio-core';
import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';
import type { AppServices } from '../services.tsx';
import { problemsFor, type Resolution } from './generate.ts';
import type { Player, PlayerSnapshot } from './player.ts';
import type { EditorState, Snapshot } from './state.ts';
import type { ToolId } from './tools.ts';

export type View = 'script' | 'canvas' | 'tools';
export interface Editor {
  state: EditorState; snap: Snapshot; player: Player;
  project: Project; /** The project without out-of-date takes. Use it for drawing and timing. */ live: Project; timeline: Timeline;
  scene: Scene; sceneIndex: number; element: SceneElement | null;
  avatars: Avatar[]; assets: Asset[] | undefined; images: FrameImages; brandColors: string[];
  face: BoundProvider | null; resolution: Resolution; voiceFor(scene: Scene): BoundProvider | null;
  problems: Map<string, SceneProblem[]>; fix(problem: SceneProblem, sceneId: string): void;
  tool: ToolId | null; /** The part of the panel to show, or null for its first page. */ page: string | null; openTool(id: ToolId | null, page?: string | null): void; setHead(title: ReactNode): void; /** Go to where the times of the selected layer are set. */ setTiming(): void; view: View; setView(v: View): void;
}
export const EditorContext = createContext<Editor | null>(null);
export function useEditor(): Editor { const v = useContext(EditorContext); if (!v) throw new Error('useEditor needs the studio'); return v; }
export function usePlayer<T>(player: Player, pick: (s: PlayerSnapshot) => T): T { return useSyncExternalStore(player.subscribe, () => pick(player.getSnapshot())); }

/** Shown at the top of the open panel in place of the tool's name. */
export function usePanelHead(title: string | null): void {
  const { setHead } = useEditor();
  useLayoutEffect(() => { setHead(title && <span>{title}</span>); return () => setHead(null); }, [setHead, title]);
}

/** Only ever the source the user chose. A project file can name any source, so its scripts must not follow it there. */
export function voiceSourceFor(app: AppServices, scene: Scene): BoundProvider | null {
  const chosen = app.bound('voice');
  return chosen && chosen.adapter.manifest.id === scene.voice?.providerId ? chosen : null;
}
export function resolutionFor(app: AppServices, face: BoundProvider | null): Resolution {
  const allowed = face?.adapter.talkingPhoto?.resolutions;
  return !allowed?.length || allowed.includes(app.settings.resolution) ? app.settings.resolution : allowed[0]!;
}
export function findProblems(project: Project, avatars: Avatar[] | undefined, voiceFor: Editor['voiceFor'], face: BoundProvider | null, assets?: Asset[]): Map<string, SceneProblem[]> {
  // Until the avatars are loaded, every scene would look like its avatar was deleted.
  return new Map(avatars ? project.scenes.map((s) => [s.id, problemsFor(s, avatars, voiceFor(s), face, assets)]) : []);
}
export const PROBLEM_LABEL: Record<SceneProblem['code'], string> = {
  'no-avatar': 'No avatar', 'no-consent': 'No permission', 'no-recording-consent': 'Confirm the recording', 'no-script': 'No script', 'no-voice': 'No voice', 'no-voice-provider': 'No voice source', 'no-animation-provider': 'No photo source',
};

/** A box as tall as the picture needs at this width, both as fractions of the frame. */
export function pictureBox(project: Project, size: { width?: number; height?: number }, wide = 0.36): { x: number; y: number; w: number; h: number } {
  const frame = FRAME_SIZE[project.aspect]; const ratio = (size.width || 1) / (size.height || 1);
  let w = wide; let h = (w * frame.width) / ratio / frame.height;
  if (h > 0.7) { w *= 0.7 / h; h = 0.7; }
  return { x: 0.5 - w / 2, y: 0.5 - h / 2, w, h };
}
