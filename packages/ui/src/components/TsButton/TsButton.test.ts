import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsButton from './TsButton.vue'

// Generated ids repeat across separate mounts, so unmount after each test.
enableAutoUnmount(afterEach)

const render = (props = {}, slots: Record<string, string> = { default: 'Save' }) =>
  mount(TsButton, { props, slots, attachTo: document.body })

describe('TsButton', () => {
  it('AC-BTN-01 renders a native button with type="button" by default', () => {
    const w = render()
    expect(w.element.tagName).toBe('BUTTON')
    expect(w.attributes('type')).toBe('button')
  })

  it('AC-BTN-01 forwards the type prop', () => {
    expect(render({ type: 'submit' }).attributes('type')).toBe('submit')
    expect(render({ type: 'reset' }).attributes('type')).toBe('reset')
  })

  it('AC-BTN-02 reflects variant as distinct classes', () => {
    const classes = (['primary', 'secondary', 'ghost', 'danger'] as const).map((variant) =>
      render({ variant }).classes().join(' '),
    )
    expect(new Set(classes).size).toBe(4)
    expect(classes[0]).toContain('bg-primary')
    expect(classes[3]).toContain('bg-danger')
  })

  it('AC-BTN-02 reflects size as distinct classes', () => {
    const classes = (['sm', 'md', 'lg'] as const).map((size) =>
      render({ size }).classes().join(' '),
    )
    expect(new Set(classes).size).toBe(3)
    expect(classes[1]).toContain('min-h-10')
    expect(classes[2]).toContain('min-h-11')
  })

  it('AC-BTN-03 loading sets aria-busy, shows an aria-hidden spinner and suppresses click', async () => {
    const w = render({ loading: true })
    expect(w.attributes('aria-busy')).toBe('true')
    expect(w.find('[data-testid="ts-button-spinner"]').attributes('aria-hidden')).toBe('true')
    expect(w.attributes('disabled')).toBeUndefined() // stays focusable
    await w.trigger('click')
    expect(w.emitted('click')).toBeUndefined()
  })

  it('AC-BTN-03 not loading has no aria-busy and emits click', async () => {
    const w = render()
    expect(w.attributes('aria-busy')).toBeUndefined()
    await w.trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
    expect(w.emitted('click')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('AC-BTN-04 disabled sets the attribute and suppresses click', async () => {
    const w = render({ disabled: true })
    expect(w.attributes('disabled')).toBeDefined()
    await w.trigger('click')
    // Native disabled buttons swallow clicks; dispatch directly to prove the handler guard too.
    w.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(w.emitted('click')).toBeUndefined()
  })

  it('AC-BTN-05 renders default, leading and trailing slots', () => {
    const w = render(
      {},
      { default: 'Label', leading: '<i id="l">L</i>', trailing: '<i id="t">T</i>' },
    )
    expect(w.text()).toContain('Label')
    expect(w.find('#l').exists()).toBe(true)
    expect(w.find('#t').exists()).toBe(true)
  })

  it('AC-BTN-06 is a native button so Enter and Space activate it', () => {
    // jsdom does not synthesise click from Enter/Space on native buttons; we assert the
    // element is a native, non-disabled <button> without custom key handling that could interfere.
    const w = render()
    expect(w.element.tagName).toBe('BUTTON')
    expect(w.attributes('role')).toBeUndefined()
    expect(w.attributes('tabindex')).toBeUndefined()
  })

  describe('AC-A11Y-01 axe', () => {
    it.each([
      ['default', {}],
      ['secondary', { variant: 'secondary' }],
      ['ghost', { variant: 'ghost' }],
      ['danger', { variant: 'danger' }],
      ['disabled', { disabled: true }],
      ['loading', { loading: true }],
    ])('AC-A11Y-01 %s has no violations', async (_n, props) => {
      await expectNoA11yViolations(render(props).element)
    })
  })
})
