import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { expectNoA11yViolations } from '../../test/axe'
import TsTabs from './TsTabs.vue'

const tabs = [
  { value: 'one', label: 'One' },
  { value: 'two', label: 'Two', disabled: true },
  { value: 'three', label: 'Three' },
  { value: 'four', label: 'Four' },
]
let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function mountTabs(props: Record<string, unknown> = {}) {
  wrapper = mount(TsTabs, {
    attachTo: document.body,
    props: { tabs, label: 'Sections', ...props },
    slots: {
      'panel-one': '<p>Panel one</p>',
      'panel-two': '<p>Panel two</p>',
      'panel-three': '<p>Panel three</p>',
      'panel-four': '<p>Panel four</p>',
    },
  })
  return wrapper
}
const tabEls = (w: VueWrapper) => w.findAll('[role="tab"]')
const press = async (el: { element: Element }, k: string) => {
  el.element.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
  )
  await nextTick()
}

describe('TsTabs', () => {
  it('AC-TAB-01 renders tablist, tabs, panels and cross-references', () => {
    const w = mountTabs()
    const list = w.get('[role="tablist"]')
    expect(list.attributes('aria-label')).toBe('Sections')
    expect(list.findAll('[role="tab"]')).toHaveLength(4)
    const panels = w.findAll('[role="tabpanel"]')
    expect(panels).toHaveLength(4)
    tabEls(w).forEach((tab, i) => {
      const panel = document.getElementById(tab.attributes('aria-controls')!)
      expect(panel).toBe(panels[i]!.element)
      expect(panel!.getAttribute('aria-labelledby')).toBe(tab.attributes('id'))
    })
    const ids = [...tabEls(w), ...panels].map((e) => e.attributes('id'))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('AC-TAB-02 only the selected tab is aria-selected/tabindex=0 and its panel visible', () => {
    const w = mountTabs({ modelValue: 'three' })
    tabEls(w).forEach((t) => {
      const sel = t.text() === 'Three'
      expect(t.attributes('aria-selected')).toBe(String(sel))
      expect(t.attributes('tabindex')).toBe(sel ? '0' : '-1')
    })
    const panels = w.findAll('[role="tabpanel"]')
    expect(panels.map((p) => p.attributes('hidden') === undefined)).toEqual([
      false,
      false,
      true,
      false,
    ])
  })

  it('AC-TAB-03 arrow keys move focus and selection, wrapping and skipping disabled', async () => {
    const w = mountTabs()
    const t = tabEls(w)
    ;(t[0]!.element as HTMLElement).focus()
    await press(t[0]!, 'ArrowRight') // skips disabled "two"
    expect(document.activeElement).toBe(t[2]!.element)
    expect(t[2]!.attributes('aria-selected')).toBe('true')
    await press(t[2]!, 'ArrowRight')
    await press(t[3]!, 'ArrowRight') // wraps to one
    expect(document.activeElement).toBe(t[0]!.element)
    await press(t[0]!, 'ArrowLeft') // wraps to four
    expect(document.activeElement).toBe(t[3]!.element)
    await press(t[3]!, 'Home')
    expect(document.activeElement).toBe(t[0]!.element)
    await press(t[0]!, 'End')
    expect(document.activeElement).toBe(t[3]!.element)
  })

  it('AC-TAB-03 ArrowLeft skips a disabled tab', async () => {
    const w = mountTabs({ modelValue: 'three' })
    const t = tabEls(w)
    await press(t[2]!, 'ArrowLeft')
    expect(document.activeElement).toBe(t[0]!.element)
  })

  it('AC-TAB-04 initial value is the first enabled tab; click and keys emit update:modelValue', async () => {
    const w = mountTabs({ tabs: [{ value: 'a', label: 'A', disabled: true }, ...tabs] })
    expect(tabEls(w)[1]!.attributes('aria-selected')).toBe('true')
    await tabEls(w)[3]!.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['three'])
    await press(tabEls(w)[3]!, 'ArrowRight')
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['four'])
  })

  it('AC-TAB-04 works with v-model in a parent', async () => {
    const value = ref('one')
    const Parent = defineComponent({
      setup: () => () =>
        h(TsTabs, {
          tabs,
          modelValue: value.value,
          'onUpdate:modelValue': (v: string) => (value.value = v),
        }),
    })
    const w = mount(Parent, { attachTo: document.body })
    await w.findAll('[role="tab"]')[2]!.trigger('click')
    expect(value.value).toBe('three')
    expect(w.findAll('[role="tab"]')[2]!.attributes('aria-selected')).toBe('true')
    w.unmount()
  })

  it('AC-TAB-04 a disabled tab cannot be selected by click', async () => {
    const w = mountTabs()
    await tabEls(w)[1]!.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('AC-TAB-05 renders panel-<value> slot content in the matching panel', () => {
    const w = mountTabs()
    const panels = w.findAll('[role="tabpanel"]')
    expect(panels[0]!.text()).toBe('Panel one')
    expect(panels[2]!.text()).toBe('Panel three')
  })

  it('AC-A11Y-01 has no axe violations by default and with another tab selected', async () => {
    const w = mountTabs()
    await expectNoA11yViolations(w.element)
    await w.setProps({ modelValue: 'three' })
    await expectNoA11yViolations(w.element)
  })
})
