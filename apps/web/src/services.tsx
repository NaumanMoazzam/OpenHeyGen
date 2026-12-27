/** The only place the page wires modules together: storage, settings, keys, providers and navigation. */
import { type Asset, type Project, type ProviderAdapter, type Stage } from '@openheygen/contracts';
import { getProvider, providers } from '@openheygen/providers';
import { type BoundProvider, type StudioStore } from '@openheygen/studio-core';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadCredentials, loadSettings, saveCredentials, saveSettings, type Settings } from './settings.ts';

export interface AppServices {
  store: StudioStore;
  providers: ProviderAdapter[];
  settings: Settings;
  updateSettings(patch: Partial<Settings>): void;
  credentialsFor(providerId: string): Record<string, string>;
  setCredentials(providerId: string, values: Record<string, string>, remember: boolean): void;
  isReady(provider: ProviderAdapter): boolean;
  /** The provider the user picked for a stage, with its keys. null = not chosen or key missing. Never falls back. */
  bound(stage: Stage): BoundProvider | null;
  toast(message: string): void;
}
const Ctx = createContext<AppServices | null>(null);
export function useApp(): AppServices { const v = useContext(Ctx); if (!v) throw new Error('useApp needs AppProvider'); return v; }

export function AppProvider({ store, children }: { store: StudioStore; children: ReactNode }) {
  const [settings, setSettings] = useState(loadSettings);
  const [keys, setKeys] = useState<Record<string, Record<string, string>>>(() => Object.fromEntries(providers.map((p) => [p.manifest.id, loadCredentials(p.manifest.id)])));
  const [toasts, setToasts] = useState<Array<{ id: number; message: string }>>([]);
  const toast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  const value = useMemo<AppServices>(() => {
    const credentialsFor = (id: string) => {
      const p = getProvider(id); const saved = keys[id] ?? {};
      return Object.fromEntries((p?.manifest.credentials ?? []).map((f) => [f.key, saved[f.key] || f.defaultValue || '']));
    };
    const isReady = (p: ProviderAdapter) => { const c = credentialsFor(p.manifest.id); return p.manifest.credentials.every((f) => !f.required || c[f.key]); };
    return {
      store, providers, settings, toast, credentialsFor, isReady,
      updateSettings: (patch) => setSettings((s) => { const next = { ...s, ...patch }; saveSettings(next); return next; }),
      setCredentials: (id, values, remember) => { saveCredentials(id, values, remember); setKeys((k) => ({ ...k, [id]: values })); },
      bound: (stage) => {
        const p = getProvider(settings.sources[stage] ?? '');
        return p && p.manifest.stages.includes(stage) && isReady(p) ? { adapter: p, credentials: credentialsFor(p.manifest.id) } : null;
      },
    };
  }, [store, settings, keys, toast]);
  return <Ctx.Provider value={value}>{children}<div className="toasts" role="status" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast">{t.message}</div>)}</div></Ctx.Provider>;
}

/** Live list of a stored collection. undefined while loading. */
export function useCollection<K extends 'projects' | 'avatars' | 'assets' | 'brandKits' | 'exports'>(name: K): Awaited<ReturnType<StudioStore[K]['list']>> | undefined {
  const { store } = useApp();
  type List = Awaited<ReturnType<StudioStore[K]['list']>>;
  const [items, setItems] = useState<List>();
  useEffect(() => {
    let live = true;
    const load = () => void store[name].list().then((r) => { if (live) setItems(r as List); });
    load();
    const off = store.subscribe((c) => { if (c === name) load(); });
    return () => { live = false; off(); };
  }, [store, name]);
  return items;
}

/** Projects that are not in the trash. Use this on every page except the trash itself. */
export function useProjects(): Project[] | undefined {
  const all = useCollection('projects');
  return useMemo(() => all?.filter((p) => !p.trashedAt), [all]);
}

/** Object URL for a stored asset, released automatically. */
export function useAssetUrl(assetId: string | null | undefined): string | undefined {
  const { store } = useApp();
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let current: string | undefined; let live = true;
    setUrl(undefined);
    if (assetId) void store.assets.get(assetId).then((a: Asset | undefined) => { if (live && a) { current = URL.createObjectURL(a.blob); setUrl(current); } });
    return () => { live = false; if (current) URL.revokeObjectURL(current); };
  }, [store, assetId]);
  return url;
}
