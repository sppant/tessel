import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(resolve(here, 'tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

type Vars = Record<string, string>

const norm = (selector: string): string => selector.replace(/\s+/g, ' ').replace(/'/g, '"').trim()

function parseDecls(body: string): Vars {
  const out: Vars = {}
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    out[m[1] as string] = (m[2] as string).replace(/\s+/g, ' ').trim()
  }
  return out
}

/** Top-level rules (outside at-rules) as [selectors, declarations]. */
function topLevelRules(source: string): { selectors: string[]; vars: Vars }[] {
  const flat = source.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
  return [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selectors: (m[1] as string).split(',').map(norm),
    vars: parseDecls(m[2] as string),
  }))
}

function themeVars(selector: string): Vars {
  const merged: Vars = {}
  for (const rule of topLevelRules(css)) {
    if (rule.selectors.includes(selector)) Object.assign(merged, rule.vars)
  }
  return merged
}

const light = themeVars(':root') // `:root, [data-theme="light"]` rules
const lightByAttr = themeVars('[data-theme="light"]')
const dark = themeVars('[data-theme="dark"]')

const status = ['danger', 'success', 'warning', 'info'] as const
const colorNames = [
  'bg',
  'surface',
  'surface-raised',
  'subtle',
  'overlay',
  'border',
  'border-strong',
  'fg',
  'fg-muted',
  'fg-inverse',
  'primary',
  'primary-hover',
  'primary-fg',
  'primary-subtle',
  'accent',
  'accent-fg',
  'accent-subtle',
  ...status.flatMap((s) => [s, `${s}-fg`, `${s}-subtle`]),
  'danger-hover',
  'focus',
]
const themed = [
  ...colorNames.map((n) => `--ts-color-${n}`),
  '--ts-shadow-sm',
  '--ts-shadow-md',
  '--ts-shadow-lg',
  '--ts-shadow-glow',
  '--ts-shadow-focus',
]
const shared = [
  ...[0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => `--ts-space-${n}`),
  ...['sm', 'md', 'lg', 'xl', 'full'].map((n) => `--ts-radius-${n}`),
  '--ts-font-sans',
  '--ts-font-display',
  '--ts-font-mono',
  ...['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'].flatMap((n) => [
    `--ts-text-${n}`,
    `--ts-leading-${n}`,
  ]),
  '--ts-duration-fast',
  '--ts-duration-base',
  '--ts-duration-slow',
  '--ts-ease-standard',
]

function channels(value: string | undefined): [number, number, number] {
  const parts = (value ?? '').split(' ').map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    throw new Error(`not RGB channels: ${String(value)}`)
  }
  return parts as [number, number, number]
}

function luminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(vars: Vars, a: string, b: string): number {
  const la = luminance(channels(vars[`--ts-color-${a}`]))
  const lb = luminance(channels(vars[`--ts-color-${b}`]))
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

describe('tokens.css', () => {
  it('AC-TOKEN-01 defines every themed variable for light and dark', () => {
    for (const name of themed) {
      expect(light[name], `light ${name}`).toBeTruthy()
      expect(dark[name], `dark ${name}`).toBeTruthy()
    }
  })

  it('AC-TOKEN-01 defines every shared variable', () => {
    for (const name of shared) expect(light[name], name).toBeTruthy()
  })

  it('AC-TOKEN-01 colour tokens are space-separated RGB channels in both themes', () => {
    for (const name of colorNames) {
      expect(() => channels(light[`--ts-color-${name}`])).not.toThrow()
      expect(() => channels(dark[`--ts-color-${name}`])).not.toThrow()
    }
  })

  it('AC-THEME-01 light is declared on :root and [data-theme="light"], dark on [data-theme="dark"]', () => {
    const rule = topLevelRules(css).find((r) => r.selectors.includes('[data-theme="light"]'))
    expect(rule?.selectors).toEqual([':root', '[data-theme="light"]'])
    expect(Object.keys(lightByAttr)).toEqual(Object.keys(rule?.vars ?? {}))
    expect(topLevelRules(css).some((r) => r.selectors.join() === '[data-theme="dark"]')).toBe(true)
  })

  // accent-fg is dark ink on orange in both themes, so it is intentionally identical.
  it('AC-THEME-01 dark overrides every themed variable with a different value', () => {
    for (const name of themed.filter(
      (n) => n.startsWith('--ts-color-') && n !== '--ts-color-accent-fg',
    )) {
      expect(dark[name], name).not.toBe(light[name])
    }
  })

  it('AC-MOTION-01 reduced-motion block sets all durations to 0.01ms on :root and themed selectors', () => {
    const m = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?\})\s*\}/)
    expect(m).not.toBeNull()
    const rules = topLevelRules(m?.[1] ?? '')
    expect(rules).toHaveLength(1)
    const rule = rules[0]
    expect(rule?.selectors).toEqual([':root', '[data-theme="light"]', '[data-theme="dark"]'])
    for (const d of ['fast', 'base', 'slow']) {
      const value = rule?.vars[`--ts-duration-${d}`] ?? ''
      expect(parseFloat(value)).toBeLessThanOrEqual(0.01)
      expect(value.endsWith('ms')).toBe(true)
    }
  })

  it('AC-MOTION-01 default durations are between 120ms and 200ms', () => {
    for (const d of ['fast', 'base', 'slow']) {
      const ms = parseFloat(light[`--ts-duration-${d}`] ?? '')
      expect(ms).toBeGreaterThanOrEqual(120)
      expect(ms).toBeLessThanOrEqual(200)
    }
  })

  describe.each([
    ['light', light],
    ['dark', dark],
  ] as const)('AC-A11Y-04 contrast in %s theme', (themeName, vars) => {
    const text: [string, string][] = [
      ['fg', 'bg'],
      ['fg', 'surface'],
      ['fg', 'subtle'],
      ['fg', 'surface-raised'],
      ['fg-muted', 'bg'],
      ['fg-muted', 'surface'],
      ['fg-muted', 'subtle'],
      ['primary-fg', 'primary'],
      ['primary-fg', 'primary-hover'],
      ['accent-fg', 'accent'],
      ['danger-fg', 'danger-hover'],
      ['primary', 'surface'],
      ['primary', 'primary-subtle'],
      ['primary', 'bg'],
      ['danger', 'surface'],
      ['danger', 'bg'],
      ...status.flatMap((s): [string, string][] => [
        [`${s}-fg`, s],
        [s, `${s}-subtle`],
      ]),
    ]
    it.each(text)(`AC-A11Y-04 %s on %s >= 4.5 (${themeName})`, (a, b) => {
      expect(contrast(vars, a, b)).toBeGreaterThanOrEqual(4.5)
    })

    const ui: [string, string][] = [
      ['border-strong', 'bg'],
      ['border-strong', 'surface'],
      ['focus', 'bg'],
      ['focus', 'surface'],
    ]
    it.each(ui)(`AC-A11Y-04 %s against %s >= 3 (${themeName})`, (a, b) => {
      expect(contrast(vars, a, b)).toBeGreaterThanOrEqual(3)
    })
  })
})
