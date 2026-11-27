import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../test/axe'
import TsTable from './TsTable.vue'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'age', label: 'Age', sortable: true, align: 'end' as const },
  { key: 'role', label: 'Role' },
]
const rows = [
  { id: 'a', name: 'Charlie', age: 30, role: 'Dev' },
  { id: 'b', name: 'alice', age: 9, role: 'PM' },
  { id: 'c', name: 'Bob', age: 100, role: 'Ops' },
]
const baseProps = { columns, rows, rowKey: 'id', caption: 'Team members' }

function names(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[0]?.text() ?? '')
}

describe('TsTable', () => {
  it('AC-TBL-01 renders a table with caption, th[scope=col] and one row per entry', () => {
    const wrapper = mount(TsTable, { props: baseProps })
    expect(wrapper.find('table > caption').text()).toBe('Team members')
    const ths = wrapper.findAll('thead th')
    expect(ths).toHaveLength(3)
    expect(ths.every((th) => th.attributes('scope') === 'col')).toBe(true)
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
  })

  it('AC-TBL-02 sortable headers contain a button and aria-sort is none until sorted', () => {
    const wrapper = mount(TsTable, { props: baseProps })
    const ths = wrapper.findAll('thead th')
    expect(ths[0]?.find('button').exists()).toBe(true)
    expect(ths[0]?.attributes('aria-sort')).toBe('none')
    expect(ths[1]?.attributes('aria-sort')).toBe('none')
    expect(ths[2]?.find('button').exists()).toBe(false)
    expect(ths[2]?.attributes('aria-sort')).toBeUndefined()
  })

  it('AC-TBL-02 the sort icon is hidden from assistive technology', () => {
    const wrapper = mount(TsTable, { props: baseProps })
    expect(wrapper.find('thead button svg').attributes('aria-hidden')).toBe('true')
  })

  it('AC-TBL-02 reflects the sort prop in aria-sort', () => {
    const asc = mount(TsTable, {
      props: { ...baseProps, sort: { key: 'age', direction: 'asc' as const } },
    })
    expect(asc.findAll('thead th')[1]?.attributes('aria-sort')).toBe('ascending')
    expect(asc.findAll('thead th')[0]?.attributes('aria-sort')).toBe('none')
    const desc = mount(TsTable, {
      props: { ...baseProps, sort: { key: 'age', direction: 'desc' as const } },
    })
    expect(desc.findAll('thead th')[1]?.attributes('aria-sort')).toBe('descending')
  })

  it('AC-TBL-03 cycles ascending, descending, none and emits update:sort', async () => {
    const wrapper = mount(TsTable, { props: baseProps })
    const button = wrapper.find('thead th button')
    await button.trigger('click')
    await button.trigger('click')
    await button.trigger('click')
    expect(wrapper.emitted('update:sort')).toEqual([
      [{ key: 'name', direction: 'asc' }],
      [{ key: 'name', direction: 'desc' }],
      [null],
    ])
    expect(wrapper.findAll('thead th')[0]?.attributes('aria-sort')).toBe('none')
  })

  it('AC-TBL-03 sorts strings with locale compare and numbers numerically', async () => {
    const wrapper = mount(TsTable, { props: baseProps })
    await wrapper.findAll('thead th button')[0]?.trigger('click')
    expect(names(wrapper)).toEqual(['alice', 'Bob', 'Charlie'])
    await wrapper.findAll('thead th button')[0]?.trigger('click')
    expect(names(wrapper)).toEqual(['Charlie', 'Bob', 'alice'])
    await wrapper.findAll('thead th button')[1]?.trigger('click')
    expect(wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[1]?.text())).toEqual([
      '9',
      '30',
      '100',
    ])
  })

  it('AC-TBL-03 does not reorder rows with manualSort but still emits', async () => {
    const wrapper = mount(TsTable, { props: { ...baseProps, manualSort: true } })
    await wrapper.find('thead th button').trigger('click')
    expect(names(wrapper)).toEqual(['Charlie', 'alice', 'Bob'])
    expect(wrapper.emitted('update:sort')).toHaveLength(1)
  })

  it('AC-TBL-04 cell slots override content and receive row and value', () => {
    const wrapper = mount(TsTable, {
      props: baseProps,
      slots: {
        'cell-role': `<template #cell-role="{ row, value }"><b data-cell>{{ row.name }}:{{ value }}</b></template>`,
      },
    })
    const cells = wrapper.findAll('[data-cell]').map((c) => c.text())
    expect(cells).toEqual(['Charlie:Dev', 'alice:PM', 'Bob:Ops'])
  })

  it('AC-TBL-05 loading sets aria-busy and shows skeleton rows instead of data', () => {
    const wrapper = mount(TsTable, { props: { ...baseProps, loading: true } })
    expect(wrapper.find('table').attributes('aria-busy')).toBe('true')
    expect(wrapper.findAll('tr[data-skeleton]').length).toBeGreaterThan(0)
    expect(wrapper.text()).not.toContain('Charlie')
  })

  it('AC-TBL-05 empty rows show emptyText in a full-width cell', () => {
    const wrapper = mount(TsTable, { props: { ...baseProps, rows: [], emptyText: 'Nobody here' } })
    const cell = wrapper.find('tbody td')
    expect(cell.text()).toBe('Nobody here')
    expect(cell.attributes('colspan')).toBe('3')
    expect(wrapper.find('table').attributes('aria-busy')).toBeUndefined()
  })

  it('AC-TBL-05 uses "No results" as the default empty text', () => {
    expect(mount(TsTable, { props: { ...baseProps, rows: [] } }).text()).toContain('No results')
  })

  it('AC-A11Y-01 has no axe violations: default, sorted, loading, empty', async () => {
    const states = [
      baseProps,
      { ...baseProps, sort: { key: 'name', direction: 'asc' as const } },
      { ...baseProps, sort: { key: 'name', direction: 'desc' as const } },
      { ...baseProps, loading: true },
      { ...baseProps, rows: [] },
    ]
    for (const props of states) {
      const wrapper = mount(TsTable, { props, attachTo: document.body })
      await expectNoA11yViolations(wrapper.element)
      wrapper.unmount()
    }
  })
})
