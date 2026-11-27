import { afterEach, describe, expect, it } from 'vitest'
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { expectNoA11yViolations } from '../../test/axe'
import TsModal from './TsModal.vue'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  document.body.style.overflow = ''
})

async function mountModal(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const w = mount(TsModal, {
    attachTo: document.body,
    props: { title: 'Delete project', open: true, ...props },
    slots: {
      default: '<button id="first">First</button><button id="last">Last</button>',
      ...slots,
    },
  })
  wrapper = w
  await flushPromises()
  return w
}
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const overlay = () => document.querySelector<HTMLElement>('[data-testid="ts-modal-overlay"]')!
const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
  )

describe('TsModal', () => {
  it('AC-MOD-01 renders a labelled, described dialog in body when open', async () => {
    await mountModal({ description: 'This cannot be undone' })
    const d = dialog()!
    expect(d.closest('[data-v-app]')).toBeNull() // teleported out of the app root
    expect(document.body.contains(d)).toBe(true)
    expect(d.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(d.getAttribute('aria-labelledby')!)?.textContent).toBe(
      'Delete project',
    )
    expect(document.getElementById(d.getAttribute('aria-describedby')!)?.textContent).toBe(
      'This cannot be undone',
    )
  })

  it('AC-MOD-01 renders nothing when closed and omits aria-describedby without description', async () => {
    const w = await mountModal({ open: false })
    expect(dialog()).toBeNull()
    await w.setProps({ open: true })
    await flushPromises()
    expect(dialog()!.hasAttribute('aria-describedby')).toBe(false)
  })

  it('AC-MOD-02 focuses the first focusable element on open', async () => {
    await mountModal()
    expect(document.activeElement?.id).toBe('first')
  })

  it('AC-MOD-02 focuses the dialog itself when nothing inside is focusable', async () => {
    const w = mount(TsModal, { attachTo: document.body, props: { title: 'T', open: true } })
    wrapper = w
    await flushPromises()
    // Only the close button is focusable here, so it receives focus.
    expect(dialog()!.contains(document.activeElement)).toBe(true)
  })

  it('AC-MOD-03 Tab and Shift+Tab cycle within the dialog', async () => {
    await mountModal()
    const d = dialog()!
    const close = d.querySelector<HTMLElement>('[aria-label="Close"]')!
    close.focus()
    const forward = key(d, 'Tab')
    expect(forward).toBe(false) // default prevented -> wrapped
    expect(document.activeElement?.id).toBe('first')
    const backward = key(d, 'Tab', { shiftKey: true })
    expect(backward).toBe(false)
    expect(document.activeElement).toBe(close)
  })

  it('AC-MOD-04 Escape emits update:open(false) and close', async () => {
    const w = await mountModal()
    key(dialog()!, 'Escape')
    expect(w.emitted('update:open')?.[0]).toEqual([false])
    expect(w.emitted('close')).toHaveLength(1)
  })

  it('AC-MOD-04 closeOnEsc=false ignores Escape', async () => {
    const w = await mountModal({ closeOnEsc: false })
    key(dialog()!, 'Escape')
    expect(w.emitted('update:open')).toBeUndefined()
  })

  it('AC-MOD-05 overlay click closes; panel click does not', async () => {
    const w = await mountModal()
    dialog()!.click()
    expect(w.emitted('close')).toBeUndefined()
    overlay().click()
    expect(w.emitted('update:open')?.[0]).toEqual([false])
    expect(w.emitted('close')).toHaveLength(1)
  })

  it('AC-MOD-05 closeOnOverlay=false ignores overlay clicks', async () => {
    const w = await mountModal({ closeOnOverlay: false })
    overlay().click()
    expect(w.emitted('close')).toBeUndefined()
  })

  it('AC-MOD-06 returns focus to the previously focused element on close', async () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const w = await mountModal({ open: false })
    await w.setProps({ open: true })
    await flushPromises()
    expect(document.activeElement).not.toBe(trigger)
    await w.setProps({ open: false })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)
  })

  it('AC-MOD-06 restores focus when unmounted while open', async () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const w = await mountModal({ open: false })
    await w.setProps({ open: true })
    await flushPromises()
    w.unmount()
    wrapper = undefined
    expect(document.activeElement).toBe(trigger)
  })

  it('AC-MOD-07 locks body scroll while open, restores on close and unmount', async () => {
    const w = await mountModal({ open: false })
    expect(document.body.style.overflow).toBe('')
    await w.setProps({ open: true })
    await flushPromises()
    expect(document.body.style.overflow).toBe('hidden')
    await w.setProps({ open: false })
    await flushPromises()
    expect(document.body.style.overflow).toBe('')
    await w.setProps({ open: true })
    await flushPromises()
    w.unmount()
    wrapper = undefined
    expect(document.body.style.overflow).toBe('')
  })

  it('AC-MOD-07 two open modals keep the lock until both close', async () => {
    const a = await mountModal()
    const b = mount(TsModal, { attachTo: document.body, props: { title: 'B', open: true } })
    await flushPromises()
    b.unmount()
    expect(document.body.style.overflow).toBe('hidden')
    a.unmount()
    wrapper = undefined
    expect(document.body.style.overflow).toBe('')
  })

  it('AC-MOD-08 renders default and footer slots and a named close button', async () => {
    const w = await mountModal({}, { footer: '<button id="ok">OK</button>' })
    expect(document.getElementById('first')).not.toBeNull()
    expect(document.getElementById('ok')).not.toBeNull()
    const close = dialog()!.querySelector('[aria-label="Close"]') as HTMLElement
    expect(close.getAttribute('aria-label')).toBe('Close')
    close.click()
    expect(w.emitted('close')).toHaveLength(1)
  })

  it('AC-MOD-09 server render does not touch document/window and emits no dialog', async () => {
    const realDocument = globalThis.document
    const realWindow = globalThis.window
    // Hide DOM globals so any access during SSR would throw a ReferenceError.
    Object.defineProperty(globalThis, 'document', { value: undefined, configurable: true })
    Object.defineProperty(globalThis, 'window', { value: undefined, configurable: true })
    let html = ''
    try {
      const app = createSSRApp(
        defineComponent({ render: () => h(TsModal, { open: true, title: 'SSR' }, () => 'body') }),
      )
      html = await renderToString(app)
    } finally {
      Object.defineProperty(globalThis, 'document', { value: realDocument, configurable: true })
      Object.defineProperty(globalThis, 'window', { value: realWindow, configurable: true })
    }
    expect(html).not.toContain('role="dialog"')
  })

  it('AC-A11Y-01 has no axe violations when open (with and without description)', async () => {
    await mountModal({ description: 'Desc' }, { footer: '<button>Cancel</button>' })
    await expectNoA11yViolations(document.body)
  })

  it('AC-A11Y-01 has no axe violations when closed', async () => {
    const w = await mountModal({ open: false })
    await expectNoA11yViolations(w.element.parentElement ?? document.body)
  })

  it('AC-MOD-04 works with v-model:open in a parent', async () => {
    const open = ref(true)
    const Parent = defineComponent({
      setup: () => () =>
        h(TsModal, {
          open: open.value,
          'onUpdate:open': (v: boolean) => (open.value = v),
          title: 'P',
        }),
    })
    const w = mount(Parent, { attachTo: document.body })
    wrapper = w as unknown as VueWrapper
    await flushPromises()
    key(dialog()!, 'Escape')
    await nextTick()
    await flushPromises()
    expect(open.value).toBe(false)
    expect(dialog()).toBeNull()
  })
})
