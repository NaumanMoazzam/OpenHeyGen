/** The one way to show an unfinished part. It always says so, and never shows a made-up result. */
import { Button, Modal } from '@openheygen/ui-theme';
import { ArrowRight, Construction } from 'lucide-react';
import { createContext, useContext, useMemo, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { getStub, RUNS, type StubId } from './index.ts';
import './stubs.css';

const Ctx = createContext<(id: StubId) => void>(() => {});
/** Opens the "not built yet" window: const stub = useStub(); stub('dub-video'). */
export const useStub = () => useContext(Ctx);

export function StubProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<StubId | null>(null); const open = useMemo(() => (next: StubId) => setId(next), []);
  const stub = id && getStub(id); const close = () => setId(null);
  return <Ctx.Provider value={open}>{children}<Modal title="Not built yet" open={Boolean(stub)} onClose={close} width={460}>{stub ? <div className="stub">
    <div className="stub-what"><i><Construction size={20} aria-hidden="true" /></i><div><h3>{stub.title}</h3><p>{stub.will}</p></div></div>
    <dl><dt>What it needs</dt><dd>{stub.needs}</dd><dt>Where it runs</dt><dd>{RUNS[stub.runs]}</dd><dt>Where to start</dt><dd><code>{stub.start}</code></dd></dl>
    <div className="stub-foot">{stub.instead ? <a className="btn" href={stub.instead.href} onClick={close}>{stub.instead.label}<ArrowRight size={15} aria-hidden="true" /></a> : null}<Button variant="primary" onClick={close}>Close</Button></div>
  </div> : null}</Modal></Ctx.Provider>;
}

/** A button in its final place and look. Pressing it explains what is missing. */
export function StubButton({ stub, title, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & { stub: StubId }) {
  const open = useStub();
  return <button type="button" data-stub={stub} title={title ?? `${getStub(stub).title} (not built yet)`} {...rest} onClick={() => open(stub)} />;
}
/** Goes at the top of a page whose main job does not work yet. */
export function StubBanner({ stub }: { stub: StubId }) {
  const open = useStub();
  return <div className="stub-banner" data-stub={stub}><Construction size={16} aria-hidden="true" /><span>This page shows the design. The part that does the work is not built yet.</span><button type="button" onClick={() => open(stub)}>What is missing</button></div>;
}
