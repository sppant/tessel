import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { expectNoA11yViolations } from '../../test/axe'
import TsTooltip from './TsTooltip.vue'

let wrapper: VueWrapper | undefined
beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.useRealTimers()
})

function mountTip(props: Record<string, unknown> = {}) {
  wrapper = mount(TsTooltip, {
    attachTo: document.body,
    props: { text: 'Save your work', ...props },
    slots: { default: '<button id="trigger">Save</button>' },
  })
  return wrapper
}
const tip = (w: VueWrapper) => w.find('[role="tooltip"]')
const settle = async (ms = 0) => {
  await vi.advanceTimersByTimeAsync(ms)
  await nextTick()
}

describe('TsTooltip', () => {
  it('AC-TIP-01 tooltip has role=tooltip and trigger references it while visible', async () => {
    const w = mountTip()
    const trigger = w.get('#trigger')
    expect(trigger.attributes('aria-describedby')).toBeUndefined()
    await w.trigger('mouseenter')
    await settle(300)
    expect(tip(w).exists()).toBe(true)
    expect(trigger.attributes('aria-describedby')).toBe(tip(w).attributes('id'))
  })

  it('AC-TIP-01 ids are unique across tooltips in one app', async () => {
    const Two = defineComponent({
      components: { TsTooltip },
      template:
        '<div><TsTooltip text="a" :delay="0"><button>A</button></TsTooltip><TsTooltip text="b" :delay="0"><button>B</button></TsTooltip></div>',
    })
    const w = mount(Two, { attachTo: document.body })
    for (const t of w.findAllComponents(TsTooltip)) await t.trigger('mouseenter')
    await settle()
    const ids = w.findAll('[role="tooltip"]').map((t) => t.attributes('id'))
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    w.unmount()
  })

  it('AC-TIP-02 shows on hover after the delay and hides on leave', async () => {
    const w = mountTip({ delay: 300 })
    await w.trigger('mouseenter')
    await settle(299)
    expect(tip(w).exists()).toBe(false)
    await settle(1)
    expect(tip(w).exists()).toBe(true)
    await w.trigger('mouseleave')
    await settle()
    expect(tip(w).exists()).toBe(false)
    expect(w.get('#trigger').attributes('aria-describedby')).toBeUndefined()
  })

  it('AC-TIP-02 leaving before the delay cancels showing', async () => {
    const w = mountTip()
    await w.trigger('mouseenter')
    await settle(100)
    await w.trigger('mouseleave')
    await settle(500)
    expect(tip(w).exists()).toBe(false)
  })

  it('AC-TIP-02 shows on keyboard focus and hides on blur', async () => {
    const w = mountTip()
    ;(w.get('#trigger').element as HTMLElement).focus()
    await settle(300)
    expect(tip(w).exists()).toBe(true)
    ;(w.get('#trigger').element as HTMLElement).blur()
    await settle()
    expect(tip(w).exists()).toBe(false)
  })

  it('AC-TIP-03 Escape hides it without moving focus', async () => {
    const w = mountTip()
    const trigger = w.get('#trigger').element as HTMLElement
    trigger.focus()
    await settle(300)
    expect(tip(w).exists()).toBe(true)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle()
    expect(tip(w).exists()).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it.each(['top', 'bottom', 'left', 'right'] as const)(
    'AC-TIP-04 reflects placement=%s as data-placement',
    async (placement) => {
      const w = mountTip({ placement, delay: 0 })
      await w.trigger('mouseenter')
      await settle()
      expect(tip(w).attributes('data-placement')).toBe(placement)
    },
  )

  it('AC-TIP-04 defaults to top', async () => {
    const w = mountTip({ delay: 0 })
    await w.trigger('mouseenter')
    await settle()
    expect(tip(w).attributes('data-placement')).toBe('top')
  })

  it('AC-TIP-05 hovering the tooltip keeps it visible (pointer moves trigger -> tooltip within the wrapper)', async () => {
    const w = mountTip({ delay: 0 })
    await w.trigger('mouseenter')
    await settle()
    // The tooltip is a descendant of the hover target, so moving onto it never leaves the wrapper:
    expect(w.element.contains(tip(w).element)).toBe(true)
    await tip(w).trigger('mouseover')
    await settle(1000)
    expect(tip(w).exists()).toBe(true)
  })

  it('AC-A11Y-01 has no axe violations hidden and visible', async () => {
    vi.useRealTimers() // axe-core schedules with real timers
    const w = mountTip({ delay: 0 })
    await expectNoA11yViolations(w.element)
    await w.trigger('mouseenter')
    await nextTick()
    await nextTick()
    expect(tip(w).exists()).toBe(true)
    await expectNoA11yViolations(w.element)
  })
})
