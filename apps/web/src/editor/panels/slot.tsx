/** An empty place for a tool that is not built yet. The finished tool brings its own inside. */
import type { LucideIcon } from 'lucide-react';
import { getStub, type StubId } from '../../stubs/index.ts';
import { StubButton } from '../../stubs/ui.tsx';

export function Slot({ stub, icon: Icon }: { stub: StubId; icon: LucideIcon }) {
  const { title, will } = getStub(stub);
  return <div className="ed-slot"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p className="small muted">{will}</p><StubButton stub={stub} className="btn">What is missing</StubButton></div>;
}
