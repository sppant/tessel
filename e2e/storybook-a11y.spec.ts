import { expect, test } from '@playwright/test'
import { STORYBOOK, openStory, scanStory } from './helpers'

interface IndexEntry {
  id: string
  type: 'story' | 'docs'
}

// AC-A11Y-02: every story page has zero axe violations in light and dark theme.
// Colour contrast IS checked here (real browser, real computed colours).
test.describe('axe scan of every story', () => {
  let ids: string[] = []

  test.beforeAll(async ({ request }) => {
    const response = await request.get(`${STORYBOOK}/index.json`)
    const index = (await response.json()) as { entries: Record<string, IndexEntry> }
    ids = Object.values(index.entries)
      .filter((entry) => entry.type === 'story')
      .map((entry) => entry.id)
  })

  test('the index lists stories', () => {
    expect(ids.length).toBeGreaterThan(100)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`AC-A11Y-02 no violations in ${theme} theme`, async ({ page }) => {
      test.setTimeout(10 * 60 * 1000)
      const failures: string[] = []
      for (const id of ids) {
        await openStory(page, id, theme)
        await page.waitForTimeout(150) // let play functions and transitions settle
        const results = await scanStory(page)
        for (const v of results.violations) {
          failures.push(
            `${id} [${theme}] ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
          )
        }
      }
      expect(failures, failures.join('\n')).toEqual([])
    })
  }
})
