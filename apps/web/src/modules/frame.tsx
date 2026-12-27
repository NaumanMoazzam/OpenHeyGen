/** The top of every app page: the way back and the centred title. */
import { BRAND } from '@openheygen/ui-theme';
import { ChevronLeft } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import './frame.css';

/** Placed at the top left of the page area by itself, so it takes no room in the column. */
export function BackToApps() { return <a className="af-back" href="#/apps"><ChevronLeft size={16} aria-hidden="true" />Back to apps</a>; }
export function AppTitle({ children }: { children: string }) { return <h1 className="af-title">{children}</h1>; }
/** Both of them above a 992 wide column. The title starts at 80, the content 52 under it. */
export function AppPage({ title, name = title, className = '', children }: { title: string; /** For the browser tab, when the title is a sentence. */ name?: string; className?: string; children: ReactNode }) {
  useEffect(() => { document.title = `${name} - ${BRAND.name}`; }, [name]);
  return <div className={`af ${className}`}><BackToApps /><AppTitle>{title}</AppTitle>{children}</div>;
}
