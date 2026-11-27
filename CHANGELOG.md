# Changelog

All notable changes are recorded here by hand. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Visual redesign: deep green-black surfaces with flat 1px borders, a neon green primary with a soft glow (deeper green in the light theme), an orange accent, ~12px radii, and heavy tightly tracked Inter type (replaces the warm paper / Fraunces / Figtree look). Added the `--ts-shadow-glow` token and `shadow-glow` utility.
- Storybook and the Nuxt demo now default to the dark theme; the library itself still defaults to light when no `data-theme` is set.
- Demo: floating bordered header, grid-and-glow background and a centred hero heading.

### Added

- `@tessel/ui`: 15 accessible Vue 3 components: Button, Input, Textarea, Select, Checkbox, Switch, Modal, Tabs, Tooltip, Dropdown Menu, Toast (`TsToaster` and `useToast`), Table, Pagination, Badge, Card.
- Design tokens as CSS variables, a Tailwind preset, light and dark themes via `data-theme`, a `useTheme` composable, and reduced-motion support.
- Vite library build (ESM, generated `.d.ts`, extracted `style.css`).
- Storybook 10 with docs generated from props and comments, a design-tokens page, and the accessibility addon; deployed to GitHub Pages.
- Nuxt 3 demo (`apps/demo`): a server-rendered settings page with a form, table, modal, toasts and a theme toggle.
- Vitest unit tests with axe checks (cited by acceptance-criterion ID) and Playwright tests: keyboard behaviour, an axe scan of every story in both themes, and the demo.
- Specs (`specs/`), contributing guide, and `docs/how-it-was-built.md`.
- GitHub Actions: CI (lint, format, build, typecheck, unit tests, Storybook, demo, Playwright) and a Pages deployment workflow.
