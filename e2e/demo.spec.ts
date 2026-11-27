import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { DEMO } from './helpers'

test('AC-NUXT-01 the settings page is server-rendered', async ({ request }) => {
  const html = await (await request.get(`${DEMO}/`)).text()
  expect(html).toContain('<h1')
  expect(html).toMatch(/<h1[^>]*>Settings<\/h1>/)
})

test('AC-NUXT-02 theme toggle switches data-theme and persists across reloads', async ({
  page,
}) => {
  await page.goto(`${DEMO}/`)
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.getByTestId('theme-toggle').click()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
})

for (const theme of ['light', 'dark'] as const) {
  test(`AC-NUXT-02 no axe violations in ${theme} theme`, async ({ page, context }) => {
    await context.addCookies([{ name: 'ts-theme', value: theme, url: DEMO }])
    await page.goto(`${DEMO}/`)
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    const results = await new AxeBuilder({ page }).analyze()
    const summary = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    )
    expect(summary, summary.join('\n')).toEqual([])
  })
}

test('settings form: empty submit shows errors and focuses the first invalid field', async ({
  page,
}) => {
  await page.goto(`${DEMO}/`)
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: 'Save changes' }).click()
  const invalid = page.locator('[aria-invalid="true"]')
  await expect(invalid.first()).toBeVisible()
  await expect(invalid.first()).toBeFocused()
  await expect(page.getByRole('alert').first()).toBeVisible()
})
