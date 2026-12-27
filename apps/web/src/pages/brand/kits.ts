import type { BrandKit } from '@openheygen/contracts';

export const newKit = (name: string, colors: string[]): BrandKit => ({ id: crypto.randomUUID(), name, colors: [...colors], logoAssetId: null, createdAt: Date.now() });
/** The logo file is shared. It goes only when no system uses it any more. */
export const copyKit = (k: BrandKit): BrandKit => ({ ...structuredClone(k), id: crypto.randomUUID(), name: `Copy of ${k.name}`.slice(0, 80), createdAt: Date.now() });
