import { BRAND } from '@openheygen/ui-theme';
import { useEffect, type ReactNode } from 'react';
import './avatars.css';

export const useTitle = (title: string) => useEffect(() => { document.title = `${title} - ${BRAND.name}`; }, [title]);
/** The page of a list in this section: big title, one line, then the content in a 992 wide column. */
export function Sheet({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  useTitle(title);
  return <div className="ppl"><header className="ppl-head"><h1>{title}</h1><p>{intro}</p></header>{children}</div>;
}
/** Tabs in the shape of pills, used on pages and in the voice window. */
export function PillTabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<{ value: T; label: string }>; onChange: (v: T) => void }) {
  return <div className="ppl-tabs" role="group" aria-label={label}>{options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}</div>;
}
