import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsBadge from './TsBadge.vue'

const variants = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const

describe('TsBadge', () => {
  it('AC-BDG-01 renders its slot content', () => {
    const wrapper = mount(TsBadge, { slots: { default: 'Active' } })
    expect(wrapper.text()).toBe('Active')
  })

  it('AC-BDG-01 maps each variant to a distinct class set', () => {
    const sets = variants.map((variant) =>
      mount(TsBadge, { props: { variant }, slots: { default: variant } })
        .classes()
        .join(' '),
    )
    expect(new Set(sets).size).toBe(variants.length)
  })

  it('AC-BDG-01 defaults to neutral', () => {
    const wrapper = mount(TsBadge, { slots: { default: 'x' } })
    expect(wrapper.attributes('data-variant')).toBe('neutral')
  })

  it('AC-BDG-02 renders text content for every variant, not colour alone', () => {
    for (const variant of variants) {
      const wrapper = mount(TsBadge, {
        props: { variant },
        slots: { default: `Status ${variant}` },
      })
      expect(wrapper.text().length).toBeGreaterThan(0)
    }
  })

  it('AC-A11Y-01 has no axe violations in any variant', async () => {
    const wrapper = mount(
      {
        components: { TsBadge },
        template: '<p><TsBadge v-for="v in vs" :key="v" :variant="v">{{ v }}</TsBadge></p>',
        data: () => ({ vs: variants }),
      },
      { attachTo: document.body },
    )
    await expectNoA11yViolations(wrapper.element)
    wrapper.unmount()
  })
})
