/** Fills in the browser features jsdom does not have. Drawing does nothing, and audio is text that says how long it is: "sec=6". */
import { Blob as NodeBlob, File as NodeFile } from 'node:buffer';

const RATE = 1000;
/** Popovers that are open. A browser opens one when the button that names it is pressed. */
let shown = new Set<Element>();
function toggle(e: Element, open: boolean): void {
  if (shown.has(e) === open) return;
  const tell = (type: string) => e.dispatchEvent(Object.assign(new Event(type), { oldState: open ? 'closed' : 'open', newState: open ? 'open' : 'closed' }));
  tell('beforetoggle'); if (open) shown.add(e); else shown.delete(e); tell('toggle');
}
const pressed = (e: Event) => { const id = (e.target as Element).closest('button')?.getAttribute('popovertarget'); const panel = id && document.getElementById(id); if (panel) toggle(panel, !shown.has(panel)); };
export const sound = (seconds: number, note = '') => new NodeBlob([`sec=${seconds};${note}`], { type: 'audio/wav' }) as unknown as Blob;

export function setUpBrowser(): void {
  const define = (target: object, values: Record<string, unknown>) => { for (const [k, value] of Object.entries(values)) Object.defineProperty(target, k, { value, configurable: true, writable: true }); };
  const paint = new Proxy({}, { get: (_, key) => (key === 'canvas' ? document.createElement('canvas') : () => ({ width: 10, addColorStop() {} })), set: () => true });
  // The database stand-in copies values with structuredClone, which only knows Node's own Blob.
  define(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true, Blob: NodeBlob, File: NodeFile,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), scrollTo() {},
    ResizeObserver: class { observe() {} disconnect() {} },
    createImageBitmap: async () => ({ width: 800, height: 800, close() {} }),
    OfflineAudioContext: class {
      async decodeAudioData(bytes: ArrayBuffer) {
        const seconds = Number(/^sec=([\d.]+)/.exec(new TextDecoder().decode(bytes))?.[1]);
        if (!Number.isFinite(seconds)) throw new Error('not audio');
        const samples = new Float32Array(Math.round(seconds * RATE)).fill(0.5);
        return { length: samples.length, numberOfChannels: 1, sampleRate: RATE, duration: seconds, getChannelData: () => samples };
      }
    },
  });
  define(URL, { createObjectURL: () => 'blob:test', revokeObjectURL() {} });
  define(Element.prototype, { scrollIntoView() {} });
  define(HTMLImageElement.prototype, { decode: async () => undefined });
  define(HTMLCanvasElement.prototype, { getContext: () => paint, toBlob: (done: (b: Blob) => void) => done(new NodeBlob(['picture'], { type: 'image/png' }) as unknown as Blob) });
  define(HTMLMediaElement.prototype, { load() {}, pause() {}, play: async () => undefined });
  // A browser answers as soon as an address is set. The length stays unknown here.
  Object.defineProperty(HTMLMediaElement.prototype, 'src', { configurable: true, get: () => '', set(this: HTMLMediaElement) { setTimeout(() => this.dispatchEvent(new Event('loadedmetadata'))); } });
  define(HTMLDialogElement.prototype, { showModal(this: HTMLDialogElement) { this.open = true; }, close(this: HTMLDialogElement) { this.open = false; } });
  define(HTMLElement.prototype, { showPopover(this: Element) { toggle(this, true); }, hidePopover(this: Element) { toggle(this, false); } });
  shown = new Set(); addEventListener('click', pressed);
}
