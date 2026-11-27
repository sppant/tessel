import { expect, test } from '@playwright/test'
import { openStory } from './helpers'

test.describe('Modal', () => {
  test('AC-MOD-02/03/04/06 focus moves in, stays trapped, Escape closes, focus returns', async ({
    page,
  }) => {
    await openStory(page, 'components-tsmodal--default')
    const opener = page.getByRole('button', { name: 'Open modal' })
    await opener.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await expect(dialog.locator(':focus')).toHaveCount(1)

    // Tab many more times than there are controls: focus must never leave the dialog.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    }
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Shift+Tab')
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })
})

test.describe('Tabs', () => {
  test('AC-TAB-03 arrow keys, Home and End move focus and selection', async ({ page }) => {
    await openStory(page, 'components-tstabs--default')
    const tabs = page.getByRole('tab')
    const count = await tabs.count()
    expect(count).toBeGreaterThan(2)

    await tabs.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(1)).toBeFocused()
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('End')
    await expect(tabs.nth(count - 1)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight') // wraps
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowLeft') // wraps back
    await expect(tabs.nth(count - 1)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Home')
    await expect(tabs.first()).toBeFocused()
    await expect(page.getByRole('tabpanel')).toHaveCount(1)
  })
})

test.describe('Dropdown menu', () => {
  test('AC-MNU-03/04/05/06 keyboard open, navigate, select and close', async ({ page }) => {
    await openStory(page, 'components-tsdropdownmenu--default')
    const trigger = page.getByRole('button', { name: 'Actions' })
    await trigger.focus()
    await page.keyboard.press('ArrowDown')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')

    const items = page.getByRole('menuitem')
    await expect(items.first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(items.nth(1)).toBeFocused()
    await page.keyboard.press('ArrowDown') // skips the disabled "Archive"
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused()
    await page.keyboard.press('ArrowDown') // wraps
    await expect(items.first()).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toBeFocused()

    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter') // selects the first item
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toBeFocused()
  })
})

test.describe('Toast', () => {
  test('AC-TST-01/02/04/05 live region announces, danger is an alert, focus stays put', async ({
    page,
  }) => {
    await openStory(page, 'components-tstoaster--default')
    const region = page.getByRole('region', { name: 'Notifications' })
    await expect(region).toBeAttached()
    await expect(region.locator('[aria-live="polite"]')).toBeAttached()

    const trigger = page.getByRole('button', { name: 'Danger' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(region.getByRole('alert')).toBeVisible()
    await expect(trigger).toBeFocused()

    await page.getByRole('button', { name: 'Success' }).click()
    await expect(region.getByRole('status')).toBeVisible()

    await region
      .getByRole('button', { name: /dismiss/i })
      .first()
      .click()
    await expect(region.getByRole('alert')).toHaveCount(0)
  })
})

test.describe('Form validation', () => {
  test('AC-INP-04 an error is announced and wired to the field', async ({ page }) => {
    await openStory(page, 'components-tsinput--error-state')
    const input = page.getByLabel('Email')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    const alert = page.getByRole('alert')
    await expect(alert).toHaveText('Enter a valid email address.')
    const describedBy = await input.getAttribute('aria-describedby')
    const alertId = await alert.getAttribute('id')
    expect(describedBy?.split(' ')).toContain(alertId)
  })
})
