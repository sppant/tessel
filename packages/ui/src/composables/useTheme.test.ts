import { beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from './useTheme'

describe('useTheme', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme')
  })

  it('AC-THEME-02 setTheme sets data-theme on the document element', () => {
    const { theme, setTheme } = useTheme()
    setTheme('dark')
    expect(theme.value).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('AC-THEME-02 toggleTheme flips between light and dark', () => {
    const { theme, setTheme, toggleTheme } = useTheme()
    setTheme('light')
    toggleTheme()
    expect(theme.value).toBe('dark')
    toggleTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })
})
