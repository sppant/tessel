import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsPagination from './TsPagination.vue'
import { getPaginationRange } from './paginationRange'

describe('getPaginationRange', () => {
  const E1 = 'ellipsis-start'
  const E2 = 'ellipsis-end'
  const cases: [number, number, number, (number | string)[]][] = [
    [1, 0, 1, []],
    [1, 1, 1, [1]],
    [3, 5, 1, [1, 2, 3, 4, 5]],
    [4, 7, 1, [1, 2, 3, 4, 5, 6, 7]],
    [1, 20, 1, [1, 2, 3, 4, 5, E2, 20]],
    [3, 20, 1, [1, 2, 3, 4, 5, E2, 20]],
    [4, 20, 1, [1, 2, 3, 4, 5, E2, 20]],
    [5, 20, 1, [1, E1, 4, 5, 6, E2, 20]],
    [10, 20, 1, [1, E1, 9, 10, 11, E2, 20]],
    [16, 20, 1, [1, E1, 15, 16, 17, E2, 20]],
    [17, 20, 1, [1, E1, 16, 17, 18, 19, 20]],
    [20, 20, 1, [1, E1, 16, 17, 18, 19, 20]],
    [10, 20, 2, [1, E1, 8, 9, 10, 11, 12, E2, 20]],
    [1, 20, 2, [1, 2, 3, 4, 5, 6, 7, E2, 20]],
    [10, 20, 0, [1, E1, 10, E2, 20]],
    [99, 20, 1, [1, E1, 16, 17, 18, 19, 20]],
    [-4, 20, 1, [1, 2, 3, 4, 5, E2, 20]],
  ]
  it.each(cases)('AC-PAG-04 page %i of %i with siblingCount %i', (page, count, sib, expected) => {
    expect(getPaginationRange(page, count, sib)).toEqual(expected)
  })

  it('AC-PAG-04 always starts at 1 and ends at pageCount, with constant length for many pages', () => {
    for (let p = 1; p <= 30; p += 1) {
      const r = getPaginationRange(p, 30, 1)
      expect(r[0]).toBe(1)
      expect(r[r.length - 1]).toBe(30)
      expect(r).toHaveLength(7)
    }
  })
})

describe('TsPagination', () => {
  it('AC-PAG-01 renders nav[aria-label=Pagination] with a list of buttons', () => {
    const wrapper = mount(TsPagination, { props: { page: 1, pageCount: 3 } })
    const nav = wrapper.find('nav')
    expect(nav.attributes('aria-label')).toBe('Pagination')
    expect(nav.find('ul').exists()).toBe(true)
    expect(nav.findAll('li button').length).toBe(5)
  })

  it('AC-PAG-02 marks the current page and names each page button', () => {
    const wrapper = mount(TsPagination, { props: { page: 2, pageCount: 3 } })
    const current = wrapper.findAll('[aria-current="page"]')
    expect(current).toHaveLength(1)
    expect(current[0]?.attributes('aria-label')).toBe('Page 2')
    expect(wrapper.find('[aria-label="Page 1"]').exists()).toBe(true)
    expect(wrapper.find('[aria-label="Page 3"]').attributes('aria-current')).toBeUndefined()
  })

  it('AC-PAG-03 disables previous at the first page and next at the last', () => {
    const first = mount(TsPagination, { props: { page: 1, pageCount: 3 } })
    expect(first.find('[aria-label="Previous page"]').attributes('disabled')).toBeDefined()
    expect(first.find('[aria-label="Next page"]').attributes('disabled')).toBeUndefined()
    const last = mount(TsPagination, { props: { page: 3, pageCount: 3 } })
    expect(last.find('[aria-label="Next page"]').attributes('disabled')).toBeDefined()
  })

  it('AC-PAG-03 previous and next emit update:page', async () => {
    const wrapper = mount(TsPagination, { props: { page: 2, pageCount: 3 } })
    await wrapper.find('[aria-label="Previous page"]').trigger('click')
    await wrapper.find('[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[1], [3]])
  })

  it('AC-PAG-04 renders ellipses that are not focusable and hidden from assistive technology', () => {
    const wrapper = mount(TsPagination, { props: { page: 10, pageCount: 20, siblingCount: 1 } })
    const ellipses = wrapper.findAll('li[aria-hidden="true"]')
    expect(ellipses).toHaveLength(2)
    for (const e of ellipses) {
      expect(e.find('button, a, [tabindex]').exists()).toBe(false)
    }
    const names = wrapper.findAll('button').map((b) => b.attributes('aria-label'))
    expect(names).toEqual([
      'Previous page',
      'Page 1',
      'Page 9',
      'Page 10',
      'Page 11',
      'Page 20',
      'Next page',
    ])
  })

  it('AC-PAG-05 clicking a page button emits update:page with that number', async () => {
    const wrapper = mount(TsPagination, { props: { page: 1, pageCount: 5 } })
    await wrapper.find('[aria-label="Page 4"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[4]])
  })

  it('AC-A11Y-01 has no axe violations (few pages, many pages, boundaries)', async () => {
    for (const props of [
      { page: 1, pageCount: 1 },
      { page: 2, pageCount: 5 },
      { page: 10, pageCount: 40 },
      { page: 40, pageCount: 40 },
    ]) {
      const wrapper = mount(TsPagination, { props, attachTo: document.body })
      await expectNoA11yViolations(wrapper.element)
      wrapper.unmount()
    }
  })
})
