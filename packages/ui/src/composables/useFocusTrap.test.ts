import { afterEach, describe, expect, it } from 'vitest'
import { getFocusable, trapTab } from './useFocusTrap'

function setup(html: string) {
  document.body.innerHTML = `<div id="box" tabindex="-1">${html}</div>`
  return document.getElementById('box') as HTMLElement
}
function tab(box: HTMLElement, shiftKey = false) {
  const e = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true, bubbles: true })
  trapTab(e, box)
  return e
}

describe('useFocusTrap', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('lists tabbable elements and skips disabled/hidden ones', () => {
    const box = setup(
      '<button>a</button><button disabled>b</button><div hidden><a href="#">x</a></div><input />',
    )
    expect(getFocusable(box).length).toBe(2)
  })

  it('wraps forward from last to first', () => {
    const box = setup('<button id="a">a</button><button id="b">b</button>')
    document.getElementById('b')!.focus()
    expect(tab(box).defaultPrevented).toBe(true)
    expect(document.activeElement?.id).toBe('a')
  })

  it('wraps backward from first to last', () => {
    const box = setup('<button id="a">a</button><button id="b">b</button>')
    document.getElementById('a')!.focus()
    tab(box, true)
    expect(document.activeElement?.id).toBe('b')
  })

  it('does not interfere in the middle', () => {
    const box = setup('<button id="a">a</button><button id="m">m</button><button id="b">b</button>')
    document.getElementById('m')!.focus()
    expect(tab(box).defaultPrevented).toBe(false)
  })

  it('keeps focus on the container when it has no focusable content', () => {
    const box = setup('<p>text</p>')
    box.focus()
    expect(tab(box).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(box)
  })
})
