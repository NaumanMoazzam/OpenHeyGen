import { BRAND, EmptyState } from '@openheygen/ui-theme';
import { MapPinOff } from 'lucide-react';
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { StubProvider } from '../stubs/ui.tsx';
import { features, sections, Studio } from '../features.ts';
import { Loading } from '../pages/common/ui.tsx';
import { useProgress } from '../pages/home/progress.ts';
import { useRoute } from '../router.ts';
import { useApp } from '../services.tsx';
import { CreateMenu } from './create-menu.tsx';
import { ErrorBoundary } from './error-boundary.tsx';
import { FrameContext, type Frame } from './frame.ts';
import { Glow } from './glow.tsx';
import { ImportScript } from './import-script.tsx';
import { marksOn, showMarks } from './marks.ts';
import { Drawer, Sidebar, TopBar } from './sidebar.tsx';
import { SourcesPill, TopActions } from './top-actions.tsx';
import { PHONE, useMedia } from './use-media.ts';
import './shell.css';

const COLLAPSED = 'ov.sidebar';
const typing = (e: EventTarget | null) => e instanceof HTMLElement && (e.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName));

export function App() {
  const { theme } = useApp().settings;
  const route = useRoute();
  const darkDevice = useMedia('(prefers-color-scheme: dark)'); const look = theme === 'system' ? (darkDevice ? 'dark' : 'light') : theme;
  useLayoutEffect(() => { document.documentElement.dataset.theme = look; }, [look]);
  useEffect(() => showMarks(marksOn()), []);
  return <StubProvider>{route.page === 'studio' && route.id
    ? <ErrorBoundary key={route.id}><Suspense fallback={<Loading label="Opening the studio" />}><Studio /></Suspense></ErrorBoundary>
    : <Layout page={route.page} id={route.id} />}</StubProvider>;
}

function Layout({ page, id }: { page: string; id: string | null }) {
  const narrow = useMedia(PHONE);
  // In between there is no room to keep the second panel open, so it opens over the page and closes again.
  const tight = useMedia('(max-width: 1099px)');
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED) === '1'); const [peek, setPeek] = useState(false); const [moving, setMoving] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [creating, setCreating] = useState<{ at?: DOMRect } | null>(null);
  const [importing, setImporting] = useState(false);
  const main = useRef<HTMLElement>(null);
  const previous = useRef(page);
  useEffect(() => {
    if (previous.current === page) return;
    previous.current = page; setCreating(null);
    // The drawer stays for a section's first page, so its other pages are one tap away.
    setDrawer((d) => d && sections.some((s) => s.page === page)); setPeek(false); setMoving(false);
    scrollTo(0, 0); main.current?.focus({ preventScroll: true });
  }, [page]);
  useEffect(() => {
    if (!peek) return;
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest('.sh-side')) setPeek(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setPeek(false); };
    addEventListener('pointerdown', away); addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', key); };
  }, [peek]);
  const frame = useMemo<Frame>(() => ({ openCreate: (at) => { const box = at?.getBoundingClientRect(); setCreating(box?.width ? { at: box } : {}); }, openImport: () => setImporting(true) }), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyC' || typing(e.target) || document.querySelector('dialog[open]')) return; e.preventDefault(); frame.openCreate(); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [frame]);
  const toggle = () => { setMoving(true); if (tight) setPeek((p) => !p); else setCollapsed((c) => { localStorage.setItem(COLLAPSED, c ? '0' : '1'); return !c; }); };
  const feature = features.find((f) => f.page === page); const found = sections.find((s) => s.id === feature?.section);
  // Home gets its panel once there is something to come back to.
  const settled = useProgress()?.done ?? false; const section = found?.id === 'home' && settled ? { ...found, title: 'Home' } : found;
  const open = tight ? peek : !collapsed; const wide = open && !tight && !narrow && Boolean(section?.title);
  return <FrameContext value={frame}><div className={`sh-app ${wide ? 'sh-wide' : ''} ${moving ? 'sh-moving' : ''}`} data-page={page} data-settled={settled || undefined}>
    {page === 'apps' ? <Glow area="middle" /> : page === 'home' ? <Glow key={String(settled)} area={settled || narrow ? 'full' : 'low'} /> : null}
    <button type="button" className="btn sh-skip" onClick={() => main.current?.focus()}>Skip to content</button>
    {narrow ? <><TopBar onMenu={() => setDrawer(true)}><SourcesPill current={page === 'settings'} /></TopBar><Drawer open={drawer} onClose={() => setDrawer(false)} page={page} id={id} section={section} /></>
      : <><Sidebar page={page} id={id} section={section} open={open} moving={moving} onToggle={toggle} onMoved={() => setMoving(false)} /><TopActions current={page === 'settings'} /></>}
    <div className="sh-body">
      <main ref={main} tabIndex={-1} className="sh-main" key={page}>
        <ErrorBoundary><Suspense fallback={<Loading />}>
          {feature ? <feature.Page /> : <NotFound />}
        </Suspense></ErrorBoundary>
      </main>
    </div>
    <CreateMenu open={creating !== null} at={creating?.at} onClose={() => setCreating(null)} onImport={() => { setCreating(null); setImporting(true); }} />
    <ImportScript open={importing} onClose={() => setImporting(false)} />
  </div></FrameContext>;
}

function NotFound() {
  useEffect(() => { document.title = `Page not found - ${BRAND.name}`; }, []);
  return <EmptyState icon={<MapPinOff />} title="This page does not exist" action={<a className="btn" href="#/home">Go to home</a>}>The link may be old or mistyped.</EmptyState>;
}
