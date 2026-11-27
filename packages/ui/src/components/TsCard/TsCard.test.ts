import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsCard from './TsCard.vue'

describe('TsCard', () => {
  it('AC-CRD-01 renders a div by default', () => {
    expect(mount(TsCard).element.tagName).toBe('DIV')
  })

  it('AC-CRD-01 renders the element named by `as`', () => {
    expect(mount(TsCard, { props: { as: 'article' } }).element.tagName).toBe('ARTICLE')
    expect(mount(TsCard, { props: { as: 'section' } }).element.tagName).toBe('SECTION')
  })

  it('AC-CRD-02 renders header, default and footer slots', () => {
    const wrapper = mount(TsCard, {
      slots: { header: '<h3>Head</h3>', default: '<p>Body</p>', footer: '<span>Foot</span>' },
    })
    expect(wrapper.text()).toContain('Head')
    expect(wrapper.text()).toContain('Body')
    expect(wrapper.text()).toContain('Foot')
  })

  it('AC-CRD-02 omits header and footer wrappers when their slots are empty', () => {
    const wrapper = mount(TsCard, { slots: { default: 'Body' } })
    expect(wrapper.element.children).toHaveLength(1)
    expect(wrapper.find('.border-b').exists()).toBe(false)
    expect(wrapper.find('.border-t').exists()).toBe(false)
  })

  it('AC-CRD-03 maps variant to distinct classes', () => {
    const elevated = mount(TsCard, { props: { variant: 'elevated' } })
      .classes()
      .join(' ')
    const outlined = mount(TsCard, { props: { variant: 'outlined' } })
      .classes()
      .join(' ')
    expect(elevated).not.toBe(outlined)
    expect(elevated).toContain('shadow-md')
    expect(outlined).toContain('border-border')
  })

  it('AC-A11Y-01 has no axe violations with all slots', async () => {
    const wrapper = mount(TsCard, {
      props: { as: 'section' },
      slots: { header: 'Account', default: '<p>Body</p>', footer: '<span>Foot</span>' },
      attachTo: document.body,
    })
    await expectNoA11yViolations(wrapper.element)
    wrapper.unmount()
  })
})
