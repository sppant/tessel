import axe from 'axe-core'
import { expect } from 'vitest'

/**
 * Runs axe-core on an element and fails with a readable list of violations.
 * Colour contrast is disabled here because jsdom has no layout/computed colours;
 * contrast is covered by the token contrast test and by Playwright on real pages.
 */
export async function expectNoA11yViolations(element: Element): Promise<void> {
  const results = await axe.run(element, {
    rules: { 'color-contrast': { enabled: false } },
  })
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  )
  expect(summary, summary.join('\n')).toEqual([])
}
