import type { StorybookConfig } from '@storybook/vue3-vite'
import vue from '@vitejs/plugin-vue'
import { mergeConfig } from 'vite'
import type { Plugin, PluginOption } from 'vite'

// Node global; the package tsconfig only loads the Vite client types.
declare const process: { env: Record<string, string | undefined> }

function hasVuePlugin(plugins: PluginOption[] | undefined): boolean {
  const flat = (plugins ?? []).flat(Infinity) as (Plugin | false | null | undefined)[]
  return flat.some((p) => Boolean(p) && (p as Plugin).name === 'vite:vue')
}

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)', '../src/**/*.mdx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/vue3-vite',
    // Props tables are generated from the TypeScript props and their `/** */` comments.
    options: { docgen: 'vue-component-meta' },
  },
  core: { disableTelemetry: true },
  // STORYBOOK_BASE lets the Pages deployment serve Storybook from a sub-path.
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      base: process.env.STORYBOOK_BASE ?? '/',
      // The framework does not add the Vue SFC plugin itself; add it unless vite.config.ts already did.
      plugins: hasVuePlugin(viteConfig.plugins) ? [] : [vue()],
    }),
}

export default config
