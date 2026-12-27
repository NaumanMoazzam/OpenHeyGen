/** The first release noted paid requests that were cut off in localStorage. Work sent since then is in the database, so this only asks about the old ones, once. */
import type { Project } from '@openheygen/contracts';

const KEY = 'ov.inflight.v1';
interface OldJob { projectId: string; sceneId: string; inputHash?: string; providers?: string[] }
function readAll(): OldJob[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((j): j is OldJob => typeof j?.projectId === 'string' && typeof j.sceneId === 'string') : [];
  } catch { return []; }
}
/** Takes one scene off the list, after the user said yes to sending it again. The entry goes with the last one. */
export function settleOldJob(projectId: string, sceneId: string): void {
  const rest = readAll().filter((j) => j.projectId !== projectId || j.sceneId !== sceneId);
  try { if (rest.length) localStorage.setItem(KEY, JSON.stringify(rest)); else localStorage.removeItem(KEY); } catch { /* Storage is full or turned off. */ }
}
/** What to say about each scene of this project that may already be paid for. Scenes that are gone or finished are taken off the list. */
export function oldJobs(project: Project): Map<string, string> {
  const open = new Map<string, string>();
  for (const { projectId, sceneId, inputHash, providers } of readAll()) {
    if (projectId !== project.id) continue;
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene || (scene.take && scene.take.inputHash === inputHash)) { settleOldJob(projectId, sceneId); continue; }
    const names = Array.isArray(providers) ? providers.filter((p) => typeof p === 'string').join(' and ') : '';
    open.set(sceneId, `This may already have been sent to ${names || 'your AI source'}, but no answer came back, so it may already be charged. Check your account there before you send it again.`);
  }
  return open;
}
