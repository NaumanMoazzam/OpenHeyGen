/** Three soft colour fields that turn slowly behind a page. low = only in the lower half, middle = not behind the title. */
export function Glow({ area }: { area: 'low' | 'middle' | 'full' }) {
  return <div className="sh-glow" data-area={area} aria-hidden="true"><i /></div>;
}
