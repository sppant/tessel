# Tessel

**[Live Storybook → sppant.github.io/tessel](https://sppant.github.io/tessel/)**

[![CI](https://github.com/sppant/tessel/actions/workflows/ci.yml/badge.svg)](https://github.com/sppant/tessel/actions/workflows/ci.yml)
[![Deploy Storybook](https://github.com/sppant/tessel/actions/workflows/deploy-storybook.yml/badge.svg)](https://github.com/sppant/tessel/actions/workflows/deploy-storybook.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Tessel is an accessible Vue 3 component library: 15 components written with the Composition API and `<script setup>`, strict TypeScript, Tailwind-based styling driven by CSS-variable design tokens, and light and dark themes selected with a `data-theme` attribute. It has no dependency on any other UI library (Vue is the only peer dependency) and it renders on the server, so it works in Nuxt 3. This repository also contains a Storybook for every component and a small Nuxt 3 demo app.

|                              Light                               |                              Dark                              |
| :--------------------------------------------------------------: | :------------------------------------------------------------: |
|     ![Settings demo, light](docs/screenshots/demo-light.png)     |     ![Settings demo, dark](docs/screenshots/demo-dark.png)     |
|        ![Modal, light](docs/screenshots/modal-light.png)         |        ![Modal, dark](docs/screenshots/modal-dark.png)         |
|        ![Table, light](docs/screenshots/table-light.png)         |        ![Table, dark](docs/screenshots/table-dark.png)         |
| ![Form field with error, light](docs/screenshots/form-light.png) | ![Form field with error, dark](docs/screenshots/form-dark.png) |

Screenshots are taken from the built Storybook and demo with `node scripts/screenshots.mjs`.

## Components

| Component                 | What it is                                                          |
| ------------------------- | ------------------------------------------------------------------- |
| `TsButton`                | Primary, secondary, ghost and danger variants; sizes; loading state |
| `TsInput`, `TsTextarea`   | Labelled fields with hint and error                                 |
| `TsSelect`                | Labelled native select with hint and error                          |
| `TsCheckbox`, `TsSwitch`  | Checkbox (with indeterminate) and on/off switch                     |
| `TsModal`                 | Dialog with focus trap, focus return, Escape and overlay close      |
| `TsTabs`                  | Tablist with arrow-key navigation                                   |
| `TsTooltip`               | Hover and focus tooltip, dismissible with Escape                    |
| `TsDropdownMenu`          | Menu button with arrow-key navigation                               |
| `TsToaster`, `useToast()` | Live-region notifications                                           |
| `TsTable`, `TsPagination` | Captioned, sortable table; page navigation                          |
| `TsBadge`, `TsCard`       | Status label; surface container                                     |

Props, emits and slots are documented in Storybook (generated from the doc comments in each component).

## Quick start

Tessel is **not published to npm**. Use it from a clone of this repository.

```sh
git clone https://github.com/sppant/tessel.git
cd tessel
corepack enable && pnpm install
pnpm build:ui          # builds packages/ui/dist (index.js, index.d.ts, style.css)
```

Link `packages/ui` into your app, for example with `pnpm add link:../tessel/packages/ui` (or `file:`), or, as this repo's demo does, as a workspace dependency (`"@tessel/ui": "workspace:*"`).

### In a Vue 3 app

```ts
// main.ts
import '@tessel/ui/style.css' // tokens, themes and the utilities the components use
import '@fontsource-variable/fraunces' // optional: the intended type pairing
import '@fontsource-variable/figtree'
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TsButton, TsInput, TsModal } from '@tessel/ui'

const name = ref('')
const open = ref(false)
</script>

<template>
  <TsInput v-model="name" label="Full name" hint="As on your ID" />
  <TsButton @click="open = true">Delete account</TsButton>
  <TsModal v-model:open="open" title="Delete account" description="This cannot be undone.">
    <template #footer>
      <TsButton variant="ghost" @click="open = false">Cancel</TsButton>
      <TsButton variant="danger" @click="open = false">Delete</TsButton>
    </template>
  </TsModal>
</template>
```

Switch themes by setting `data-theme="dark"` (or `"light"`) on `<html>` or any ancestor, or call `useTheme().setTheme('dark')`.

### In Nuxt 3

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  ssr: true,
  css: ['@fontsource-variable/fraunces', '@fontsource-variable/figtree', '@tessel/ui/style.css'],
  build: { transpile: ['@tessel/ui'] },
})
```

- Import components explicitly from `@tessel/ui`. Nothing in the library touches `window` or `document` at import time, and ids come from Vue's `useId()`, so server and client markup match.
- Keep the theme in a cookie and render it on the server to avoid a flash: `useHead({ htmlAttrs: { 'data-theme': computed(() => cookie.value) } })`.
- Mount `<TsToaster />` once in `app.vue`; call `useToast().toast(...)` from client event handlers.
- `TsModal` renders only after the component has mounted on the client, so an initially-open modal appears just after hydration.

The full walkthrough is in [`apps/demo/README.md`](apps/demo/README.md); the demo itself is a settings page with a validated form, a sortable and paginated table, a confirmation modal and toasts.

## Accessibility approach

- **Native elements first.** Buttons, inputs, selects, checkboxes and tables are real elements; ARIA is added only where there is no native equivalent (dialog, tabs, menu, switch, tooltip, live region).
- **Keyboard.** Everything is operable without a pointer. Modal traps and returns focus; Tabs and Dropdown Menu use roving focus with arrow keys, Home and End; Escape closes overlays.
- **Names and messages.** Form controls bind labels, hints and errors with `for`/`id` and `aria-describedby`; errors set `aria-invalid` and are announced with `role="alert"`.
- **Focus and contrast.** One visible focus-ring recipe is used everywhere. Token pairs are checked against WCAG AA in both themes by a unit test, and axe (with colour contrast) runs on every story page and the demo in a real browser.
- **Motion.** Durations are tokens that collapse to ~0 under `prefers-reduced-motion: reduce`.
- **Rules are not silenced silently.** Each lint or axe exception has its reason written next to it. What was tested, and how, is in [`specs/acceptance-criteria.md`](specs/acceptance-criteria.md); automated checks do not replace manual testing with a screen reader, which has not been done for this project.

## Design tokens

All styling comes from CSS variables in [`packages/ui/src/styles/tokens.css`](packages/ui/src/styles/tokens.css), mapped to Tailwind utilities by [`tailwind-preset.ts`](packages/ui/src/tailwind-preset.ts).

| Group  | Variables                                                                                                                              |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Colour | `--ts-color-{bg,surface,subtle,border,fg,fg-muted,primary,accent,danger,success,warning,info,focus,…}` as space-separated RGB channels |
| Space  | `--ts-space-{0,1,2,3,4,5,6,8,10,12,16}` (4px base)                                                                                     |
| Radius | `--ts-radius-{sm,md,lg,xl,full}`                                                                                                       |
| Shadow | `--ts-shadow-{sm,md,lg,focus}`                                                                                                         |
| Type   | `--ts-font-{sans,display,mono}`, `--ts-text-*`, `--ts-leading-*`                                                                       |
| Motion | `--ts-duration-{fast,base,slow}`, `--ts-ease-standard`                                                                                 |

Identity: warm paper surfaces, deep ink-green primary, saffron accent used sparingly, Fraunces for display and Figtree for UI text. The complete list, with live swatches, is on the Design Tokens page in Storybook.

## Run it

Requires Node 22 (see `.nvmrc`) and pnpm.

```sh
pnpm install
pnpm storybook                     # Storybook on http://localhost:6006
pnpm --filter @tessel/demo dev     # Nuxt demo (run `pnpm build:ui` first)
```

```sh
pnpm lint && pnpm format:check     # ESLint (Vue + accessibility plugins) and Prettier
pnpm build:ui                      # library build, then: pnpm --filter @tessel/ui check:dist
pnpm typecheck                     # vue-tsc for the library and the demo
pnpm test                          # Vitest + Vue Test Utils (with axe checks)
pnpm build:storybook
pnpm --filter @tessel/demo build
pnpm e2e                           # Playwright against the built Storybook and demo
```

`pnpm e2e` serves `packages/ui/storybook-static` and the built demo, so run the three builds first. Install the browser once with `pnpm exec playwright install chromium`.

## Project layout

```
packages/ui     the library (@tessel/ui), Storybook config and stories
apps/demo       Nuxt 3 demo app
e2e             Playwright tests
specs           actors, use cases, features, acceptance criteria, conventions
docs            how the project was built
```

- [`specs/`](specs/): what each component must do; tests cite criteria by ID (e.g. `AC-MOD-03`).
- [`docs/how-it-was-built.md`](docs/how-it-was-built.md): the build process.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CHANGELOG.md`](CHANGELOG.md).

## License

[MIT](LICENSE)
