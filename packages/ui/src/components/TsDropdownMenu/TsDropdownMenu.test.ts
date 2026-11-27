import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { expectNoA11yViolations } from '../../test/axe'
import TsDropdownMenu from './TsDropdownMenu.vue'

const items = [
  { id: 'edit', label: 'Edit' },
  { id: 'dup', label: 'Duplicate', disabled: true },
  { id: 'share', label: 'Share' },
  { id: 'del', label: 'Delete', danger: true },
]
let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function mountMenu(slots: Record<string, string> = {}) {
  wrapper = mount(TsDropdownMenu, {
    attachTo: document.body,
    props: { label: 'Actions', items },
    slots,
  })
  return wrapper
}
const trigger = () => document.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!
const menuItems = () => Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'))
const key = async (el: Element, k: string) => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
  await flushPromises()
}

describe('TsDropdownMenu', () => {
  it('AC-MNU-01 trigger is a button with aria-haspopup, aria-expanded and aria-controls when open', async () => {
    mountMenu()
    expect(trigger().tagName).toBe('BUTTON')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(trigger().hasAttribute('aria-controls')).toBe(false)
    trigger().click()
    await flushPromises()
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    const menu = document.getElementById(trigger().getAttribute('aria-controls')!)
    expect(menu?.getAttribute('role')).toBe('menu')
  })

  it('AC-MNU-02 menu has menuitems; disabled items are aria-disabled', async () => {
    mountMenu()
    trigger().click()
    await flushPromises()
    expect(menuItems().map((i) => i.textContent?.trim())).toEqual([
      'Edit',
      'Duplicate',
      'Share',
      'Delete',
    ])
    expect(menuItems()[1]!.getAttribute('aria-disabled')).toBe('true')
    expect(menuItems()[0]!.hasAttribute('aria-disabled')).toBe(false)
    expect(menuItems()[3]!.className).toContain('text-danger')
    expect(menuItems()[0]!.className).not.toContain('text-danger')
  })

  it.each(['Enter', ' ', 'ArrowDown'])(
    'AC-MNU-03 %j on the trigger opens and focuses the first item',
    async (k) => {
      mountMenu()
      await key(trigger(), k)
      expect(menuItems()).toHaveLength(4)
      expect(document.activeElement).toBe(menuItems()[0])
    },
  )

  it('AC-MNU-03 ArrowUp on the trigger opens and focuses the last item', async () => {
    mountMenu()
    await key(trigger(), 'ArrowUp')
    expect(document.activeElement).toBe(menuItems()[3])
  })

  it('AC-MNU-04 arrows move between items, wrapping and skipping disabled; Home/End jump', async () => {
    mountMenu()
    await key(trigger(), 'ArrowDown')
    await key(document.activeElement!, 'ArrowDown')
    expect(document.activeElement).toBe(menuItems()[2]) // skipped disabled
    await key(document.activeElement!, 'ArrowDown')
    await key(document.activeElement!, 'ArrowDown')
    expect(document.activeElement).toBe(menuItems()[0]) // wrapped
    await key(document.activeElement!, 'ArrowUp')
    expect(document.activeElement).toBe(menuItems()[3]) // wrapped backwards
    await key(document.activeElement!, 'Home')
    expect(document.activeElement).toBe(menuItems()[0])
    await key(document.activeElement!, 'End')
    expect(document.activeElement).toBe(menuItems()[3])
  })

  it('AC-MNU-05 click on an item emits select, closes and returns focus to the trigger', async () => {
    const w = mountMenu()
    trigger().click()
    await flushPromises()
    menuItems()[2]!.click()
    await flushPromises()
    expect(w.emitted('select')?.[0]).toEqual(['share'])
    expect(menuItems()).toHaveLength(0)
    expect(document.activeElement).toBe(trigger())
  })

  it.each(['Enter', ' '])('AC-MNU-05 %j on an item emits select and closes', async (k) => {
    const w = mountMenu()
    await key(trigger(), 'ArrowDown')
    await key(document.activeElement!, k)
    expect(w.emitted('select')?.[0]).toEqual(['edit'])
    expect(menuItems()).toHaveLength(0)
    expect(document.activeElement).toBe(trigger())
  })

  it('AC-MNU-05 disabled items do not emit select', async () => {
    const w = mountMenu()
    trigger().click()
    await flushPromises()
    menuItems()[1]!.click()
    await flushPromises()
    expect(w.emitted('select')).toBeUndefined()
    expect(menuItems()).toHaveLength(4)
  })

  it('AC-MNU-06 Escape closes and returns focus to the trigger', async () => {
    mountMenu()
    await key(trigger(), 'ArrowDown')
    await key(document.activeElement!, 'Escape')
    expect(menuItems()).toHaveLength(0)
    expect(document.activeElement).toBe(trigger())
  })

  it('AC-MNU-06 Tab closes the menu', async () => {
    mountMenu()
    await key(trigger(), 'ArrowDown')
    await key(document.activeElement!, 'Tab')
    expect(menuItems()).toHaveLength(0)
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
  })

  it('AC-MNU-06 clicking outside closes the menu', async () => {
    mountMenu()
    trigger().click()
    await flushPromises()
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await flushPromises()
    expect(menuItems()).toHaveLength(0)
  })

  it('AC-MNU-06 mousedown inside the menu does not close it', async () => {
    mountMenu()
    trigger().click()
    await flushPromises()
    menuItems()[0]!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await flushPromises()
    expect(menuItems()).toHaveLength(4)
  })

  it('AC-MNU-01 the trigger slot overrides the trigger content', () => {
    mountMenu({ trigger: '<em>More</em>' })
    expect(trigger().textContent).toContain('More')
  })

  it('AC-A11Y-01 has no axe violations closed and open', async () => {
    const w = mountMenu()
    await expectNoA11yViolations(w.element)
    trigger().click()
    await flushPromises()
    await expectNoA11yViolations(w.element)
  })
})
