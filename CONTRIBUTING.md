# Contributing

Thanks for helping with Tessel. The short version:

1. **Read the specs.** `specs/` says what each component must do. Behaviour changes start there: update `specs/acceptance-criteria.md` (and `specs/conventions.md` if a prop or token changes) in the same commit as the code.
2. **Set up.** Use the Node version in `.nvmrc`, then `corepack enable && pnpm install`.
3. **Work in small steps.** One focused change per commit, using [Conventional Commits](https://www.conventionalcommits.org/) (`feat(ui): …`, `fix(ui): …`, `test(ui): …`, `docs: …`, `chore: …`).
4. **Cite criteria in tests.** Start test titles with the acceptance-criterion ID, e.g. `AC-MOD-03 keeps focus inside the dialog`.
5. **Add or update a story** for any visible change. Check the Accessibility panel in Storybook.
6. **Run the checks** before opening a pull request:

   ```sh
   pnpm lint && pnpm format:check
   pnpm typecheck
   pnpm test
   pnpm build:ui && pnpm build:storybook
   pnpm e2e
   ```

7. **Update `CHANGELOG.md`** under "Unreleased".

Accessibility rules are not negotiable: do not silence an axe or lint rule without a written reason next to the suppression.
