# Conventions and shared contract

This file is the interface between independently built parts. If you change it, change the code and tests in the same commit.

## Identity
Direction: **warm paper and deep ink-green**. Warm off-white surfaces, near-black warm ink, a deep green primary and a saffron accent used sparingly. Soft, layered warm-tinted shadows. Medium-soft radii (tile-like). Headings in Fraunces (soft serif), UI text in Figtree, both self-hosted via `@fontsource-variable/*` (loaded by Storybook and the demo, not by the library CSS; the library only declares font stacks with fallbacks). Motion: short (120–200 ms) ease-out "settle", and none under `prefers-reduced-motion`.

## Package layout
```
packages/ui/
  src/
    index.ts                      exports everything (owned by the base commit)
    styles/tokens.css             tokens, themes, reduced motion, base resets   (unit a)
    styles/index.css              @tailwind directives + imports tokens.css      (unit a)
    tailwind-preset.ts            Tailwind preset mapping tokens                 (unit a)
    composables/useTheme.ts       theme helper                                   (unit a)
    components/<Name>/<Name>.vue  one SFC per component, e.g. TsButton/TsButton.vue
    components/<Name>/<Name>.test.ts
    components/<Name>/<Name>.stories.ts
    test/axe.ts                   axe helper (base commit)
```
Components: `TsButton TsInput TsTextarea TsSelect TsCheckbox TsSwitch TsModal TsTabs TsTooltip TsDropdownMenu TsToaster(+useToast) TsToast TsTable TsPagination TsBadge TsCard`.
Toast files: `components/TsToast/TsToast.vue` (one toast), `components/TsToast/TsToaster.vue` (viewport), `components/TsToast/useToast.ts`.

Package name `@tessel/ui`. Vue is a peer dependency. Use `useId()` from `vue` (3.5) for ids so they match between server and client.

## Tokens (CSS variables)
Colour tokens hold **space-separated RGB channels** (e.g. `--ts-color-bg: 250 247 242;`) so Tailwind can apply opacity: `rgb(var(--ts-color-bg) / <alpha-value>)`.

| Group | Variables |
| --- | --- |
| Surface | `--ts-color-bg`, `--ts-color-surface`, `--ts-color-surface-raised`, `--ts-color-subtle`, `--ts-color-overlay` |
| Lines | `--ts-color-border`, `--ts-color-border-strong` |
| Text | `--ts-color-fg`, `--ts-color-fg-muted`, `--ts-color-fg-inverse` |
| Brand | `--ts-color-primary`, `--ts-color-primary-hover`, `--ts-color-primary-fg`, `--ts-color-primary-subtle`, `--ts-color-accent`, `--ts-color-accent-fg`, `--ts-color-accent-subtle` |
| Status | `--ts-color-danger`, `--ts-color-danger-hover`, `--ts-color-danger-fg`, `--ts-color-danger-subtle`, and the same four for `success`, `warning`, `info` (`-hover` omitted for those three) |
| Focus | `--ts-color-focus` |
| Space | `--ts-space-0` … (`1 2 3 4 5 6 8 10 12 16`), 4px-based |
| Radius | `--ts-radius-sm`, `-md`, `-lg`, `-xl`, `-full` |
| Shadow | `--ts-shadow-sm`, `-md`, `-lg`, `-focus` |
| Type | `--ts-font-sans`, `--ts-font-display`, `--ts-font-mono`; `--ts-text-{xs,sm,base,lg,xl,2xl,3xl}` and `--ts-leading-{xs,…,3xl}` |
| Motion | `--ts-duration-fast`, `--ts-duration-base`, `--ts-duration-slow`, `--ts-ease-standard` |

Themes: `:root, [data-theme="light"]` = light; `[data-theme="dark"]` = dark. Reduced motion sets the three durations to `0.01ms`.

## Tailwind utility names (from the preset)
Colours: `bg-bg`, `bg-surface`, `bg-surface-raised`, `bg-subtle`, `bg-overlay`, `border-border`, `border-border-strong`, `text-fg`, `text-fg-muted`, `text-fg-inverse`, `bg-primary`, `hover:bg-primary-hover`, `text-primary-fg`, `bg-primary-subtle`, `text-primary`, `bg-accent`, `text-accent-fg`, `bg-accent-subtle`, and for `danger|success|warning|info`: `bg-X`, `text-X`, `text-X-fg`, `bg-X-subtle`, `border-X` (`hover:bg-danger-hover` exists for danger). `ring-focus`.
Spacing: Tailwind's default numeric scale (`p-4`, `gap-2`), values coming from `--ts-space-*`.
Radius: `rounded-sm|md|lg|xl|full`. Shadow: `shadow-sm|md|lg|focus`. Type: `text-xs|sm|base|lg|xl|2xl|3xl`, `font-sans|display|mono`.
Motion: `duration-fast|base|slow`, `ease-standard`.
Focus ring recipe used by every interactive element: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg`.
Components must use only these utilities (plus layout utilities). No hard-coded colours. Component CSS beyond utilities goes in the SFC `<style>` using the `--ts-*` variables.

## Component API (authoritative; extend only in the spec)
All components use `<script setup lang="ts">`, `defineProps` with a typed interface, `defineEmits`, a doc comment above the props interface, `inheritAttrs` semantics noted below. Form controls forward `$attrs` to the native control.

- **TsButton** props: `variant: 'primary'|'secondary'|'ghost'|'danger' = 'primary'`, `size: 'sm'|'md'|'lg' = 'md'`, `loading = false`, `disabled = false`, `type: 'button'|'submit'|'reset' = 'button'`. Emits `click(MouseEvent)`. Slots `default`, `leading`, `trailing`.
- **TsInput** props: `modelValue: string|number = ''`, `label?`, `hint?`, `error?`, `type = 'text'`, `placeholder?`, `disabled`, `readonly`, `required`, `name?`, `id?`. Emits `update:modelValue`. Slots `leading`, `trailing`. Exposes `focus()`.
- **TsTextarea** props as TsInput minus `type`, plus `rows = 3`. Emits `update:modelValue`.
- **TsSelect** props: `modelValue: string|number|null = null`, `options: { value: string|number; label: string; disabled?: boolean }[]`, `label?`, `hint?`, `error?`, `placeholder?`, `disabled`, `required`, `name?`, `id?`. Emits `update:modelValue`.
- **TsCheckbox** props: `modelValue = false`, `indeterminate = false`, `label?`, `hint?`, `error?`, `disabled`, `name?`, `value?`, `id?`. Emits `update:modelValue(boolean)`. Slot `default` (label content, alternative to `label`).
- **TsSwitch** props: `modelValue = false`, `label?`, `hint?`, `disabled`, `name?`, `id?`. Emits `update:modelValue(boolean)`.
- **TsModal** props: `open = false`, `title: string` (required), `description?`, `closeOnOverlay = true`, `closeOnEsc = true`. Emits `update:open(boolean)`, `close`. Slots `default`, `footer`.
- **TsTabs** props: `modelValue?: string`, `tabs: { value: string; label: string; disabled?: boolean }[]`, `label?` (aria-label of the tablist). Emits `update:modelValue`. Slots `panel-<value>`.
- **TsTooltip** props: `text: string`, `placement: 'top'|'bottom'|'left'|'right' = 'top'`, `delay = 300`. Slot `default` = trigger content (a single focusable element is expected).
- **TsDropdownMenu** props: `label: string` (trigger text), `items: { id: string; label: string; disabled?: boolean; danger?: boolean }[]`. Emits `select(id: string)`. Slot `trigger` optional override of the trigger content.
- **useToast()** returns `{ toast(opts): string, dismiss(id: string): void, toasts: Readonly<Ref<ToastItem[]>> }`. `opts`: `{ title: string; description?: string; variant?: 'neutral'|'success'|'warning'|'danger'|'info' (default 'neutral'; 'danger' is announced as alert); duration?: number }`. **TsToaster** mounts once near the app root, props `label = 'Notifications'`.
- **TsTable** props: `columns: { key: string; label: string; sortable?: boolean; align?: 'start'|'end'|'center' }[]`, `rows: Record<string, unknown>[]`, `rowKey: string`, `caption: string`, `sort?: { key: string; direction: 'asc'|'desc' } | null`, `manualSort = false`, `loading = false`, `emptyText = 'No results'`. Emits `update:sort`. Slots `cell-<key>({ row, value })`.
- **TsPagination** props: `page: number`, `pageCount: number`, `siblingCount = 1`. Emits `update:page`.
- **TsBadge** props: `variant: 'neutral'|'primary'|'success'|'warning'|'danger'|'info' = 'neutral'`. Slot `default`.
- **TsCard** props: `as: 'div'|'article'|'section' = 'div'`, `variant: 'elevated'|'outlined' = 'elevated'`. Slots `header`, `default`, `footer`.

## Tests
- Test titles start with the acceptance-criterion ID(s) they verify.
- Axe: `import { expectNoA11yViolations } from '../../test/axe'`; call it on `wrapper.element` (mounted with `attachTo: document.body` where the component teleports or needs layout).
- Unit tests run in jsdom. Colour contrast is not computed by axe in jsdom; contrast is checked by the token test (AC-A11Y-04) and by Playwright axe on real pages.

## Stories
CSF3, `Meta`/`StoryObj` from `@storybook/vue3-vite`, `tags: ['autodocs']`, title `Components/<Name>`. Stories: `Default`, one per variant/size, `Disabled`/`Loading`/`Error` where relevant, `Dark` (use a decorator that wraps the story in `<div data-theme="dark" class="p-6 bg-bg">`), and an interactive story with a `play` function where behaviour matters. Prop descriptions come from the doc comment above the props interface (do not duplicate in `argTypes` unless a control type needs help).

## Commits
Conventional Commits (`feat(ui): …`, `test(ui): …`, `docs: …`, `chore: …`), small and focused. Co-author trailer is added by the maintainer on merge commits only.
