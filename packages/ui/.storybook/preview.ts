import '@fontsource-variable/fraunces'
import '@fontsource-variable/figtree'
import '../src/styles/index.css'
import type { Decorator, Preview } from '@storybook/vue3-vite'

type ThemeName = 'light' | 'dark'

/** Sets `data-theme` on the document root from the toolbar `theme` global. */
const withTheme: Decorator = (_story, context) => {
  const theme: ThemeName = context.globals['theme'] === 'dark' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  return { template: '<story />' }
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme],
  parameters: {
    layout: 'padded',
    backgrounds: { disabled: true },
    controls: { expanded: true },
    a11y: { test: 'error' },
  },
}

export default preview
