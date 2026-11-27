import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsSelect from './TsSelect.vue'

// Generated ids repeat across separate mounts, so unmount after each test.
enableAutoUnmount(afterEach)

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 2, label: 'Two' },
  { value: 'c', label: 'Gamma', disabled: true },
]
const render = (props: Record<string, unknown> = {}) =>
  mount(TsSelect, { props: { label: 'Letter', options, ...props }, attachTo: document.body })

describe('TsSelect', () => {
  it('AC-SEL-01 renders a native select with one option per entry, honouring disabled', () => {
    const w = render()
    expect(w.find('select').exists()).toBe(true)
    const opts = w.findAll('option')
    expect(opts.map((o) => o.text())).toEqual(['Alpha', 'Two', 'Gamma'])
    expect(opts.map((o) => o.attributes('disabled') !== undefined)).toEqual([false, false, true])
  })

  it('AC-SEL-02 reflects modelValue as the selected option', () => {
    const w = render({ modelValue: 2 })
    expect(w.find('select').element.value).toBe('2')
    expect(w.find('select').element.selectedIndex).toBe(1)
  })

  it('AC-SEL-02 emits the original value type (number stays number, string stays string)', async () => {
    const w = render()
    await w.find('select').setValue('2')
    await w.find('select').setValue('a')
    expect(w.emitted('update:modelValue')).toEqual([[2], ['a']])
    expect(typeof w.emitted('update:modelValue')?.[0]?.[0]).toBe('number')
  })

  it('AC-SEL-03 label is bound with for/id', () => {
    const w = render()
    expect(w.find('label').attributes('for')).toBe(w.find('select').attributes('id'))
  })

  it('AC-SEL-03 hint is referenced by aria-describedby', () => {
    const w = render({ hint: 'Pick one' })
    expect(w.find('p').text()).toBe('Pick one')
    expect(w.find('select').attributes('aria-describedby')).toBe(w.find('p').attributes('id'))
  })

  it('AC-SEL-03 error sets aria-invalid, role=alert and describedby (with hint)', () => {
    const w = render({ hint: 'Pick one', error: 'Choose a letter' })
    const select = w.find('select')
    const alert = w.find('[role="alert"]')
    expect(alert.text()).toBe('Choose a letter')
    expect(select.attributes('aria-invalid')).toBe('true')
    expect(select.attributes('aria-describedby')).toBe(
      `${w.find('p').attributes('id')} ${alert.attributes('id')}`,
    )
  })

  it('AC-SEL-04 placeholder renders a disabled hidden empty option selected while modelValue is null or empty', async () => {
    const w = render({ placeholder: 'Choose…' })
    const first = w.findAll('option')[0]!
    expect(first.text()).toBe('Choose…')
    expect(first.attributes('value')).toBe('')
    expect(first.attributes('disabled')).toBeDefined()
    expect(first.attributes('hidden')).toBeDefined()
    expect(w.find('select').element.selectedIndex).toBe(0)
    await w.setProps({ modelValue: '' })
    expect(w.find('select').element.selectedIndex).toBe(0)
    await w.setProps({ modelValue: 'a' })
    expect(w.find('select').element.selectedIndex).toBe(1)
  })

  it('AC-SEL-04 placeholder offset does not break emitted values', async () => {
    const w = render({ placeholder: 'Choose…' })
    await w.find('select').setValue('2')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
  })

  it('AC-SEL-05 forwards disabled, required and name; required shown visually', () => {
    const w = render({ disabled: true, required: true, name: 'letter' })
    const select = w.find('select')
    expect(select.attributes('disabled')).toBeDefined()
    expect(select.attributes('required')).toBeDefined()
    expect(select.attributes('name')).toBe('letter')
    expect(w.find('label span').attributes('aria-hidden')).toBe('true')
  })

  it('AC-SEL-01 chevron is aria-hidden', () => {
    expect(render().find('svg').attributes('aria-hidden')).toBe('true')
  })

  describe('AC-A11Y-01 axe', () => {
    it.each([
      ['default', {}],
      ['placeholder', { placeholder: 'Choose…' }],
      ['hint', { hint: 'Hint' }],
      ['error', { error: 'Bad', hint: 'Hint' }],
      ['disabled', { disabled: true }],
      ['required', { required: true, placeholder: 'Choose…' }],
    ])('AC-A11Y-01 %s has no violations', async (_n, props) => {
      await expectNoA11yViolations(render(props).element)
    })
  })
})
