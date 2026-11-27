# Tessel demo (Nuxt 3)

A server-rendered settings page built with `@tessel/ui`: a profile form with validation, a sortable and paginated team table, a confirmation modal, toasts, tabs, cards and a light/dark theme toggle that survives reloads.

## Run it

`@tessel/ui` resolves to its **built output** (`packages/ui/dist`), so build the library first:

```sh
pnpm install
pnpm build:ui                       # produces packages/ui/dist (index.js, index.d.ts, style.css)
pnpm --filter @tessel/demo dev      # http://localhost:3000
pnpm --filter @tessel/demo build    # production build (also: generate, preview)
pnpm --filter @tessel/demo typecheck
```

Without `dist`, `nuxt prepare` still works but the page cannot import `@tessel/ui`, and `typecheck` reports `Cannot find module '@tessel/ui'`.

What to look at:

- `pages/index.vue`: the Settings page (explicit imports from `@tessel/ui`, no auto-import magic).
- `composables/useAppTheme.ts`: theme state in a cookie, `data-theme` written on `<html>` during SSR.
- `assets/main.css`: the demo's own layout CSS, written against the `--ts-*` variables. The library's `style.css` only contains utilities the components use, so the app does not rely on it for layout.

## Using Tessel in Nuxt

**1. Install.** `@tessel/ui` has `vue` as a peer dependency (Nuxt provides it). Add the two self-hosted fonts if you want the intended look:

```sh
pnpm add @tessel/ui @fontsource-variable/fraunces @fontsource-variable/figtree
```

In this monorepo the dependency is `"@tessel/ui": "workspace:*"`.

**2. Configure Nuxt.** Import the stylesheet globally and let Nuxt's bundler process the package:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  ssr: true,
  css: [
    '@fontsource-variable/fraunces',
    '@fontsource-variable/figtree',
    '@tessel/ui/style.css', // tokens, themes and the utilities the components use
  ],
  build: { transpile: ['@tessel/ui'] },
})
```

The library declares font stacks with fallbacks but does not bundle fonts; load them in the app as above.

**3. Import components by name.**

```vue
<script setup lang="ts">
import { TsButton, TsCard } from '@tessel/ui'
</script>
```

**4. Theme.** Themes are selected by a `data-theme="light" | "dark"` attribute (light is the default when the attribute is absent). To avoid a flash of the wrong theme, keep the choice in a cookie and render the attribute on the server:

```ts
const cookie = useCookie<'light' | 'dark'>('ts-theme', {
  default: () => 'light',
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 365,
})
useHead({ htmlAttrs: { 'data-theme': computed(() => cookie.value) } })
```

`useTheme()` from `@tessel/ui` is safe to import during SSR; call its `setTheme()` from event handlers (the demo does this in the toggle) so the attribute updates immediately on the client. See `composables/useAppTheme.ts`.

**5. Toasts.** Mount `<TsToaster />` once near the root (`app.vue`), then call `useToast().toast({ title, description, variant })` from anywhere on the client, for example in event handlers. The toaster renders its live region on the server and stays empty until a toast is shown.

**6. SSR notes.**

- Components generate ids with Vue's `useId()`, so server and client markup match.
- Nothing in the library touches `window` or `document` at import time. `TsModal` teleports to `body` only while open, which only happens after user interaction.
- Do not pre-fill toasts during setup on the server; toast state is client-side.
- Colour tokens are space-separated RGB channels (`--ts-color-bg: 250 247 242`). Use them as `rgb(var(--ts-color-bg))` in your own CSS.
