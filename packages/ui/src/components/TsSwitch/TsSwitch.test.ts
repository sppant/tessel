import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsSwitch from './TsSwitch.vue'

// Generated ids repeat across separate mounts, so unmount after each test.
enableAutoUnmount(afterEach)

const render = (props: Record<string, unknown> = {}) =>
  mount(TsSwitch, { props: { label: 'Notifications', ...props }, attachTo: document.body })

describe('TsSwitch', () => {
  it('AC-SWT-01 renders a focusable role=switch with aria-checked reflecting modelValue', async () => {
    const w = render()
    const sw = w.find('[role="switch"]')
    expect(sw.exists()).toBe(true)
    expect(sw.element.tagName).toBe('BUTTON')
    expect(sw.attributes('aria-checked')).toBe('false')
    ;(sw.element as HTMLElement).focus()
    expect(document.activeElement).toBe(sw.element)
    await w.setProps({ modelValue: true })
    expect(w.find('[role="switch"]').attributes('aria-checked')).toBe('true')
  })

  it('AC-SWT-02 click toggles and emits update:modelValue', async () => {
    const w = render({ modelValue: false })
    await w.find('button').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true])
    await w.setProps({ modelValue: true })
    await w.find('button').trigger('click')
    expect(w.emitted('update:modelValue')?.[1]).toEqual([false])
  })

  it('AC-SWT-02 Space toggles once and prevents default', async () => {
    const w = render()
    const down = new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true })
    w.find('button').element.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')).toEqual([[true]])
    const up = new KeyboardEvent('keyup', { key: ' ', cancelable: true, bubbles: true })
    w.find('button').element.dispatchEvent(up)
    expect(up.defaultPrevented).toBe(true) // suppresses native click-on-keyup, so no double toggle
    expect(w.emitted('update:modelValue')).toHaveLength(1)
  })

  it('AC-SWT-02 Enter toggles once and prevents default', async () => {
    const w = render()
    const down = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true })
    w.find('button').element.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')).toEqual([[true]])
  })

  it('AC-SWT-02 other keys do nothing', async () => {
    const w = render()
    await w.find('button').trigger('keydown', { key: 'a' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('AC-SWT-02 clicking the label text toggles', async () => {
    const w = render()
    await w.find('span[id$="-label"]').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true])
  })

  it('AC-SWT-03 label is the accessible name via aria-labelledby', () => {
    const w = render()
    const labelId = w.find('button').attributes('aria-labelledby')!
    expect(document.getElementById(labelId)?.textContent?.trim()).toBe('Notifications')
  })

  it('AC-SWT-03 hint is in aria-describedby', () => {
    const w = render({ hint: 'Email me updates' })
    expect(w.find('p').text()).toBe('Email me updates')
    expect(w.find('button').attributes('aria-describedby')).toBe(w.find('p').attributes('id'))
  })

  it('AC-SWT-04 disabled sets the attribute and blocks toggling', async () => {
    const w = render({ disabled: true })
    expect(w.find('button').attributes('disabled')).toBeDefined()
    await w.find('button').trigger('click')
    w.find('button').element.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    )
    await w.find('span[id$="-label"]').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('AC-SWT-01 renders a hidden input for form submission only when named and on', async () => {
    const w = render({ name: 'notify' })
    expect(w.find('input[type="hidden"]').exists()).toBe(false)
    await w.setProps({ modelValue: true })
    expect(w.find('input[type="hidden"]').attributes('name')).toBe('notify')
  })

  describe('AC-A11Y-01 axe', () => {
    it.each([
      ['default', {}],
      ['on', { modelValue: true }],
      ['hint', { hint: 'Hint' }],
      ['disabled', { disabled: true }],
      ['disabled on', { disabled: true, modelValue: true }],
    ])('AC-A11Y-01 %s has no violations', async (_n, props) => {
      await expectNoA11yViolations(render(props).element)
    })
  })
})
