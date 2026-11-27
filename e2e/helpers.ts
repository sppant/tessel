import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

export const STORYBOOK = 'http://localhost:6006'
export const DEMO = 'http://localhost:3123'

/** Opens a single story in the preview iframe and waits until it has rendered. */
export async function openStory(page: Page, id: string, theme: 'light' | 'dark' = 'light') {
  await page.goto(`${STORYBOOK}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`)
  await page.waitForSelector('#storybook-root > *, #storybook-docs', { state: 'attached' })
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') !== null)
}

/**
 * Runs axe on the story root. Storybook's a11y addon also runs axe when a story renders, and axe
 * allows one run at a time, so retry briefly when it reports that a run is already in progress.
 */
export async function scanStory(page: Page) {
  let lastError: unknown
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      return await new AxeBuilder({ page }).include('#storybook-root').analyze()
    } catch (error) {
      lastError = error
      if (!String(error).includes('already running')) throw error
      await page.waitForTimeout(300)
    }
  }
  throw lastError
}
