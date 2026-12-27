/** Starting points for a brand system: a name, colours in the order of ROLES, and a drawn card. All of it is our own. */
export type Look = 'glow' | 'panel' | 'frame' | 'bars' | 'grid' | 'serif' | 'line' | 'soft' | 'block' | 'stripe' | 'band' | 'split';
export type Purpose = 'personal' | 'course' | 'training' | 'channel' | 'property';
export interface Style { id: string; name: string; group: 'Modern' | 'Minimal' | 'Bold'; look: Look; fits: Purpose[]; colors: [background: string, text: string, accent: string, panel: string, ...rest: string[]] }
export const PURPOSES: Array<{ value: Purpose; label: string }> = [{ value: 'personal', label: 'Personal brand' }, { value: 'course', label: 'Courses' }, { value: 'training', label: 'Training at work' }, { value: 'channel', label: 'Channels' }, { value: 'property', label: 'Property' }];
/** What each colour of a system is for, in order. */
export const ROLES = ['Background', 'Main text', 'Accent', 'Panel', 'Dark panel', 'Second text'];
export const MAX_COLORS = 8;

export const styles: Style[] = [
  { id: 'lagoon-light', name: 'Lagoon light', group: 'Modern', look: 'glow', fits: ['personal', 'training', 'property'], colors: ['#cfe9e6', '#0f3b3e', '#1f8a83', '#ffffff', '#0f3b3e'] },
  { id: 'plum-note', name: 'Plum note', group: 'Modern', look: 'panel', fits: ['course', 'personal'], colors: ['#f3eef7', '#2c1937', '#8b2f72', '#ffffff', '#47204a'] },
  { id: 'pine-desk', name: 'Pine desk', group: 'Modern', look: 'frame', fits: ['training', 'property'], colors: ['#22332b', '#f3eedd', '#d79a3c', '#f3eedd', '#16211c'] },
  { id: 'night-shift', name: 'Night shift', group: 'Modern', look: 'bars', fits: ['channel', 'course'], colors: ['#17181b', '#f5f5f2', '#e25b45', '#2a2c31', '#0d0e10'] },
  { id: 'field-guide', name: 'Field guide', group: 'Modern', look: 'grid', fits: ['course', 'training'], colors: ['#e9ebe4', '#1b1f1a', '#4c7a34', '#ffffff', '#2b3229'] },
  { id: 'first-snow', name: 'First snow', group: 'Minimal', look: 'soft', fits: ['personal', 'property'], colors: ['#f6f7f8', '#30363c', '#7d9fb5', '#ffffff', '#30363c'] },
  { id: 'letterpress', name: 'Letterpress', group: 'Minimal', look: 'serif', fits: ['property', 'personal'], colors: ['#ebe6df', '#2a2521', '#8c5a3b', '#f7f4ef', '#3a322c'] },
  { id: 'lemon-paper', name: 'Lemon paper', group: 'Minimal', look: 'line', fits: ['course', 'channel'], colors: ['#f8f8dc', '#33341f', '#8a8b2a', '#ffffff', '#45462a'] },
  { id: 'rose-frame', name: 'Rose frame', group: 'Minimal', look: 'frame', fits: ['channel', 'personal'], colors: ['#e58aa8', '#fff3f6', '#ffd0dc', '#1c1518', '#1c1518'] },
  { id: 'poster-day', name: 'Poster day', group: 'Bold', look: 'block', fits: ['channel', 'course'], colors: ['#fdfbf1', '#141414', '#f0b429', '#8ed1c6', '#141414'] },
  { id: 'market-stripe', name: 'Market stripe', group: 'Bold', look: 'stripe', fits: ['channel', 'property'], colors: ['#e9dfc9', '#20160f', '#e2793a', '#3f7d73', '#b23a63'] },
  { id: 'signal-hour', name: 'Signal hour', group: 'Bold', look: 'band', fits: ['channel', 'training'], colors: ['#1a1a1a', '#f2d338', '#f2d338', '#2c2c2c', '#0c0c0c'] },
  { id: 'coral-press', name: 'Coral press', group: 'Bold', look: 'split', fits: ['personal', 'property'], colors: ['#f2ece3', '#1e1c1a', '#d35f55', '#ffffff', '#2a2624'] },
];
/** Black or white, whichever is easier to read on the colour. */
export function readable(hex: string): string {
  const n = /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : 0xffffff;
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#111111' : '#ffffff';
}
