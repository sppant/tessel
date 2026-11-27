import { ref, type Ref } from 'vue'

export type Theme = 'light' | 'dark'

const theme = ref<Theme>('light')
let initialised = false

function readInitial(): void {
  if (initialised || typeof document === 'undefined') return
  initialised = true
  theme.value = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

/** Shared light/dark theme state. Safe to import during SSR: nothing runs at module load. */
export function useTheme(): {
  theme: Ref<Theme>
  setTheme: (value: Theme) => void
  toggleTheme: () => void
} {
  readInitial()

  function setTheme(value: Theme): void {
    theme.value = value
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', value)
    }
  }

  function toggleTheme(): void {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return { theme, setTheme, toggleTheme }
}
