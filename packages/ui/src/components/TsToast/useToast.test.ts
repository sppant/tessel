import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { expectNoA11yViolations } from '../../test/axe'
import TsToaster from './TsToaster.vue'
import { useToast } from './useToast'

let wrapper: VueWrapper | undefined
const api = useToast()

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  api.toasts.value.map((t) => t.id).forEach(api.dismiss)
  vi.useRealTimers()
  document.body.innerHTML = ''
})

const mountToaster = (props: Record<string, unknown> = {}) => {
  wrapper = mount(TsToaster, { attachTo: document.body, props })
  return wrapper
}
const items = (w: VueWrapper) => w.findAll('li')
const tick = async (ms: number) => {
  await vi.advanceTimersByTimeAsync(ms)
  await nextTick()
}

describe('useToast / TsToaster', () => {
  it('AC-TST-01 renders a persistent labelled region with an aria-live=polite area, even when empty', () => {
    const w = mountToaster()
    const region = w.get('[role="region"]')
    expect(region.attributes('aria-label')).toBe('Notifications')
    expect(region.find('[aria-live="polite"]').exists()).toBe(true)
    expect(items(w)).toHaveLength(0)
  })

  it('AC-TST-01 the region label is configurable', () => {
    const w = mountToaster({ label: 'Alerts' })
    expect(w.get('[role="region"]').attributes('aria-label')).toBe('Alerts')
  })

  it('AC-TST-02 toast() adds an item and returns a unique id', async () => {
    const w = mountToaster()
    const a = api.toast({ title: 'Saved', description: 'All good', variant: 'success' })
    const b = api.toast({ title: 'Other' })
    await nextTick()
    expect(a).not.toBe(b)
    expect(items(w)).toHaveLength(2)
    expect(items(w)[0]!.text()).toContain('Saved')
    expect(items(w)[0]!.text()).toContain('All good')
    expect(items(w)[0]!.get('[data-variant]').attributes('data-variant')).toBe('success')
    expect(api.toasts.value.map((t) => t.id)).toEqual([a, b])
  })

  it('AC-TST-02 the danger variant uses role=alert, others role=status', async () => {
    const w = mountToaster()
    api.toast({ title: 'Oops', variant: 'danger' })
    api.toast({ title: 'FYI', variant: 'info' })
    api.toast({ title: 'Plain' })
    await nextTick()
    const roles = items(w).map((li) => li.get('[data-variant]').attributes('role'))
    expect(roles).toEqual(['alert', 'status', 'status'])
  })

  it('AC-TST-03 auto-dismisses after the default 5000 ms', async () => {
    const w = mountToaster()
    api.toast({ title: 'Soon gone' })
    await nextTick()
    await tick(4999)
    expect(items(w)).toHaveLength(1)
    await tick(1)
    expect(items(w)).toHaveLength(0)
  })

  it('AC-TST-03 honours a custom duration and duration 0 persists', async () => {
    const w = mountToaster()
    api.toast({ title: 'Short', duration: 1000 })
    api.toast({ title: 'Sticky', duration: 0 })
    await nextTick()
    await tick(1000)
    expect(items(w).map((i) => i.text())).toEqual([expect.stringContaining('Sticky')])
    await tick(60000)
    expect(items(w)).toHaveLength(1)
  })

  it('AC-TST-03 the timer pauses on hover and resumes with the remaining time on leave', async () => {
    const w = mountToaster()
    api.toast({ title: 'Hover me', duration: 1000 })
    await nextTick()
    await tick(600)
    await items(w)[0]!.get('[data-variant]').trigger('mouseenter')
    await tick(10000)
    expect(items(w)).toHaveLength(1)
    await items(w)[0]!.get('[data-variant]').trigger('mouseleave')
    await tick(399)
    expect(items(w)).toHaveLength(1)
    await tick(1)
    expect(items(w)).toHaveLength(0)
  })

  it('AC-TST-03 the timer pauses while focus is within and resumes when focus leaves', async () => {
    const w = mountToaster()
    api.toast({ title: 'Focus me', duration: 1000 })
    await nextTick()
    const root = items(w)[0]!.get('[data-variant]')
    const button = root.get('button')
    ;(button.element as HTMLElement).focus()
    await tick(5000)
    expect(items(w)).toHaveLength(1)
    ;(button.element as HTMLElement).blur()
    await tick(1000)
    expect(items(w)).toHaveLength(0)
  })

  it('AC-TST-04 the dismiss button has an accessible name and removes the toast', async () => {
    const w = mountToaster()
    api.toast({ title: 'Closable', duration: 0 })
    await nextTick()
    const button = w.get('button')
    expect(button.attributes('aria-label')).toBe('Dismiss notification')
    await button.trigger('click')
    expect(items(w)).toHaveLength(0)
  })

  it('AC-TST-04 dismiss(id) removes the toast', async () => {
    const w = mountToaster()
    const id = api.toast({ title: 'By id', duration: 0 })
    api.toast({ title: 'Stays', duration: 0 })
    await nextTick()
    api.dismiss(id)
    await nextTick()
    expect(items(w)).toHaveLength(1)
    expect(items(w)[0]!.text()).toContain('Stays')
  })

  it('AC-TST-05 showing a toast does not move keyboard focus', async () => {
    const input = document.createElement('input')
    document.body.appendChild(input)
    input.focus()
    mountToaster()
    api.toast({ title: 'Quiet', variant: 'danger' })
    await nextTick()
    expect(document.activeElement).toBe(input)
  })

  it('AC-TST-02 toast() on the server returns an id but does not mutate state', async () => {
    const realWindow = globalThis.window
    Object.defineProperty(globalThis, 'window', { value: undefined, configurable: true })
    try {
      const id = api.toast({ title: 'ssr' })
      expect(typeof id).toBe('string')
    } finally {
      Object.defineProperty(globalThis, 'window', { value: realWindow, configurable: true })
    }
    expect(api.toasts.value).toHaveLength(0)
  })

  it('AC-A11Y-01 has no axe violations empty and with toasts of every variant', async () => {
    vi.useRealTimers() // axe-core schedules with real timers
    const w = mountToaster()
    await expectNoA11yViolations(w.element)
    for (const variant of ['neutral', 'success', 'warning', 'danger', 'info'] as const) {
      api.toast({ title: `${variant} title`, description: 'Details', variant, duration: 0 })
    }
    await flushPromises()
    expect(items(w)).toHaveLength(5)
    await expectNoA11yViolations(w.element)
  })
})
