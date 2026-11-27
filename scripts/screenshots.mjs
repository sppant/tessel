// Takes README screenshots from the built Storybook and demo (light and dark).
// Usage: pnpm build:ui && pnpm build:storybook && pnpm --filter @tessel/demo build && node scripts/screenshots.mjs
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const SB = 'http://localhost:6006'
const DEMO = 'http://localhost:3123'
const out = 'docs/screenshots'

const stories = [
  ['buttons', 'components-tsbutton--with-icons', null],
  ['form', 'components-tsinput--error-state', null],
  ['table', 'components-tstable--default', null],
  ['modal', 'components-tsmodal--open', null],
  ['tabs', 'components-tstabs--default', null],
  ['badges', 'components-tsbadge--all-variants', null],
]

const servers = [
  spawn('node', ['e2e/serve-static.mjs', 'packages/ui/storybook-static', '6006'], {
    stdio: 'ignore',
  }),
  spawn('node', ['apps/demo/.output/server/index.mjs'], {
    stdio: 'ignore',
    env: { ...process.env, PORT: '3123', HOST: '127.0.0.1' },
  }),
]
await new Promise((r) => setTimeout(r, 2500))

const browser = await chromium.launch()
try {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({
      viewport: { width: 900, height: 560 },
      deviceScaleFactor: 2,
    })
    const page = await context.newPage()
    for (const [name, id] of stories) {
      await page.goto(`${SB}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`)
      await page.waitForSelector('#storybook-root > *', { state: 'attached' })
      await page.waitForTimeout(600)
      // Overlays are full-viewport; everything else is cropped to the story itself.
      if (name === 'modal') await page.screenshot({ path: `${out}/${name}-${theme}.png` })
      else await page.locator('#storybook-root').screenshot({ path: `${out}/${name}-${theme}.png` })
    }
    await context.addCookies([{ name: 'ts-theme', value: theme, url: DEMO }])
    await page.setViewportSize({ width: 1180, height: 900 })
    await page.goto(`${DEMO}/`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${out}/demo-${theme}.png` })
    await context.close()
  }
} finally {
  await browser.close()
  servers.forEach((s) => s.kill())
}
