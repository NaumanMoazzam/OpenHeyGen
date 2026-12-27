/** Shared plumbing for adapters: authenticated calls, plain transfers, error mapping and polling. */
import { ProviderError, type CheckResult, type ProviderErrorCode, type RunContext } from '@openheygen/contracts';

/** Keeps the HTTP status so polling can tell a passing server fault from a real refusal. */
export class HttpError extends ProviderError {
  readonly status: number;
  constructor(id: string, status: number, code: ProviderErrorCode, message: string, retryAfterSec?: number) {
    super(id, code, message, retryAfterSec);
    this.status = status;
  }
}

export interface ClientOptions {
  id: string; name: string; ctx: RunContext;
  /** No trailing slash. Auth headers go to this address and nowhere else. */
  base: string;
  headers?: Record<string, string>;
  /** Removed from anything a vendor says before it reaches a message. */
  secret?: string;
  /** Finds the vendor's own words in an error body. */
  detail?: (body: unknown) => string | undefined;
  /** For errors where this vendor differs from the usual meaning of a status. */
  explain?: (status: number, body: unknown) => { code: ProviderErrorCode; message: string } | undefined;
  unreachable?: string;
  timeoutMs?: number;
}
export type Client = ReturnType<typeof createClient>;

/** Reads a dotted path from unknown JSON. */
export function at(value: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((v, k) => (v !== null && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined), value);
}
export function textAt(value: unknown, path: string): string | undefined {
  const v = at(value, path);
  return typeof v === 'string' && v ? v : undefined;
}

const usual = (status: number, name: string): [ProviderErrorCode, string] => {
  if (status === 401) return ['auth', `${name} did not accept your key. Check it in AI sources.`];
  if (status === 402) return ['balance', `Your ${name} balance or spending limit does not cover this. Add funds or raise the limit, then try again.`];
  if (status === 403) return ['auth', `${name} does not let this key do that. Check the key's permissions.`];
  if (status === 404) return ['invalid-input', `${name} could not find what was asked for. Check your choices in AI sources.`];
  if (status === 408 || status === 504) return ['timeout', `${name} took too long to answer. Try again.`];
  if (status === 413) return ['invalid-input', `The file is too large for ${name}. Use a smaller one.`];
  if (status === 422) return ['rejected', `${name} declined this request. Change the text, photo or settings, then try again.`];
  if (status === 429) return ['rate-limit', `${name} is getting too many requests from your account.`];
  if (status >= 500) return ['unknown', `${name} had a problem on its side. Try again in a few minutes.`];
  return ['invalid-input', `${name} could not use this request.`];
};

function retryAfter(res: Response): number | undefined {
  const raw = res.headers.get('Retry-After');
  if (!raw) return undefined;
  const sec = /^\d+(\.\d+)?$/.test(raw.trim()) ? Number(raw) : (Date.parse(raw) - Date.now()) / 1000;
  return Number.isFinite(sec) ? Math.max(1, Math.ceil(sec)) : undefined;
}

export function createClient(o: ClientOptions) {
  const { ctx, id, name } = o;
  const doFetch: typeof fetch = ctx.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const fail = (code: ProviderErrorCode, message: string, retryAfterSec?: number) => new ProviderError(id, code, message, retryAfterSec);
  const cancelled = () => fail('cancelled', 'Cancelled.');
  /** Vendor text can echo a key or a signed link, so drop both and keep it short. */
  const clean = (s: string) => (o.secret ? s.replaceAll(o.secret, '[key]') : s).replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1').trim().slice(0, 240);

  async function toError(res: Response): Promise<HttpError> {
    const raw = await res.text().catch(() => '');
    let body: unknown;
    try { body = JSON.parse(raw); } catch { /* not JSON, so there is nothing to quote */ }
    const special = o.explain?.(res.status, body);
    const [code, message] = special ? [special.code, special.message] as const : usual(res.status, name);
    const wait = code === 'rate-limit' ? retryAfter(res) : undefined;
    const said = special || code === 'auth' ? undefined : o.detail?.(body);
    const parts = [message, code === 'rate-limit' ? `Wait ${wait ? `${wait} seconds` : 'a minute'}, then try again.` : '', said ? `${name} said: ${clean(said)}` : ''];
    return new HttpError(id, res.status, code, parts.filter(Boolean).join(' '), wait);
  }

  /** Runs one request and its body read, turning every low-level failure into a ProviderError. */
  async function send<T>(url: string, init: RequestInit, read: (r: Response) => Promise<T>, offline: string, timeoutMs?: number): Promise<T> {
    if (ctx.signal.aborted) throw cancelled();
    const signal = timeoutMs ? AbortSignal.any([ctx.signal, AbortSignal.timeout(timeoutMs)]) : ctx.signal;
    try {
      const res = await doFetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', ...init, signal });
      if (!res.ok) throw await toError(res);
      return await read(res);
    } catch (e) {
      if (ctx.signal.aborted) throw cancelled();
      if (e instanceof ProviderError) throw e;
      if (e instanceof SyntaxError) throw fail('unknown', `${name} sent a reply this app could not read. Try again.`);
      if (signal.aborted) throw fail('timeout', `${name} took too long to answer. Try again.`);
      throw fail('network', offline);
    }
  }

  const offline = o.unreachable ?? `Could not reach ${name}. Check your internet connection, then try again.`;
  const authed = (init: RequestInit): RequestInit => ({ ...init, headers: { ...o.headers, ...(init.headers as Record<string, string> | undefined) } });
  const api = <T>(path: string, init: RequestInit, read: (r: Response) => Promise<T>) => send(o.base + path, authed(init), read, offline, o.timeoutMs ?? 120_000);
  const asJson = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  const client = {
    fail, clean,
    get: (path: string): Promise<unknown> => api(path, {}, (r) => r.json()),
    post: (path: string, body: unknown, headers: Record<string, string> = {}): Promise<unknown> => {
      const init = asJson(body);
      return api(path, { ...init, headers: { ...(init.headers as Record<string, string>), ...headers } }, (r) => r.json());
    },
    postForm: (path: string, body: FormData): Promise<unknown> => api(path, { method: 'POST', body }, (r) => r.json()),
    postForBlob: (path: string, body: unknown, type: string) => api(path, asJson(body), (r) => media(r, type)),
    getBlob: (path: string, type: string) => send(o.base + path, authed({}), (r) => media(r, type), offline),
    /** Tells the vendor to stop. Runs after the user's signal has fired, so it must not use that signal. */
    tellToStop(path: string, method: string): void {
      void Promise.resolve().then(() => doFetch(o.base + path, { credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, method, headers: { ...o.headers } })).catch(() => {});
    },
    /** Sends bytes to an address the vendor gave us. Never carries the key. */
    putFile: (url: string, file: Blob, type: string) =>
      send(secure(url), { method: 'PUT', headers: { 'Content-Type': type }, body: file }, async () => {}, `The upload to ${name} was interrupted. Check your internet connection, then try again.`),
    /** Fetches a finished file without the key. Retries, because the work has already been paid for. */
    async download(url: string, type: string): Promise<Blob> {
      for (let tries = 1; ; tries++) {
        try {
          return await send(secure(url), {}, (r) => media(r, type), ctx.job ? `The result is ready but could not be downloaded from ${name}. Try again to fetch it. You will not pay for it twice.` : `The result is ready but could not be downloaded from ${name}. Look for it in your ${name} account before you pay to make it again.`);
        } catch (e) {
          if (tries >= 3 || !isTransient(e)) throw e;
          await client.sleep(2000 * tries);
        }
      }
    },
    /** A string the reply must contain. */
    need(body: unknown, path: string): string {
      const v = textAt(body, path);
      if (!v) throw fail('unknown', `${name} sent a reply this app could not read. Try again.`);
      return v;
    },
    sleep: (ms: number) => new Promise<void>((resolve, reject) => {
      if (ctx.signal.aborted) return reject(cancelled());
      const stop = () => { clearTimeout(timer); reject(cancelled()); };
      const timer = setTimeout(() => { ctx.signal.removeEventListener('abort', stop); resolve(); }, ms);
      ctx.signal.addEventListener('abort', stop, { once: true });
    }),
  };

  function secure(url: string): string {
    if (!/^https:\/\//i.test(url)) throw fail('unknown', `${name} gave an address that is not secure, so nothing was sent.`);
    return url;
  }
  async function media(res: Response, type: string): Promise<Blob> {
    const given = res.headers.get('Content-Type')?.split(';')[0]?.trim().toLowerCase() ?? '';
    const blob = await res.blob();
    if (!blob.size || given === 'application/json' || given.startsWith('text/')) throw fail('unknown', `${name} sent no usable file. Try again.`);
    return blob.slice(0, blob.size, /^(audio|video|image)\//.test(given) ? given : type);
  }
  return client;
}

/** Worth another try: the connection dropped or the server stumbled. */
export function isTransient(e: unknown): boolean {
  return e instanceof HttpError ? e.status >= 500 || e.status === 408 : e instanceof ProviderError && e.code === 'network';
}

/** Refused outright, so nothing was started. A gateway error or a lost answer proves nothing. */
const wasRefused = (e: unknown): boolean => e instanceof HttpError && ![408, 502, 504].includes(e.status);
/** Sends the one request that can cost money. If no answer comes back, the job log still says it may have been sent. */
export async function submit<T>(ctx: RunContext, id: string, name: string, send: () => Promise<T>): Promise<T> {
  if (globalThis.navigator?.onLine === false) throw new ProviderError(id, 'network', `You are offline, so nothing was sent to ${name}. Connect to the internet, then try again.`);
  await ctx.job?.sending();
  if (ctx.signal.aborted) await ctx.job?.over();
  try { return await send(); } catch (e) {
    if (wasRefused(e)) await ctx.job?.over();
    throw e;
  }
}
/** A job from an earlier attempt that the vendor no longer knows. */
export async function jobGone(ctx: RunContext, id: string, name: string): Promise<ProviderError> {
  await ctx.job?.over();
  return new ProviderError(id, 'unconfirmed', `${name} no longer has the job this app was waiting for. It may have been charged, so check your ${name} account before you send it again.`);
}
export const isGone = (e: unknown): boolean => e instanceof HttpError && (e.status === 404 || e.status === 410);

export interface PollOptions<T> {
  everyMs: number; timeoutMs: number; timeoutMessage: string;
  /** How long to sit out a broken connection before giving up. Time spent without one does not count towards timeoutMs. */
  patienceMs?: number; lostMessage?: string;
  /** Runs when a check fails and the wait goes on. */
  onFault?: () => void;
  /** Returns the result, or undefined to keep waiting. */
  step: () => Promise<T | undefined>;
  /** true = keep waiting, false = give up, undefined = the usual rule. */
  tolerate?: (e: ProviderError, elapsedMs: number) => boolean | undefined;
}
/** A slow or shaky status check must not lose a job that is already paid for, so brief faults are waited out. */
export async function poll<T>(client: Client, o: PollOptions<T>): Promise<T> {
  const started = Date.now();
  let faults = 0; let faultSince = 0; let lost = 0; let wait = o.everyMs;
  for (;;) {
    await client.sleep(wait);
    wait = o.everyMs;
    try {
      const done = await o.step();
      if (done !== undefined) return done;
      if (faults) lost += Date.now() - faultSince;
      faults = 0;
    } catch (e) {
      if (!(e instanceof ProviderError)) throw e;
      // Browsers often cannot read Retry-After across sites, so assume 10 seconds.
      if (e.code === 'rate-limit') wait = Math.max(o.everyMs, (e.retryAfterSec ?? 10) * 1000);
      else {
        const now = Date.now(); const known = o.tolerate?.(e, now - started);
        if (known === false) throw e;
        if (known === undefined) {
          if (!faults++) faultSince = now;
          const brief = isTransient(e) || e.code === 'timeout';
          if (!brief || now - faultSince >= (o.patienceMs ?? 60_000)) throw brief && o.lostMessage ? client.fail('network', o.lostMessage) : e;
          o.onFault?.();
          wait = Math.min(Math.max(o.everyMs, 15_000), o.everyMs * 2 ** Math.min(faults - 1, 3));
          continue;
        }
      }
    }
    if (Date.now() - started - lost >= o.timeoutMs) throw client.fail('timeout', o.timeoutMessage);
  }
}

/** Reads a saved value. Keys are trimmed because pasted ones often carry a space. */
export function setting(ctx: RunContext, key: string, fallback = ''): string { return ctx.credentials[key]?.trim() || fallback; }
export function secretFrom(ctx: RunContext, key: string, id: string, name: string, what = 'key'): string {
  const v = setting(ctx, key);
  if (!v) throw new ProviderError(id, 'auth', `Add your ${name} ${what} in AI sources first.`);
  if (/[^\x21-\x7e]/.test(v)) throw new ProviderError(id, 'auth', `Your ${name} ${what} has a space or symbol that does not belong. Copy it again.`);
  return v;
}
/** For addresses the user types. */
export function baseUrl(id: string, raw: string): string {
  let url: URL | undefined;
  try { url = new URL(raw); } catch { /* reported below */ }
  if (!url || !/^https?:$/.test(url.protocol) || url.username || url.password || url.search || url.hash)
    throw new ProviderError(id, 'invalid-input', 'That server address does not work. Use one like http://127.0.0.1:7717, with no password or extra parts.');
  // Anything sent over plain http can be read on the way, including the key.
  if (url.protocol === 'http:' && !/^(localhost|127(\.\d{1,3}){3}|\[::1\]|[\w-]+\.localhost)$/i.test(url.hostname))
    throw new ProviderError(id, 'invalid-input', 'Use an address that starts with https://. Plain http:// is allowed only for this computer, such as http://127.0.0.1:7717.');
  return url.href.replace(/\/+$/, '');
}

/** Turns a test call into a result the settings page can show. */
export async function checked(run: () => Promise<string>): Promise<CheckResult> {
  try { return { ok: true, message: await run() }; } catch (e) {
    if (e instanceof ProviderError && e.code !== 'cancelled') return { ok: false, message: e.message };
    throw e;
  }
}
export const roundUsd = (usd: number) => Math.round(usd * 10_000) / 10_000;
export const mimeOf = (blob: Blob, fallback: string) => blob.type.split(';')[0]?.trim() || fallback;
