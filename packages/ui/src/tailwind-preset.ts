import type { Config } from 'tailwindcss'

const color = (name: string): string => `rgb(var(--ts-color-${name}) / <alpha-value>)`

const statusColors = (name: string, hover = false): Record<string, string> => ({
  DEFAULT: color(name),
  ...(hover ? { hover: color(`${name}-hover`) } : {}),
  fg: color(`${name}-fg`),
  subtle: color(`${name}-subtle`),
})

const spacingSteps = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const
const textSteps = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'] as const

const spacing = Object.fromEntries(spacingSteps.map((n) => [String(n), `var(--ts-space-${n})`]))

const fontSize = Object.fromEntries(
  textSteps.map((s) => [s, [`var(--ts-text-${s})`, { lineHeight: `var(--ts-leading-${s})` }]]),
) as NonNullable<NonNullable<Config['theme']>['extend']>['fontSize']

/** Tailwind preset that maps the `--ts-*` design tokens to utilities. */
const preset: Partial<Config> = {
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      bg: color('bg'),
      surface: { DEFAULT: color('surface'), raised: color('surface-raised') },
      subtle: color('subtle'),
      overlay: color('overlay'),
      border: { DEFAULT: color('border'), strong: color('border-strong') },
      fg: { DEFAULT: color('fg'), muted: color('fg-muted'), inverse: color('fg-inverse') },
      primary: statusColors('primary', true),
      accent: { DEFAULT: color('accent'), fg: color('accent-fg'), subtle: color('accent-subtle') },
      danger: statusColors('danger', true),
      success: statusColors('success'),
      warning: statusColors('warning'),
      info: statusColors('info'),
      focus: color('focus'),
    },
    extend: {
      spacing,
      borderRadius: {
        sm: 'var(--ts-radius-sm)',
        md: 'var(--ts-radius-md)',
        lg: 'var(--ts-radius-lg)',
        xl: 'var(--ts-radius-xl)',
        full: 'var(--ts-radius-full)',
      },
      boxShadow: {
        sm: 'var(--ts-shadow-sm)',
        md: 'var(--ts-shadow-md)',
        lg: 'var(--ts-shadow-lg)',
        glow: 'var(--ts-shadow-glow)',
        focus: 'var(--ts-shadow-focus)',
      },
      fontSize,
      fontFamily: {
        sans: 'var(--ts-font-sans)',
        display: 'var(--ts-font-display)',
        mono: 'var(--ts-font-mono)',
      },
      transitionDuration: {
        fast: 'var(--ts-duration-fast)',
        base: 'var(--ts-duration-base)',
        slow: 'var(--ts-duration-slow)',
      },
      transitionTimingFunction: { standard: 'var(--ts-ease-standard)' },
      ringColor: { focus: color('focus') },
    },
  },
}

export default preset
