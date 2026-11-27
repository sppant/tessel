export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  devtools: { enabled: false },
  telemetry: false,
  // Fonts first, then the library stylesheet (tokens + component utilities), then the demo's own layout CSS.
  css: [
    '@fontsource-variable/fraunces',
    '@fontsource-variable/figtree',
    '@tessel/ui/style.css',
    '~/assets/main.css',
  ],
  build: {
    transpile: ['@tessel/ui'],
  },
  typescript: {
    strict: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Settings · Tessel demo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'A server-rendered settings page built with Tessel components.',
        },
      ],
    },
  },
})
