# Actors

## A1 — Library consumer
A developer who installs or links Tessel in a Vue 3 or Nuxt 3 application.
Needs: typed props and emits, predictable slots, tree-shakable ESM, a theme that works by setting one attribute, no runtime errors during server-side rendering, and no other UI library pulled in.

## A2 — End user with a keyboard or screen reader
A person using an application built with Tessel without a mouse, or through assistive technology (screen reader, switch device, browser zoom, forced reduced motion).
Needs: every control reachable and operable by keyboard, visible focus, correct roles/names/states announced, errors associated with their fields, focus managed in overlays, sufficient contrast in both themes, and no motion when `prefers-reduced-motion: reduce` is set.

## A3 — Maintainer
A person who changes or extends the library.
Needs: specs that say what "correct" means, tests that cite acceptance criteria by ID, a Storybook that documents each component and runs an accessibility check, CI that fails on lint, type, unit, build or end-to-end regressions, and a hand-kept changelog.
