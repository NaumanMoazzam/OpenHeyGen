/** Writes docs/todo.md from the stub lists. With --check it only fails when something is out of date or not used. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RUNS, stubAreas } from '../apps/web/src/stubs/index.ts';

const OUT = 'docs/todo.md'; const HERE = 'apps/web/src';
const TITLES = { frame: 'Frame, home and workspace', studio: 'Studio', library: 'Projects and sharing', brand: 'Brand, templates and translation', avatar: 'Avatars and voices', apps: 'Apps' };
const files = readdirSync(HERE, { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !f.startsWith('stubs')).map((f) => readFileSync(join(HERE, f), 'utf8')).join('\n');
const problems = []; const seen = new Set();
for (const [area, list] of Object.entries(stubAreas)) for (const [id, s] of Object.entries(list)) {
  if (seen.has(id)) problems.push(`${id} is listed twice.`); seen.add(id);
  if (!files.includes(`'${id}'`) && !files.includes(`"${id}"`)) problems.push(`${area}: ${id} is not used on any page. Remove it from the list.`);
  if (!existsSync(s.start)) problems.push(`${area}: ${id} starts in ${s.start}, which does not exist.`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const text = `# What is left to build

Every control below is in its final place in the app, but the part that does the work is missing. Pressing it says so.
Pick one, open an issue so nobody does it twice, and read [CONTRIBUTING.md](../CONTRIBUTING.md#finish-a-stub).

This file is written by \`npm run stubs\`. Change the lists in \`apps/web/src/stubs\` instead.

${Object.entries(stubAreas).filter(([, l]) => Object.keys(l).length).map(([area, list]) => `## ${TITLES[area]}

${Object.entries(list).map(([id, s]) => `### ${s.title}\n\n${s.will}\n\n- Needs: ${s.needs}\n- ${RUNS[s.runs]}\n- Start in [${s.start}](../${s.start}), id \`${id}\``).join('\n\n')}`).join('\n\n')}
`;
if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) { console.error('The list of unfinished parts is out of date. Run: npm run stubs'); process.exit(1); }
  console.log(`Unfinished parts listed: ${seen.size}`);
} else { writeFileSync(OUT, text); console.log(`Wrote ${OUT} with ${seen.size} parts`); }
