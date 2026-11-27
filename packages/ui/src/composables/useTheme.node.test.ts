// @vitest-environment node
import { describe, expect, it } from 'vitest'

describe('useTheme without a DOM', () => {
  it('AC-THEME-02 importing and using the module in node does not touch window or document', async () => {
    expect(typeof document).toBe('undefined')
    const { useTheme } = await import('./useTheme')
    const { theme, setTheme } = useTheme()
    expect(theme.value).toBe('light')
    expect(() => setTheme('dark')).not.toThrow()
    expect(theme.value).toBe('dark')
  })
})
