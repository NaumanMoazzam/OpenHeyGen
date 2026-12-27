import { defineConfig } from 'vitest/config';

/** The runner is left out on purpose: it has no dependencies and uses node --test. Run it with npm run test:runner. */
export default defineConfig({ test: { include: ['packages/*/test/**/*.test.ts', 'apps/web/src/**/*.test.{ts,tsx,mts}'] } });
