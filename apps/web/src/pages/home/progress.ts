import { useApp, useCollection, useProjects } from '../../services.tsx';

/** How far someone is on the way to a first video. undefined while it is being read. */
export function useProgress() {
  const app = useApp(); const avatars = useCollection('avatars'); const projects = useProjects();
  if (!avatars || !projects) return undefined;
  const avatar = avatars.some((a) => a.consent.attestedAt); const voice = app.bound('voice') !== null; const video = projects.length > 0;
  return { avatar, voice, video, done: avatar && voice && video };
}
