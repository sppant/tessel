// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'

describe('server-side rendering', () => {
  it('AC-SSR-01 importing the library in a non-DOM environment does not throw', async () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
    const lib = await import('./index')
    expect(Object.keys(lib)).toContain('TsButton')
  })

  it('AC-SSR-01 every component renders to a string without a DOM', async () => {
    const lib = await import('./index')
    const tabs = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]
    const cases = {
      TsButton: { props: {}, slot: 'Save' },
      TsInput: { props: { label: 'Name', modelValue: '' } },
      TsTextarea: { props: { label: 'Bio', modelValue: '' } },
      TsSelect: { props: { label: 'Role', options: [{ value: 1, label: 'One' }] } },
      TsCheckbox: { props: { label: 'Agree', modelValue: true } },
      TsSwitch: { props: { label: 'Alerts', modelValue: false } },
      TsModal: { props: { open: true, title: 'Hello' } },
      TsTabs: { props: { tabs, modelValue: 'a' } },
      TsTooltip: { props: { text: 'Help' }, slot: 'Trigger' },
      TsDropdownMenu: { props: { label: 'Menu', items: [{ id: 'x', label: 'X' }] } },
      TsToaster: { props: {} },
      TsToast: { props: { title: 'Saved', variant: 'danger' } },
      TsTable: {
        props: { columns: [{ key: 'n', label: 'N' }], rows: [{ n: 1 }], rowKey: 'n', caption: 'T' },
      },
      TsPagination: { props: { page: 1, pageCount: 5 } },
      TsBadge: { props: {}, slot: 'New' },
      TsCard: { props: {}, slot: 'Body' },
    } as const

    const components = lib as unknown as Record<string, unknown>
    for (const [name, c] of Object.entries(cases)) {
      const component = components[name]
      expect(component, name).toBeDefined()
      const slot = 'slot' in c ? c.slot : undefined
      const app = createSSRApp({
        render: () =>
          h(component as never, c.props as Record<string, unknown>, slot ? () => slot : undefined),
      })
      const html = await renderToString(app)
      expect(typeof html, name).toBe('string')
    }
  })
})
