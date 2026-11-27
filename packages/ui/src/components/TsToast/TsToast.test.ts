import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { expectNoA11yViolations } from '../../test/axe'
import TsToast from './TsToast.vue'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('TsToast', () => {
  it('AC-TST-02 renders title and description with role=status by default', () => {
    const w = mount(TsToast, { props: { title: 'Hi', description: 'There' } })
    expect(w.attributes('role')).toBe('status')
    expect(w.text()).toContain('Hi')
    expect(w.text()).toContain('There')
  })

  it('AC-TST-02 danger renders role=alert', () => {
    expect(mount(TsToast, { props: { title: 'x', variant: 'danger' } }).attributes('role')).toBe(
      'alert',
    )
  })

  it('AC-TST-03 emits dismiss after duration, never when duration is 0', async () => {
    const a = mount(TsToast, { props: { title: 'a', duration: 200 } })
    const b = mount(TsToast, { props: { title: 'b', duration: 0 } })
    await vi.advanceTimersByTimeAsync(5000)
    expect(a.emitted('dismiss')).toHaveLength(1)
    expect(b.emitted('dismiss')).toBeUndefined()
  })

  it('AC-TST-04 the dismiss button emits dismiss', async () => {
    const w = mount(TsToast, { props: { title: 'a', duration: 0 } })
    await w.get('button').trigger('click')
    expect(w.emitted('dismiss')).toHaveLength(1)
  })

  it('AC-TST-03 unmounting clears the timer', async () => {
    const w = mount(TsToast, { props: { title: 'a', duration: 100 } })
    w.unmount()
    await vi.advanceTimersByTimeAsync(1000)
    expect(w.emitted('dismiss')).toBeUndefined()
  })

  it('AC-A11Y-01 has no axe violations per variant', async () => {
    vi.useRealTimers()
    for (const variant of ['neutral', 'success', 'warning', 'danger', 'info'] as const) {
      const w = mount(TsToast, {
        attachTo: document.body,
        props: { title: 'T', description: 'D', variant, duration: 0 },
      })
      await nextTick()
      await expectNoA11yViolations(w.element)
      w.unmount()
    }
  })
})
