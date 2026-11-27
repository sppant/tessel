import type { StorybookConfig } from '@storybook/vue3-vite'
import vue from '@vitejs/plugin-vue'
import { mergeConfig } from 'vite'
import type { PluginOption } from 'vite'

/** True if any (possibly nested) plugin entry is the Vue SFC plugin. */
function hasVuePlugin(plugins: PluginOption[] | undefined): boolean {
  return (plugins ?? []).some((entry) => {
    if (Array.isArray(entry)) return hasVuePlugin(entry)
    return Boolean(entry) && (entry as { name?: string }).name === 'vite:vue'
  })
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
