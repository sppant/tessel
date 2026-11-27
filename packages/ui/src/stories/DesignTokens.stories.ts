import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, onBeforeUnmount, onMounted, reactive } from 'vue'

/**
 * Reads CSS custom properties from `:root` at runtime and refreshes them when
 * `data-theme` changes, so every block below shows the values of the active theme.
 */
function useCssVars(names: readonly string[]) {
  const values = reactive<Record<string, string>>(Object.fromEntries(names.map((n) => [n, ''])))
  let observer: MutationObserver | undefined
  const read = (): void => {
    const style = getComputedStyle(document.documentElement)
    for (const name of names) values[name] = style.getPropertyValue(name).trim()
  }
  onMounted(() => {
    read()
    observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
  })
  onBeforeUnmount(() => observer?.disconnect())
  return values
}

const status = ['danger', 'success', 'warning', 'info'] as const
const statusSuffixes = (s: string): string[] =>
  s === 'danger' ? ['', '-hover', '-fg', '-subtle'] : ['', '-fg', '-subtle']

const colorGroups: { title: string; names: string[] }[] = [
  { title: 'Surface', names: ['bg', 'surface', 'surface-raised', 'subtle', 'overlay'] },
  { title: 'Lines', names: ['border', 'border-strong'] },
  { title: 'Text', names: ['fg', 'fg-muted', 'fg-inverse'] },
  {
    title: 'Brand',
    names: [
      'primary',
      'primary-hover',
      'primary-fg',
      'primary-subtle',
      'accent',
      'accent-fg',
      'accent-subtle',
    ],
  },
  ...status.map((s) => ({
    title: `Status: ${s}`,
    names: statusSuffixes(s).map((x) => `${s}${x}`),
  })),
  { title: 'Focus', names: ['focus'] },
].map((g) => ({ ...g, names: g.names.map((n) => `--ts-color-${n}`) }))

const spaces = ['0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16'].map(
  (n) => `--ts-space-${n}`,
)
const radii = ['sm', 'md', 'lg', 'xl', 'full'].map((n) => `--ts-radius-${n}`)
const shadows = ['sm', 'md', 'lg', 'glow', 'focus'].map((n) => `--ts-shadow-${n}`)
const textSizes = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'].map((n) => `--ts-text-${n}`)
const fonts = ['--ts-font-display', '--ts-font-sans', '--ts-font-mono']
const durations = ['--ts-duration-fast', '--ts-duration-base', '--ts-duration-slow']

const box =
  'border: 1px solid rgb(var(--ts-color-border)); border-radius: var(--ts-radius-md); background: rgb(var(--ts-color-surface)); color: rgb(var(--ts-color-fg));'
const mono =
  'font-family: var(--ts-font-mono); font-size: var(--ts-text-xs); color: rgb(var(--ts-color-fg-muted));'

const Colors = defineComponent({
  setup() {
    const all = colorGroups.flatMap((g) => g.names)
    return { groups: colorGroups, values: useCssVars(all), box, mono }
  },
  template: `
    <div style="display: grid; gap: 2rem; font-family: var(--ts-font-sans);">
      <section v-for="g in groups" :key="g.title">
        <h3 style="margin: 0 0 0.75rem; font-family: var(--ts-font-display); font-size: var(--ts-text-lg); color: rgb(var(--ts-color-fg));">{{ g.title }}</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr)); gap: 0.75rem;">
          <div v-for="n in g.names" :key="n" :style="box + ' overflow: hidden;'">
            <div :style="'height: 3rem; border-bottom: 1px solid rgb(var(--ts-color-border)); background: rgb(var(' + n + '));'"></div>
            <div style="padding: 0.5rem 0.75rem; display: grid; gap: 0.125rem;">
              <code style="font-size: var(--ts-text-xs);">{{ n }}</code>
              <span :style="mono">{{ values[n] }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>`,
})

const Spacing = defineComponent({
  setup: () => ({ names: spaces, values: useCssVars(spaces), box, mono }),
  template: `
    <table style="border-collapse: collapse; font-family: var(--ts-font-sans); color: rgb(var(--ts-color-fg));">
      <caption style="text-align: start; padding-bottom: 0.5rem; color: rgb(var(--ts-color-fg-muted));">Spacing scale (4px base)</caption>
      <thead><tr><th scope="col" style="text-align: start; padding: 0.25rem 1rem 0.25rem 0;">Token</th><th scope="col" style="text-align: start; padding: 0.25rem 1rem;">Value</th><th scope="col" style="text-align: start; padding: 0.25rem 0;">Size</th></tr></thead>
      <tbody>
        <tr v-for="n in names" :key="n">
          <td style="padding: 0.25rem 1rem 0.25rem 0;"><code>{{ n }}</code></td>
          <td style="padding: 0.25rem 1rem;"><span :style="mono">{{ values[n] }}</span></td>
          <td style="padding: 0.25rem 0;"><span aria-hidden="true" :style="'display: block; height: 0.75rem; border-radius: var(--ts-radius-sm); background: rgb(var(--ts-color-primary)); width: var(' + n + ');'"></span></td>
        </tr>
      </tbody>
    </table>`,
})

const RadiusShadow = defineComponent({
  setup: () => ({ radii, shadows, values: useCssVars([...radii, ...shadows]), mono }),
  template: `
    <div style="display: grid; gap: 2rem; font-family: var(--ts-font-sans); color: rgb(var(--ts-color-fg));">
      <section>
        <h3 style="margin: 0 0 0.75rem; font-family: var(--ts-font-display); font-size: var(--ts-text-lg);">Radius</h3>
        <div style="display: flex; flex-wrap: wrap; gap: 1.5rem;">
          <div v-for="n in radii" :key="n" style="display: grid; gap: 0.5rem; justify-items: start;">
            <div aria-hidden="true" :style="'width: 5rem; height: 5rem; border: 2px solid rgb(var(--ts-color-border-strong)); background: rgb(var(--ts-color-surface-raised)); border-radius: var(' + n + ');'"></div>
            <code style="font-size: var(--ts-text-xs);">{{ n }}</code>
            <span :style="mono">{{ values[n] }}</span>
          </div>
        </div>
      </section>
      <section>
        <h3 style="margin: 0 0 0.75rem; font-family: var(--ts-font-display); font-size: var(--ts-text-lg);">Shadow</h3>
        <div style="display: flex; flex-wrap: wrap; gap: 2rem; padding: 0.5rem;">
          <div v-for="n in shadows" :key="n" style="display: grid; gap: 0.5rem; justify-items: start;">
            <div aria-hidden="true" :style="'width: 6rem; height: 4rem; border-radius: var(--ts-radius-lg); background: rgb(var(--ts-color-surface-raised)); box-shadow: var(' + n + ');'"></div>
            <code style="font-size: var(--ts-text-xs);">{{ n }}</code>
          </div>
        </div>
      </section>
    </div>`,
})

const Typography = defineComponent({
  setup: () => ({ sizes: textSizes, fonts, values: useCssVars([...textSizes, ...fonts]), mono }),
  template: `
    <div style="display: grid; gap: 2rem; color: rgb(var(--ts-color-fg));">
      <section>
        <h3 style="margin: 0 0 0.75rem; font-family: var(--ts-font-display); font-size: var(--ts-text-lg);">Font families</h3>
        <div style="display: grid; gap: 0.75rem;">
          <div v-for="f in fonts" :key="f">
            <p :style="'margin: 0; font-size: var(--ts-text-xl); font-family: var(' + f + ');'">The quick brown fox jumps over the lazy dog</p>
            <code style="font-size: var(--ts-text-xs);">{{ f }}</code>
            <span :style="mono"> {{ values[f] }}</span>
          </div>
        </div>
      </section>
      <section>
        <h3 style="margin: 0 0 0.75rem; font-family: var(--ts-font-display); font-size: var(--ts-text-lg);">Type scale</h3>
        <div style="display: grid; gap: 0.75rem;">
          <div v-for="s in sizes" :key="s">
            <p :style="'margin: 0; font-family: var(--ts-font-sans); font-size: var(' + s + ');'">Settle into the details</p>
            <code style="font-size: var(--ts-text-xs);">{{ s }}</code>
            <span :style="mono"> {{ values[s] }}</span>
          </div>
        </div>
      </section>
    </div>`,
})

const Motion = defineComponent({
  setup() {
    const values = useCssVars([...durations, '--ts-ease-standard'])
    return { durations, values, mono, box }
  },
  template: `
    <div style="display: grid; gap: 1rem; font-family: var(--ts-font-sans); color: rgb(var(--ts-color-fg)); max-width: 40rem;">
      <p style="margin: 0;">Hover or focus a tile to see each duration. Under <code>prefers-reduced-motion: reduce</code> the three durations resolve to <code>0.01ms</code>, so the tiles stop moving.</p>
      <p :style="mono">--ts-ease-standard: {{ values['--ts-ease-standard'] }}</p>
      <div v-for="d in durations" :key="d" style="display: flex; align-items: center; gap: 1rem;">
        <button
          type="button"
          :style="'transition: transform var(' + d + ') var(--ts-ease-standard), box-shadow var(' + d + ') var(--ts-ease-standard); ' + box + ' padding: 0.5rem 1rem; box-shadow: var(--ts-shadow-sm); cursor: pointer; font: inherit;'"
          @mouseenter="$event.currentTarget.style.transform = 'translateY(-4px)'"
          @mouseleave="$event.currentTarget.style.transform = ''"
          @focus="$event.currentTarget.style.transform = 'translateY(-4px)'"
          @blur="$event.currentTarget.style.transform = ''"
        >Settle</button>
        <code style="font-size: var(--ts-text-xs);">{{ d }}</code>
        <span :style="mono">{{ values[d] }}</span>
      </div>
    </div>`,
})

const meta = {
  title: 'Foundations/Design Tokens',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ColorTokens: Story = {
  render: () => ({ components: { Colors }, template: '<Colors />' }),
}
export const SpacingTokens: Story = {
  render: () => ({ components: { Spacing }, template: '<Spacing />' }),
}
export const RadiusAndShadow: Story = {
  render: () => ({ components: { RadiusShadow }, template: '<RadiusShadow />' }),
}
export const TypeTokens: Story = {
  render: () => ({ components: { Typography }, template: '<Typography />' }),
}
export const MotionTokens: Story = {
  render: () => ({ components: { Motion }, template: '<Motion />' }),
}
