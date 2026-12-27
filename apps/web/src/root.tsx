/** The public page at the bare address, and the app everywhere else. */
import { lazy, Suspense, useLayoutEffect } from 'react';
import { Loading } from './pages/common/ui.tsx';
import { useRoute } from './router.ts';
import { App } from './shell/app.tsx';
import { ErrorBoundary } from './shell/error-boundary.tsx';

const Landing = lazy(() => import('./pages/landing.tsx'));
export function Root() { return useRoute().page === 'landing' ? <Public /> : <App />; }
function Public() {
  // This page has one look. The app sets the chosen one again when it opens.
  useLayoutEffect(() => { document.documentElement.dataset.theme = 'light'; scrollTo(0, 0); }, []);
  return <ErrorBoundary><Suspense fallback={<Loading />}><Landing /></Suspense></ErrorBoundary>;
}
