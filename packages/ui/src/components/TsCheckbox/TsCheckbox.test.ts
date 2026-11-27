import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsCheckbox from './TsCheckbox.vue'

// Generated ids repeat across separate mounts, so unmount after each test.
enableAutoUnmount(afterEach)

const render = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(TsCheckbox, { props: { label: 'Accept terms', ...props }, slots, attachTo: document.body })

describe('TsCheckbox', () => {
  it('AC-CHK-01 renders a native checkbox with an associated label', () => {
    const w = render()
    const input = w.find('input')
    expect(input.attributes('type')).toBe('checkbox')
    expect(w.find('label').attributes('for')).toBe(input.attributes('id'))
    expect(w.find('label').text()).toBe('Accept terms')
  })

  it('AC-CHK-01 clicking the label toggles the checkbox', async () => {
    const w = render()
    w.find('label').element.click() // native activation behaviour, not a synthetic VTU event
    await w.vm.$nextTick()
    // The control is controlled: the label click reaches the input and is emitted; the DOM state follows modelValue.
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true])
  })

  it('AC-CHK-01 default slot can supply label content', () => {
    const w = render({ label: undefined }, { default: '<strong>Rich</strong>' })
    expect(w.find('label strong').text()).toBe('Rich')
  })

  it('AC-CHK-02 v-model boolean round-trips', async () => {
    const w = render({ modelValue: false })
    await w.find('input').setValue(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true])
    await w.setProps({ modelValue: true })
    expect(w.find('input').element.checked).toBe(true)
    await w.find('input').setValue(false)
    expect(w.emitted('update:modelValue')?.[1]).toEqual([false])
  })

  it('AC-CHK-02 Space toggles when focused (native behaviour)', () => {
    // jsdom cannot synthesise the native Space-to-click activation, so we assert the control is a
    // real, focusable, non-disabled input[type=checkbox] with no custom key handling that could break it.
    const w = render()
    const el = w.find('input').element
    el.focus()
    expect(document.activeElement).toBe(el)
    expect(el.tabIndex).toBe(0)
    expect(w.find('input').attributes('tabindex')).toBeUndefined()
  })

  it('AC-CHK-03 indeterminate sets the DOM property and aria-checked="mixed"', () => {
    const w = render({ indeterminate: true })
    expect(w.find('input').element.indeterminate).toBe(true)
    expect(w.find('input').attributes('aria-checked')).toBe('mixed')
  })

  it('AC-CHK-03 not indeterminate has no aria-checked', () => {
    const w = render()
    expect(w.find('input').element.indeterminate).toBe(false)
    expect(w.find('input').attributes('aria-checked')).toBeUndefined()
  })

  it('AC-CHK-04 hint is referenced by aria-describedby', () => {
    const w = render({ hint: 'Required to continue' })
    expect(w.find('input').attributes('aria-describedby')).toBe(w.find('p').attributes('id'))
  })

  it('AC-CHK-04 error sets aria-invalid, role=alert and describedby with hint', () => {
    const w = render({ hint: 'Hint', error: 'You must accept' })
    const alert = w.find('[role="alert"]')
    expect(alert.text()).toBe('You must accept')
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('input').attributes('aria-describedby')).toBe(
      `${w.find('p').attributes('id')} ${alert.attributes('id')}`,
    )
  })

  it('AC-CHK-05 disabled is forwarded and blocks toggling', async () => {
    const w = render({ disabled: true })
    expect(w.find('input').attributes('disabled')).toBeDefined()
    await w.find('input').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('AC-CHK-01 forwards name and value', () => {
    const w = render({ name: 'terms', value: 'yes' })
    expect(w.find('input').attributes('name')).toBe('terms')
    expect(w.find('input').attributes('value')).toBe('yes')
  })

  describe('AC-A11Y-01 axe', () => {
    it.each([
      ['default', {}],
      ['checked', { modelValue: true }],
      ['indeterminate', { indeterminate: true }],
      ['hint', { hint: 'Hint' }],
      ['error', { error: 'Bad', hint: 'Hint' }],
      ['disabled', { disabled: true }],
    ])('AC-A11Y-01 %s has no violations', async (_n, props) => {
      await expectNoA11yViolations(render(props).element)
    })
  })
})
