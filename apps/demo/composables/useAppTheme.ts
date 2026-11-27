import { computed } from 'vue'
import { useCookie, useHead } from '#imports'
import { useTheme } from '@tessel/ui'

export type AppTheme = 'light' | 'dark'

/**
 * Theme state for the demo. The choice lives in a cookie so the server can write
 * `data-theme` on `<html>` in the first response (no flash of the wrong theme).
 * Call once, in `app.vue`.
 */
export function useAppTheme() {
  const cookie = useCookie<AppTheme>('ts-theme', {
    default: () => 'dark',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })
  const theme = computed<AppTheme>(() => (cookie.value === 'light' ? 'light' : 'dark'))

  // Rendered into the HTML on the server and kept in sync on the client.
  useHead({ htmlAttrs: { 'data-theme': theme } })

  const { setTheme } = useTheme()

  function toggleTheme(): void {
    const next: AppTheme = theme.value === 'dark' ? 'light' : 'dark'
    cookie.value = next
    setTheme(next)
  }

  return { theme, toggleTheme }
}
