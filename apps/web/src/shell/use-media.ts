import { useEffect, useState } from 'react';
export const PHONE = '(max-width: 799px)';
export function useMedia(query: string): boolean {
  const [hit, setHit] = useState(() => matchMedia(query).matches);
  useEffect(() => { const q = matchMedia(query); const f = () => setHit(q.matches); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, [query]);
  return hit;
}
