import { PROJECT_SCHEMA_VERSION, readNotes, type Asset, type Avatar, type Consent, type Project, type Scene } from '@openheygen/contracts';
import type { SceneProblem } from './api.ts';

const newId = () => crypto.randomUUID();

export function createProject(aspect: Project['aspect'] = '16:9', title = 'Untitled video'): Project {
  const now = Date.now();
  return {
    schemaVersion: PROJECT_SCHEMA_VERSION, id: newId(), title, aspect, scenes: [createScene()],
    captions: { enabled: true, styleId: 'plain', y: 0.86 }, music: null, brandKitId: null, createdAt: now, updatedAt: now,
  };
}

/** A blank scene, or an independent copy of `from`. The copy keeps its take because the voice and face are the same. */
export function createScene(from?: Scene): Scene {
  if (from) {
    const copy = structuredClone(from);
    return { ...copy, id: newId(), elements: copy.elements.map((e) => ({ ...e, id: newId() })) };
  }
  return {
    id: newId(), script: '', avatarId: null, voice: null, audioAssetId: null, motionPrompt: '',
    background: { kind: 'color', color: '#eceef1' }, layout: { mode: 'full', radius: 0, x: 0.5, y: 0.5, scale: 1 }, elements: [], take: null,
  };
}

type Doc = Record<string, unknown>;
/** Index n turns a version n document into version n + 1. Add a step here when PROJECT_SCHEMA_VERSION goes up. */
const PROJECT_MIGRATIONS: Record<number, (doc: Doc) => Doc> = {};

export function migrateProject(raw: unknown, steps = PROJECT_MIGRATIONS, target: number = PROJECT_SCHEMA_VERSION): Project {
  let doc = raw as Doc;
  let version = Number(doc.schemaVersion);
  if (version > target) throw new Error('This project was saved by a newer version of the app. Reload the page to update, then open it again.');
  for (; version < target; version++) {
    const step = steps[version];
    if (!step) throw new Error('This project was saved in a format this version cannot read.');
    doc = { ...step(doc), schemaVersion: version + 1 };
  }
  const { folderId, trashedAt, ...rest } = doc;
  // Anything unclear here must not hide a project: without a folder it shows at the top, and without a date it is not in the trash.
  const project = { ...rest, ...(typeof folderId === 'string' && folderId ? { folderId } : {}), ...(typeof trashedAt === 'number' && trashedAt > 0 ? { trashedAt } : {}) } as unknown as Project;
  return 'notes' in doc ? { ...project, notes: readNotes(doc.notes, new Set((Array.isArray(project.scenes) ? project.scenes : []).map((s) => s.id))) } : project;
}

/** True when someone here confirmed that this face or recorded voice may be used. */
export function hasConsent({ consent: c }: { consent?: Consent }): boolean {
  return !!c && ['self', 'permission', 'synthetic'].includes(c.basis) && c.attestedAt > 0;
}

/** Everything the user must fix in the scene itself. Missing providers are checked when generating. */
export function sceneProblems(scene: Scene, avatars: Avatar[], assets?: Asset[]): SceneProblem[] {
  const problems: SceneProblem[] = [];
  const avatar = avatars.find((a) => a.id === scene.avatarId);
  if (!avatar) problems.push({ code: 'no-avatar', message: scene.avatarId ? 'This avatar was deleted. Choose another one.' : 'Choose an avatar for this scene.' });
  else if (!hasConsent(avatar)) problems.push({ code: 'no-consent', message: `Confirm you have permission to use the photo of ${avatar.name}.` });
  const recording = scene.audioAssetId ? assets?.find((a) => a.id === scene.audioAssetId) : undefined;
  if (recording && !hasConsent(recording)) problems.push({ code: 'no-recording-consent', message: 'Confirm whose voice is in the recording, and that you may use it.' });
  if (!scene.audioAssetId) {
    if (!scene.script.trim()) problems.push({ code: 'no-script', message: 'Write a script or upload a recording.' });
    if (!scene.voice) problems.push({ code: 'no-voice', message: 'Choose a voice, or upload a recording.' });
  }
  return problems;
}
