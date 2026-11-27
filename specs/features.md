# Features

Scope is exactly what is listed here. Anything not listed is out of scope.

## Foundation
- **F-01 Design tokens.** CSS variables (`--ts-*`) for colour, spacing, radius, shadow, type scale and motion, defined in `packages/ui/src/styles/tokens.css`.
- **F-02 Theming.** Light (default) and dark themes selected by a `data-theme` attribute. A small `useTheme` composable reads/sets it and is safe during SSR.
- **F-03 Tailwind preset.** A Tailwind preset maps the tokens to utility classes. Components are styled only with those utilities.
- **F-04 Library build.** Vite library mode, ESM output, generated `.d.ts`, one extracted stylesheet (`dist/style.css`), no UI-library dependency.
- **F-05 Reduced motion.** Motion durations are tokens; they collapse to ~0 under `prefers-reduced-motion: reduce`.

## Components (prefix `Ts`)
- **F-10 TsButton** — variants, sizes, loading and disabled states.
- **F-11 TsInput** — labelled text input with hint and error.
- **F-12 TsTextarea** — labelled multi-line input with hint and error.
- **F-13 TsSelect** — labelled native select with hint and error.
- **F-14 TsCheckbox** — labelled checkbox with indeterminate state, hint and error.
- **F-15 TsSwitch** — labelled on/off switch.
- **F-16 TsModal** — modal dialog with focus trap, focus return, Escape and overlay close.
- **F-17 TsTabs** — tablist with arrow-key navigation and associated panels.
- **F-18 TsTooltip** — hover/focus tooltip dismissible with Escape.
- **F-19 TsDropdownMenu** — menu button with arrow-key navigation, typeahead-free, Escape to close.
- **F-20 TsToast** — `useToast()` + `TsToaster` live region, auto-dismiss and manual dismiss.
- **F-21 TsTable** — captioned table with sortable columns and loading/empty states.
- **F-22 TsPagination** — page navigation with current-page semantics.
- **F-23 TsBadge** — status label in six variants.
- **F-24 TsCard** — surface container with header/body/footer slots.

## Documentation and demo
- **F-30 Storybook** — one story file per component (default, variants, states, dark mode, interactive where it matters), generated prop docs, an intro page on design tokens, the a11y addon, static build deployed to GitHub Pages.
- **F-31 Nuxt demo** — `apps/demo`, a settings page (form, data table, modal, toast) working in both themes, rendered server-side.

## Quality
- **F-40 Unit tests** — Vitest + Vue Test Utils per component, with axe checks.
- **F-41 End-to-end tests** — Playwright against the built Storybook and the Nuxt demo, with an axe scan of every story.
- **F-42 CI/CD** — GitHub Actions for lint, typecheck, unit tests, builds, Playwright; separate Pages deployment workflow.
