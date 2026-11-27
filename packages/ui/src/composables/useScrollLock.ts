/**
 * Reference-counted body scroll lock. Several overlays can lock at once; the
 * original `overflow` value is restored only when the last lock is released.
 * All DOM access happens inside `lock()`/`unlock()` (client-only callers).
 */
let lockCount = 0
let previousOverflow = ''

export function useScrollLock() {
  let locked = false

  function lock(): void {
    if (locked || typeof document === 'undefined') return
    locked = true
    if (lockCount === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    lockCount++
  }

  function unlock(): void {
    if (!locked || typeof document === 'undefined') return
    locked = false
    lockCount = Math.max(0, lockCount - 1)
    if (lockCount === 0) document.body.style.overflow = previousOverflow
  }

  return { lock, unlock }
}
