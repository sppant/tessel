import { defineConfig, devices } from '@playwright/test'

const STORYBOOK_PORT = 6006
const DEMO_PORT = 3123

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Both servers serve already-built output: run `pnpm build:ui`, `pnpm build:storybook`
  // and `pnpm --filter @tessel/demo build` first (CI does).
  webServer: [
    {
      command: `node e2e/serve-static.mjs packages/ui/storybook-static ${STORYBOOK_PORT}`,
      url: `http://localhost:${STORYBOOK_PORT}/iframe.html`,
      reuseExistingServer: !process.env['CI'],
    },
    {
      command: 'node apps/demo/.output/server/index.mjs',
      env: { PORT: String(DEMO_PORT), HOST: '127.0.0.1' },
      url: `http://localhost:${DEMO_PORT}/`,
      reuseExistingServer: !process.env['CI'],
    },
  ],
})
