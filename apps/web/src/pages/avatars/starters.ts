import type { Avatar } from '@openheygen/contracts';

/** Bundled previews never become a project asset until the user confirms the portrait. */
export const starters = [
  { id: 'mina', name: 'Mina', photo: './presenters/mina.jpg' },
  { id: 'ellis', name: 'Ellis', photo: './presenters/ellis.jpg' },
  { id: 'jo', name: 'Jo', photo: './presenters/jo.jpg' },
] as const;
export type Starter = typeof starters[number];

export function availableStarters(avatars: Avatar[]) {
  return starters.filter((person) => !avatars.some((avatar) => avatar.starterId === person.id));
}

export async function starterPhoto(person: Starter, signal: AbortSignal): Promise<Blob> {
  const response = await fetch(person.photo, { signal });
  const photo = await response.blob();
  if (!response.ok || photo.type !== 'image/jpeg' || !photo.size) throw new Error('The starter photo could not be loaded. Reload the page and try again.');
  return photo;
}
