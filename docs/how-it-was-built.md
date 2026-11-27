# How it was built

A factual account of how Tessel was put together: the split, what each agent was given, what changed after review, and what went wrong along the way. Nothing here is aspirational; it describes what happened.

## Order of work

1. **Specs first.** Before any code, `specs/` was written: actors, use cases, features, acceptance criteria (with IDs) and a `conventions.md` that fixes the shared contract: token names, Tailwind utility names, file layout, and the props/emits/slots of every component.
2. **Base commit.** A pnpm workspace, the `@tessel/ui` manifest with pinned dependencies, a lockfile, the Vitest config, an axe helper and a pre-written `src/index.ts` exporting every component. All four branches forked from this commit, so they shared one set of dependency versions and one set of export names.
3. **Four parallel units**, each in its own git worktree and branch, run as separate subagents:

| Unit                       | Branch                | Given                                                                                                                                                                                                                   |
| -------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (a) Tokens, theme, build   | `feat/foundation`     | Token and utility names from `conventions.md`; build tokens, Tailwind preset and config, `useTheme`, Vite library build with declarations, a dist check script, token/contrast/theme tests, ESLint config, CI workflow. |
| (b) Form components        | `feat/forms`          | `TsButton`, `TsInput`, `TsTextarea`, `TsSelect`, `TsCheckbox`, `TsSwitch` with tests and stories, to the exact APIs in `conventions.md`.                                                                                |
| (c) Overlay and navigation | `feat/overlays-nav`   | `TsModal`, `TsTabs`, `TsTooltip`, `TsDropdownMenu`, the toast set, plus their own focus-trap and scroll-lock helpers; tests and stories.                                                                                |
| (d) Data, docs, demo       | `feat/data-docs-demo` | `TsTable`, `TsPagination`, `TsBadge`, `TsCard`; Storybook configuration and docs pages; the Nuxt demo; the Pages deploy workflow.                                                                                       |

Every agent was told which files it owned, to leave `index.ts`, specs and other units' files alone, to commit in small Conventional-Commit steps, and to report what it could not verify. None of them could see the others' work, so the units (b), (c) and (d) wrote components against a token system and Tailwind preset that did not exist on their branches.

4. **Merges** were done by the maintainer with merge commits, in this order: foundation, overlays-nav, forms, data-docs-demo. Each diff was read before merging. The only textual conflict was `pnpm-lock.yaml` (units (a) and (d) both changed it); it was resolved by taking the already-merged lockfile and re-running `pnpm install`, not by hand-editing.
5. **Integration work** after merging: formatting, lint, typecheck and library build on the combined tree, then an SSR test, the Playwright suite, screenshots, README and these docs.

## What changed after review

- **Spec.** Unit (c) noticed that AC-TST-02 said the alert toast variant was `error` while `conventions.md` said `danger`. The code followed `conventions.md`; the acceptance criterion was corrected in its own commit.
- **Formatting.** 49 files from the agents failed `prettier --check`; they were reformatted in one commit.
- **Lint.** 25 ESLint errors appeared once the accessibility plugin ran over everything. Two were configuration, with reasons: omitting attrs via rest destructuring (`ignoreRestSiblings`), and `label-has-for` accepting `for`/`id` association as well as nesting. Four were genuine pattern exceptions, each documented where it lives: the Modal scrim click (keyboard users have Escape and the Close button), the Switch's label-text click (the focusable `role="switch"` button handles the keyboard), and the hover/focus listeners on the Tooltip and Toast roots, which only track visibility or pause a timer.
- **Storybook config.** `.storybook/main.ts` failed `vue-tsc` with TS2589 (excessively deep type instantiation) from `flat(Infinity)`; replaced with a small typed recursive helper.
- **Library declarations.** See mistake 1 below.
- **CI.** The workflow typechecked before building the library (the demo's typecheck needs `dist`) and never built the demo before Playwright. Both were reordered.
- **Tests added by the maintainer.** `AC-SSR-01` (import and render every export without a DOM) and all Playwright specs; the agents had no built Storybook or demo to test against.

## Mistakes that tests, builds or review caught

1. **Circular slot types (units (c) and (d)).** `TsModal` and `TsCard` declared `const slots = useSlots()` and read it in the template. Unit tests and `vue-tsc --noEmit` passed. The library build then printed `TS7022: 'slots' implicitly has type 'any'` from the declaration generator, for both components. Fix: use `$slots` in the templates and drop the local variable. Found only by running the real build on the merged tree.
2. **Duplicate ids across test mounts (unit (b)).** Mounts left attached to `document.body` kept stale DOM, and `useId()` values repeat across separate mounts, so label-to-input lookups matched the wrong element and tests failed. The agent found it from failing tests and added `enableAutoUnmount(afterEach)` to every test file.
3. **Lint fix that broke tests (maintainer).** To silence the accessibility lint on the Tooltip and Toast roots, `eslint-disable` comments were put at the top of their templates. That turned each single-root template into a fragment, so `wrapper.element` became a comment node and 12 unit tests failed. Caught by the unit suite on the next run. Fix: remove the comments and scope the exception in the ESLint config, with the reason written there. Comments at the root of a single-root template are not safe.
4. **Missing Vue plugin in Storybook (unit (d)).** The first Storybook build failed on `.vue` files because the vue3-vite framework does not add the SFC plugin. Fixed in `viteFinal`, guarded so it is not added twice if `vite.config.ts` already has it.
5. **A scanner that could not be trusted yet (maintainer).** The first draft of the story-wide axe scan passed with zero violations. Before relying on that, a sanity check injected a low-contrast paragraph, an image without alt text and an unnamed button into a story. That check failed with "Axe is already running": Storybook's own a11y addon runs axe on render, and the scan was racing it. The scan had only passed because of a fixed 150 ms wait. It now retries while axe is busy. After the fix the sanity check showed `color-contrast` running and all three injected problems reported.

6. **Storybook ran the library's declaration plugin (units (a) and (d), missed by the maintainer).** Storybook inherits `packages/ui/vite.config.ts`, which includes `vite-plugin-dts`. Local builds and the CI run passed because `dist` and earlier build output already existed. The first run of the separate Pages workflow, on a clean checkout, failed in the Storybook build with an api-extractor error from that plugin. Fix: strip the `vite:dts` plugin in Storybook's `viteFinal`, verified by building Storybook with `dist` deleted and `STORYBOOK_BASE=/tessel/`. Passing the same step in CI did not prove the deploy workflow would pass, because the environments differed.

## Smaller process notes

- Unit (b) committed its stories inside a commit titled "isolate mounts between tests". The history was not rewritten, so that commit message does not describe all of its contents.
- Unit (c) made a throwaway WIP commit early on and removed it with a soft reset before its real commits.
- Unit (a) kept `--ts-color-accent-fg` identical in both themes (dark ink on saffron); its theme-difference test exempts that one token and says why.
- Storybook stories were typechecked by the agents but not run until the maintainer built and scanned them after merging. The agents could not see rendered output because the tokens and preset were on a different branch; the first look at the real visuals was after the merge.

## Redesign after the first release

After the first publish the visual identity was changed to follow the look of a reference product site (dark green-black surfaces, neon green accent, heavy Inter headings, bordered cards). Because components only use semantic token utilities, most of the change was the token file; Button, Badge and Card got small class changes, and the demo got new layout CSS. The existing contrast test, 300 unit tests and the Playwright axe scan of every story were rerun against the new palette and passed. One test needed a value change, not a weaker assertion: the orange accent was initially identical in both themes, which the "dark differs from light" test rejected, so the light value was adjusted. The e2e theme test was updated because the demo now defaults to dark.

## What has not been done

- No manual testing with a screen reader. Automated axe checks and keyboard tests cannot replace it.
- Only Chromium is covered by Playwright.
