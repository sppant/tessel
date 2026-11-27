import type { StorybookConfig } from '@storybook/vue3-vite'
import vue from '@vitejs/plugin-vue'
import { mergeConfig } from 'vite'
import type { PluginOption } from 'vite'

/** Removes plugins by name, including inside nested plugin arrays. */
function withoutPlugins(plugins: PluginOption[] | undefined, names: string[]): PluginOption[] {
  return (plugins ?? []).flatMap((entry): PluginOption[] => {
    if (Array.isArray(entry)) return [withoutPlugins(entry, names)]
    const name = entry ? (entry as { name?: string }).name : undefined
    return name && names.includes(name) ? [] : [entry]
  })
}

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
  // The package's vite.config.ts is the library build (declaration generation via vite-plugin-dts).
  // Storybook inherits it, but must not generate declarations: that step needs api-extractor files
  // and a clean tree, and failed on a fresh CI checkout.
  viteFinal: (viteConfig) => {
    const plugins = withoutPlugins(viteConfig.plugins, ['vite:dts'])
    return mergeConfig(
      { ...viteConfig, plugins },
      {
        base: process.env.STORYBOOK_BASE ?? '/',
        // The framework does not add the Vue SFC plugin itself; add it unless vite.config.ts already did.
        plugins: hasVuePlugin(plugins) ? [] : [vue()],
      },
    )
  },
}

export default config
