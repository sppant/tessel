import { afterEach, describe, expect, it } from 'vitest'
import { useScrollLock } from './useScrollLock'

describe('useScrollLock', () => {
  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('locks and restores the original overflow', () => {
    document.body.style.overflow = 'auto'
    const a = useScrollLock()
    a.lock()
    expect(document.body.style.overflow).toBe('hidden')
    a.unlock()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('stays locked until the last of several locks is released', () => {
    const a = useScrollLock()
    const b = useScrollLock()
    a.lock()
    b.lock()
    a.lock() // idempotent
    a.unlock()
    expect(document.body.style.overflow).toBe('hidden')
    b.unlock()
    expect(document.body.style.overflow).toBe('')
  })

  it('unlock without lock is a no-op', () => {
    const a = useScrollLock()
    a.unlock()
    expect(document.body.style.overflow).toBe('')
  })
})
