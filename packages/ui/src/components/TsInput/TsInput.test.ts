import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsInput from './TsInput.vue'

// Generated ids repeat across separate mounts, so unmount after each test.
enableAutoUnmount(afterEach)

const render = (props: Record<string, unknown> = {}, opts: Record<string, unknown> = {}) =>
  mount(TsInput, { props: { label: 'Email', ...props }, attachTo: document.body, ...opts })

describe('TsInput', () => {
  it('AC-INP-01 label is a <label for> bound to the generated input id', () => {
    const w = render()
    const input = w.find('input')
    expect(input.attributes('id')).toBeTruthy()
    expect(w.find('label').attributes('for')).toBe(input.attributes('id'))
    expect(w.find('label').text()).toContain('Email')
  })

  it('AC-INP-01 honours an explicit id', () => {
    const w = render({ id: 'my-id' })
    expect(w.find('input').attributes('id')).toBe('my-id')
    expect(w.find('label').attributes('for')).toBe('my-id')
  })

  it('AC-INP-02 v-model round-trips typed text', async () => {
    const w = render({ modelValue: 'a' })
    expect(w.find('input').element.value).toBe('a')
    await w.find('input').setValue('hello')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hello'])
    await w.setProps({ modelValue: 'hello' })
    expect(w.find('input').element.value).toBe('hello')
  })

  it('AC-INP-02 emits a number for type=number', async () => {
    const w = render({ type: 'number', modelValue: 1 })
    await w.find('input').setValue('42')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([42])
  })

  it('AC-INP-03 hint renders and is referenced by aria-describedby', () => {
    const w = render({ hint: 'We never share it' })
    const hint = w.find('p')
    expect(hint.text()).toBe('We never share it')
    expect(w.find('input').attributes('aria-describedby')).toBe(hint.attributes('id'))
  })

  it('AC-INP-04 error sets aria-invalid, role=alert message and describedby', () => {
    const w = render({ error: 'Required field' })
    const alert = w.find('[role="alert"]')
    expect(alert.text()).toBe('Required field')
    const input = w.find('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(alert.attributes('id'))
  })

  it('AC-INP-04 hint and error are both referenced, hint first', () => {
    const w = render({ hint: 'Hint', error: 'Err' })
    const ids = w.find('input').attributes('aria-describedby')?.split(' ')
    expect(ids).toEqual([w.find('p').attributes('id'), w.find('[role="alert"]').attributes('id')])
  })

  it('AC-INP-04 without error there is no aria-invalid', () => {
    expect(render().find('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('AC-INP-05 forwards disabled, readonly, required, name, placeholder and type', () => {
    const w = render({
      disabled: true,
      readonly: true,
      required: true,
      name: 'email',
      placeholder: 'you@x.io',
      type: 'email',
    })
    const input = w.find('input')
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('readonly')).toBeDefined()
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('name')).toBe('email')
    expect(input.attributes('placeholder')).toBe('you@x.io')
    expect(input.attributes('type')).toBe('email')
  })

  it('AC-INP-05 required is shown visually and not duplicated for assistive tech', () => {
    const w = render({ required: true })
    const marker = w.find('label span')
    expect(marker.text()).toBe('*')
    expect(marker.attributes('aria-hidden')).toBe('true')
  })

  it('AC-INP-05 forwards other attrs to the input and class to the wrapper', () => {
    const w = render({}, { attrs: { autocomplete: 'email', class: 'mine' } })
    expect(w.find('input').attributes('autocomplete')).toBe('email')
    expect(w.find('input').classes()).not.toContain('mine')
    expect(w.classes()).toContain('mine')
  })

  it('AC-INP-06 renders leading and trailing slots', () => {
    const w = render({}, { slots: { leading: '<i id="l">@</i>', trailing: '<i id="t">!</i>' } })
    expect(w.find('#l').exists()).toBe(true)
    expect(w.find('#t').exists()).toBe(true)
  })

  it('AC-INP-01 exposes focus()', () => {
    const w = render()
    ;(w.vm as unknown as { focus: () => void }).focus()
    expect(document.activeElement).toBe(w.find('input').element)
  })

  describe('AC-A11Y-01 axe', () => {
    it.each([
      ['default', {}],
      ['hint', { hint: 'Hint' }],
      ['error', { error: 'Bad', hint: 'Hint' }],
      ['disabled', { disabled: true }],
      ['readonly', { readonly: true, modelValue: 'x' }],
      ['required', { required: true }],
    ])('AC-A11Y-01 %s has no violations', async (_n, props) => {
      await expectNoA11yViolations(render(props).element)
    })
  })
})
