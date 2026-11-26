import { defineConfig } from '@playwright/test';

const channel = 'chrome';

export default defineConfig({
  testDir: './tests/visual',
  timeout: 120_000,
  updateSnapshots: 'none',
  globalSetup: './scripts/prepare-visual-baselines.mjs',
  use: { baseURL: 'http://localhost:4321', channel },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: false,
    timeout: 120_000,
  },
  expect: {
    toHaveScreenshot: {
      pathTemplate: 'test-results/visual-baselines/{arg}{ext}',
    },
  },
});
