/** Writes the licences of everything bundled into the page. With --check it only fails when the file is out of date. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const OUT = 'apps/web/public/third-party-notices.txt';
/** What ends up in the built page. Build and test tools are not shipped, so they are not listed. */
const bundled = ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/figtree', '@fontsource-variable/dm-sans', '@fontsource-variable/outfit'];
const known = new Set([...bundled]);
for (const [name] of Object.entries(JSON.parse(readFileSync('apps/web/package.json', 'utf8')).dependencies ?? {}).concat(Object.entries(JSON.parse(readFileSync('packages/ui-theme/package.json', 'utf8')).dependencies ?? {})))
  if (!name.startsWith('@openheygen/') && !known.has(name)) { console.error(`Add ${name} to scripts/notices.mjs, because it is shipped in the page.`); process.exit(1); }

const parts = bundled.map((name) => {
  const { license, version } = JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'));
  return `${name} ${version} (${license})\n\n${readFileSync(`node_modules/${name}/LICENSE`, 'utf8').trim().replace(/[ \t]+$/gm, '')}\n`;
});
const text = `This page includes the following work by other people.\n\n${parts.join(`\n${'-'.repeat(72)}\n\n`)}`;
if (process.argv.includes('--check')) {
  let now = ''; try { now = readFileSync(OUT, 'utf8'); } catch { /* reported below */ }
  if (now !== text) { console.error('Third-party notices are out of date. Run: npm run notices'); process.exit(1); }
  console.log('Third-party notices OK');
} else { mkdirSync(dirname(OUT), { recursive: true }); writeFileSync(OUT, text); console.log(`Wrote ${OUT}`); }
