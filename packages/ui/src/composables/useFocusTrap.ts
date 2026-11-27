const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/** Returns the tabbable descendants of `container` in DOM order (skips hidden ones). */
export function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      !el.hasAttribute('hidden') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      !el.closest('[hidden]'),
  )
}

/** Moves focus to the first focusable element in `container`, or to the container itself. */
export function focusFirst(container: HTMLElement): void {
  const first = getFocusable(container)[0]
  ;(first ?? container).focus()
}

/**
 * Keydown handler that keeps Tab / Shift+Tab inside `container`.
 * With no focusable content the container itself (tabindex="-1") keeps focus.
 */
export function trapTab(event: KeyboardEvent, container: HTMLElement): void {
  if (event.key !== 'Tab') return
  const items = getFocusable(container)
  if (items.length === 0) {
    event.preventDefault()
    container.focus()
    return
  }
  const first = items[0]!
  const last = items[items.length - 1]!
  const active = document.activeElement
  if (event.shiftKey) {
    if (active === first || active === container || !container.contains(active)) {
      event.preventDefault()
      last.focus()
    }
  } else if (active === last || !container.contains(active)) {
    event.preventDefault()
    first.focus()
  }
}

/** Composable wrapper exposing the trap helpers (kept stateless so it is SSR-safe). */
export function useFocusTrap() {
  return { getFocusable, focusFirst, trapTab }
}
