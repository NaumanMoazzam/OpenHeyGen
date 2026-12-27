import { BrandMark } from '@openheygen/ui-theme';

/** The shared mark in one colour, for the rail, the assistant button and the studio. */
export function Mark({ size = 24 }: { size?: number }) { return <BrandMark plain className="sh-mark" size={size} />; }
