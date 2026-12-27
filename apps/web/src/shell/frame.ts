import { createContext, useContext } from 'react';
/** What the frame around every page can open for it. */
export interface Frame { /** The create menu, beside the button that asked for it. */ openCreate(at?: HTMLElement): void; openImport(): void }
export const FrameContext = createContext<Frame | null>(null);
export function useFrame(): Frame { const f = useContext(FrameContext); if (!f) throw new Error('useFrame needs the page frame'); return f; }
