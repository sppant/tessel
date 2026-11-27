# Acceptance criteria

Each criterion is testable. Tests cite the ID in the test title, e.g. `it('AC-BTN-03 sets aria-busy while loading', …)`.
Unit tests: `*.test.ts` next to the component. End-to-end: `e2e/*.spec.ts`.

## Cross-cutting

| ID | Criterion |
| --- | --- |
| AC-A11Y-01 | Every component, rendered in its default state and in each documented state, has zero axe violations (unit test using axe-core). |
| AC-A11Y-02 | Every Storybook story page has zero axe violations in light and dark theme (Playwright + axe). |
| AC-A11Y-03 | Every interactive element shows a visible focus indicator with at least 3:1 contrast against its surroundings in both themes. |
| AC-A11Y-04 | Text/background colour pairs defined by the semantic tokens meet WCAG AA (4.5:1 normal text, 3:1 large text and UI boundaries) in both themes (unit test computing contrast from `tokens.css`). |
| AC-THEME-01 | `:root` without `data-theme` renders the light theme; `data-theme="dark"` on any ancestor switches every token to the dark value. |
| AC-THEME-02 | `useTheme().setTheme('dark')` sets `data-theme="dark"` on `document.documentElement`; importing the module never touches `window`/`document`. |
| AC-MOTION-01 | Under `prefers-reduced-motion: reduce` the motion duration tokens resolve to 0.01ms or less. |
| AC-TOKEN-01 | `tokens.css` defines the variables listed in `specs/conventions.md` for both themes. |
| AC-BUILD-01 | `pnpm --filter @tessel/ui build` produces `dist/index.js` (ESM), `dist/index.d.ts` and `dist/style.css`. |
| AC-BUILD-02 | The built library has no import from any package other than `vue` (peer dependency). |
| AC-SSR-01 | `import '@tessel/ui'` in a Node (non-DOM) environment does not throw, and every component renders to a string with `renderToString`. |
| AC-STORY-01 | Every component has a `*.stories.ts` file with a default story, variant stories, state stories (disabled/loading/error where applicable) and a dark-mode story. |
| AC-STORY-02 | The Storybook static build succeeds and its a11y addon is enabled. |
| AC-NUXT-01 | The Nuxt demo builds and the settings page is server-rendered (response HTML contains the page heading). |
| AC-NUXT-02 | The demo page has zero axe violations in light and dark theme; the theme toggle changes `data-theme`. |

## Button (TsButton)

| ID | Criterion |
| --- | --- |
| AC-BTN-01 | Renders a native `<button>` with `type="button"` by default; `type` prop is forwarded. |
| AC-BTN-02 | `variant` (`primary`, `secondary`, `ghost`, `danger`) and `size` (`sm`, `md`, `lg`) are reflected as distinct classes. |
| AC-BTN-03 | `loading` sets `aria-busy="true"`, shows a spinner marked `aria-hidden`, and suppresses `click` emission. |
| AC-BTN-04 | `disabled` sets the `disabled` attribute and suppresses `click`. |
| AC-BTN-05 | Slots `default`, `leading`, `trailing` render. |
| AC-BTN-06 | Enter and Space activate the button (native behaviour retained). |

## Input / Textarea (TsInput, TsTextarea)

| ID | Criterion |
| --- | --- |
| AC-INP-01 | `label` renders a `<label for>` bound to the control's generated `id`. |
| AC-INP-02 | `v-model` (`modelValue` / `update:modelValue`) round-trips typed text. |
| AC-INP-03 | `hint` renders and is referenced from the control through `aria-describedby`. |
| AC-INP-04 | `error` sets `aria-invalid="true"`, renders the message with `role="alert"` and references it in `aria-describedby` (together with the hint when both exist). |
| AC-INP-05 | `disabled`, `readonly`, `required`, `name`, `placeholder` and `type` (TsInput) are forwarded to the native control; `required` is also shown visually. |
| AC-INP-06 | `leading` / `trailing` slots render in TsInput. |
| AC-INP-07 | TsTextarea accepts `rows` and otherwise satisfies AC-INP-01…05. |

## Select (TsSelect)

| ID | Criterion |
| --- | --- |
| AC-SEL-01 | Renders a native `<select>` with one `<option>` per entry of `options`, honouring `disabled` per option. |
| AC-SEL-02 | `v-model` reflects and updates the selected value, preserving number vs string value types. |
| AC-SEL-03 | `label`, `hint`, `error` behave as in AC-INP-01, 03, 04. |
| AC-SEL-04 | `placeholder` renders a disabled, hidden-from-list empty option shown while `modelValue` is `null`/`''`. |
| AC-SEL-05 | `disabled`, `required`, `name` are forwarded. |

## Checkbox (TsCheckbox)

| ID | Criterion |
| --- | --- |
| AC-CHK-01 | Renders a native `input[type=checkbox]` with an associated label (click on label toggles). |
| AC-CHK-02 | `v-model` boolean round-trips; Space toggles when focused. |
| AC-CHK-03 | `indeterminate` sets the DOM `indeterminate` property and `aria-checked="mixed"`. |
| AC-CHK-04 | `hint` and `error` behave as in AC-INP-03 and AC-INP-04. |
| AC-CHK-05 | `disabled` is forwarded and blocks toggling. |

## Switch (TsSwitch)

| ID | Criterion |
| --- | --- |
| AC-SWT-01 | Renders a focusable element with `role="switch"` and `aria-checked` reflecting `modelValue`. |
| AC-SWT-02 | Click, Space and Enter toggle and emit `update:modelValue`. |
| AC-SWT-03 | `label` is the accessible name (via `aria-labelledby` or a wrapping label); `hint` is in `aria-describedby`. |
| AC-SWT-04 | `disabled` blocks toggling and sets `disabled`. |

## Modal (TsModal)

| ID | Criterion |
| --- | --- |
| AC-MOD-01 | When `open`, renders (teleported to `body`) an element with `role="dialog"`, `aria-modal="true"`, named by `title` via `aria-labelledby` and described by `description` via `aria-describedby` when provided. Nothing is rendered when closed. |
| AC-MOD-02 | On open, focus moves into the dialog (first focusable element, or the dialog itself if none). |
| AC-MOD-03 | Tab and Shift+Tab cycle within the dialog; focus never leaves it. |
| AC-MOD-04 | Escape emits `update:open(false)` and `close`; disabled by `closeOnEsc=false`. |
| AC-MOD-05 | A click on the overlay closes it; disabled by `closeOnOverlay=false`; a click inside the panel does not close it. |
| AC-MOD-06 | On close, focus returns to the element that was focused before opening. |
| AC-MOD-07 | While open, body scroll is locked, and restored on close and on unmount. |
| AC-MOD-08 | `default` and `footer` slots render; a close button with an accessible name is present. |
| AC-MOD-09 | Rendering on the server does not touch `document`/`window`. |

## Tabs (TsTabs)

| ID | Criterion |
| --- | --- |
| AC-TAB-01 | Renders `role="tablist"` containing `role="tab"` buttons and one `role="tabpanel"` per tab; each tab has `aria-controls` → panel and each panel `aria-labelledby` → tab. |
| AC-TAB-02 | Exactly the selected tab has `aria-selected="true"` and `tabindex="0"`; others `-1`. Only the selected panel is visible. |
| AC-TAB-03 | ArrowRight/ArrowLeft move focus and selection (wrapping); Home/End go to first/last; disabled tabs are skipped. |
| AC-TAB-04 | `v-model` (`modelValue`) updates on click and on keyboard selection; initial value defaults to the first enabled tab. |
| AC-TAB-05 | Panel content is provided through slots named `panel-<value>`. |

## Tooltip (TsTooltip)

| ID | Criterion |
| --- | --- |
| AC-TIP-01 | The tooltip element has `role="tooltip"`, and the trigger references it with `aria-describedby` only while visible or always (consistent), with unique ids. |
| AC-TIP-02 | Shows on pointer hover and on keyboard focus of the trigger; hides on leave and blur. |
| AC-TIP-03 | Escape hides it without moving focus. |
| AC-TIP-04 | `placement` (`top`, `bottom`, `left`, `right`) is reflected as a `data-placement` attribute. |
| AC-TIP-05 | Hovering the tooltip itself keeps it visible (WCAG 1.4.13 hoverable). |

## Dropdown menu (TsDropdownMenu)

| ID | Criterion |
| --- | --- |
| AC-MNU-01 | The trigger is a button with `aria-haspopup="menu"`, `aria-expanded` reflecting state and `aria-controls` when open. |
| AC-MNU-02 | The open list has `role="menu"` with `role="menuitem"` children; disabled items have `aria-disabled="true"` and are skipped by navigation. |
| AC-MNU-03 | Enter, Space and ArrowDown on the trigger open the menu and focus the first item; ArrowUp opens and focuses the last. |
| AC-MNU-04 | ArrowDown/ArrowUp move between items (wrapping); Home/End jump to first/last. |
| AC-MNU-05 | Enter or Space or click on an item emits `select` with the item id and closes the menu, returning focus to the trigger. |
| AC-MNU-06 | Escape closes and returns focus to the trigger; Tab closes; clicking outside closes. |

## Toast (useToast, TsToaster)

| ID | Criterion |
| --- | --- |
| AC-TST-01 | `TsToaster` renders a persistent live region (`role="region"` labelled "Notifications" containing an `aria-live="polite"` area) even when empty. |
| AC-TST-02 | `toast({title, description, variant})` adds an item; `danger` variant uses `role="alert"`, others `role="status"`. |
| AC-TST-03 | A toast auto-dismisses after `duration` ms (default 5000); `duration: 0` keeps it until dismissed. Timer pauses while hovered or focused within. |
| AC-TST-04 | Each toast has a dismiss button with an accessible name; clicking it removes the toast and `dismiss(id)` does too. |
| AC-TST-05 | Showing a toast does not move keyboard focus. |

## Table (TsTable)

| ID | Criterion |
| --- | --- |
| AC-TBL-01 | Renders a `<table>` with a `<caption>` from `caption`, `<th scope="col">` headers and one row per entry of `rows`. |
| AC-TBL-02 | Sortable column headers contain a button; the sorted header has `aria-sort="ascending"` or `"descending"`, others `"none"` (sortable only). |
| AC-TBL-03 | Activating a sort button cycles ascending → descending → none, emits `update:sort`, and sorts rows client-side (numbers numerically, strings with locale compare) unless `manualSort` is set. |
| AC-TBL-04 | `cell-<key>` slots override cell content and receive `{ row, value }`. |
| AC-TBL-05 | `loading` sets `aria-busy="true"` on the table and shows skeleton rows; empty `rows` shows `emptyText` in a full-width cell. |

## Pagination (TsPagination)

| ID | Criterion |
| --- | --- |
| AC-PAG-01 | Renders `<nav aria-label="Pagination">` containing a list of buttons. |
| AC-PAG-02 | The current page button has `aria-current="page"`; each page button has an accessible name "Page N". |
| AC-PAG-03 | Previous/Next buttons are disabled at the boundaries and emit `update:page` otherwise. |
| AC-PAG-04 | With many pages, ellipses collapse the range around `page` using `siblingCount` (default 1), always showing first and last. Ellipses are not focusable and are hidden from assistive technology. |
| AC-PAG-05 | Clicking a page button emits `update:page` with that number. |

## Badge (TsBadge)

| ID | Criterion |
| --- | --- |
| AC-BDG-01 | Renders its slot; `variant` (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) maps to distinct classes. |
| AC-BDG-02 | Colour is never the only carrier of meaning: the badge always renders text content (documented; tested by requiring slot content in stories). |

## Card (TsCard)

| ID | Criterion |
| --- | --- |
| AC-CRD-01 | Renders the element named by `as` (default `div`; `article`/`section` allowed). |
| AC-CRD-02 | `header`, default and `footer` slots render; header/footer wrappers are omitted when their slot is empty. |
| AC-CRD-03 | `variant` (`elevated`, `outlined`) maps to distinct classes. |
