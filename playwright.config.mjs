import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4191/OpenHeyGen/';

export default defineConfig({
  testDir: './scripts/browser',
  testMatch: '**/*.browser.mjs',
  use: { baseURL, reducedMotion: 'reduce', serviceWorkers: 'block', screenshot: 'only-on-failure' },
  webServer: {
    command: 'vite preview apps/web --host 127.0.0.1 --port 4191 --strictPort --base /OpenHeyGen/',
    url: baseURL,
  },
});
