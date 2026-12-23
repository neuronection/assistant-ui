# @neuronection/assistant-ui

## 0.102.1

### Patch Changes

- [#221](https://github.com/neuronection/assistant-ui/pull/221) [`e1aedb8`](https://github.com/neuronection/assistant-ui/commit/e1aedb8e331999a83f7afddbb7eb5a032126a14a) Thanks [@constLiakos](https://github.com/constLiakos)! - Fix the declaration build shard loop so every entry point (including `./user-menu`) emits its `.d.ts` in the published package.

## 0.102.0

### Minor Changes

- [#219](https://github.com/neuronection/assistant-ui/pull/219) [`a86874a`](https://github.com/neuronection/assistant-ui/commit/a86874aa03dc48c8390448f603ea2a4ebf5e174a) Thanks [@constLiakos](https://github.com/constLiakos)! - Enterprise kit (HITL-UX-04 A public API promotion approved; HITL-UX-11 A CI publish approved 2026-12-23):
  add DataTable, ScrollRegion, Pagination, Select, Checkbox, RadioGroup, Tabs;
  extend CommandPalette/CommandList with async loading/error/empty/header/footer
  states; align Modal/PanelModal sizes on one additive width scale (sm..4xl) and wrap long modal titles/descriptions; add ChatDrawer description;
  FilterBar intent seam and range facet; FilterRail additive onClose for rail-layout footer; canonical dark token sheet + AA contrast
  tokens and active-tint tokens; focusable labelled scroll regions on Table,
  AdminResourceTable, AdminUserTable and ModelPriceTable. Toast, settings-kit
  and PageHeader remain promotion candidates held by HITL-UX-04 A.

## 0.101.0

### Minor Changes

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - Combobox: optional `preview` option nodes, `layout="grid"` / `gridColumns` visual picker popup, `hideSearch` for compact fixed lists, selected-trigger previews, and `ComboboxMulti` `hideLabel` parity. Button: default to `type="button"` (unless `asChild`) so controls inside forms never submit accidentally.

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - IntegrationCard: optional `headerActions` slot renders host controls at the top-right of the identity row (`data-as="integration-card-header-actions"`), and the footer action row (`data-as="integration-card-actions"`) is omitted when no actions are configured.

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - IntegrationCard: optional `onOpen(extension)` makes the whole card clickable via a stretched overlay button (`data-as="integration-card-open"`, configurable `labels.openLabel`), keeping header actions and footer actions independently clickable above the overlay.

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - PopoverButton: optional `collisionPadding` prop (default `8`) forwarded to the Radix popover content so panels opened near window edges keep a configurable viewport inset.

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - Scrollable dropdown/list surfaces (Combobox single and multi, CommandList and MultiSelectPicker type-ahead) now show subtle `--as-surface-raised` gradient fades at the top and bottom edges only when the list can scroll in that direction; the fades are decorative (`aria-hidden`, `pointer-events-none`) with `scroll-fade-top`/`scroll-fade-bottom` styling hooks.

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - Family scrollbars: one slim, arrow-less pill across every app and window importing `styles.css` (8 px hit lane, 4 px painted thumb, transparent track, hover/active tokens), with a Firefox `scrollbar-width: thin` + `scrollbar-color` fallback and `--as-scrollbar-size/thumb-hover/thumb-active` theming tokens.

### Patch Changes

- [#216](https://github.com/neuronection/assistant-ui/pull/216) [`05a8434`](https://github.com/neuronection/assistant-ui/commit/05a8434f3b576b3b0edb810066bff4cc0b7129f3) Thanks [@constLiakos](https://github.com/constLiakos)! - Combobox visual grids widen to the trigger width (capped at 36rem) with a taller scroll area (`max-h-[min(60vh,30rem)]`) so multi-row preview tiles have room without scrolling; options accept `triggerPreview` to supply a compact selected-trigger glyph when the tile preview is sized larger.

## 0.100.0

### Minor Changes

- [#213](https://github.com/neuronection/assistant-ui/pull/213) [`c1cc0c2`](https://github.com/neuronection/assistant-ui/commit/c1cc0c25b4eb53f27dd0f13e9295efaecd9db65b) Thanks [@constLiakos](https://github.com/constLiakos)! - ModelRegistry: embeddings models expose text/vision input modalities (text auto-selected) without acquiring generation tuning; TaskAssignmentPicker keeps standalone kinds slot-exclusive.

## 0.99.5

### Patch Changes

- [#210](https://github.com/neuronection/assistant-ui/pull/210) [`ba2d173`](https://github.com/neuronection/assistant-ui/commit/ba2d17306e47695b8424a585629fdfc8f042b1a0) Thanks [@constLiakos](https://github.com/constLiakos)! - Update the embedded logo components to the approved Neuronection brand kit artwork: product marks (`CareerMark`, `StudyMark`, `HealthMark`, `DesktopMark`) use the approved small-size vectors, `NeuronectionMark` uses the approved light/dark marks, and `NeuronectionWordmark` uses the approved wordmark paths and ink. Component APIs and data/accessibility hooks are unchanged.

- [#212](https://github.com/neuronection/assistant-ui/pull/212) [`60d91c9`](https://github.com/neuronection/assistant-ui/commit/60d91c91dd28f68e8b94ac2c7717b7fa46f1b4ab) Thanks [@constLiakos](https://github.com/constLiakos)! - Replace the embedded logo vector path artwork with the approved brand-kit matte 3D PNG renders embedded as base64 data URIs. Product marks use one approved 128×128 matte render for both themes, `NeuronectionMark` uses the approved light/dark 128×118 renders, and `NeuronectionWordmark` uses the approved 616×73 light/dark renders; `mono` keeps `currentColor` through an alpha mask of the approved PNG. Component APIs, data hooks, accessibility behavior and sizing contracts are unchanged.

## 0.99.4

### Patch Changes

- [#208](https://github.com/neuronection/assistant-ui/pull/208) [`b57a16a`](https://github.com/neuronection/assistant-ui/commit/b57a16a3c9a73c6a47a2836864e993901a7467cc) Thanks [@constLiakos](https://github.com/constLiakos)! - Persona media URL validation: accept desktop's safe local
  `persona-media://asset/<sha256>(/thumb)?` protocol alongside validated data and
  same-origin media URLs in `isSafePersonaMediaUrl`/`safePersonaMediaUrl`,
  `safePersonaImageUrl`, `personaMediaSrc` and avatar/tag rendering, preserving
  the normalized scheme URL for `<img src>`. Remote http(s), credentials, ports,
  query/fragment, path traversal, invalid hashes, other hosts and other schemes
  remain rejected. Existing 0.99.3 upload/picker/asset functionality is unchanged.

## 0.99.3

### Patch Changes

- [#206](https://github.com/neuronection/assistant-ui/pull/206) [`3d11cfd`](https://github.com/neuronection/assistant-ui/commit/3d11cfd70ea03955bcbc89b838eaac2c7282cf9e) Thanks [@constLiakos](https://github.com/constLiakos)! - Persona media upload and asset rendering for plan 253:

  - `PersonaAvatarPicker` / `PersonaTagEditor`: optional async `onUpload`
    handler (receives the `File` plus kind/size/crop/`onProgress` context,
    returns a data URL or `{ asset_id, url, thumb_url?, data_url? }`), busy
    `aria-busy` + live progress state, typed inline errors including upload
    failure, local-encode fallback on upload failure/unavailable, drag/drop and
    paste input, keyboard-accessible square crop/zoom preview dialog, optional
    mobile `capture`, 44 px touch targets, and asset-reference values/props
    (`PersonaMediaValue`, `assetId`, `thumbUrl`, `onChangeAsset`).
  - Same-origin persona media URL validation and contract mapping helpers
    (`isSafePersonaMediaUrl`/`safePersonaMediaUrl`, `personaMediaPath`,
    `personaMediaSrc`, `personaAvatarFromContract`/`personaAvatarToContract`,
    `personaTagImageFromContract`/`personaTagImageToContract`); remote origins,
    `javascript:`, SVG and malformed paths stay rejected.
  - `PersonaSwitcher` avatars and `PersonaCardGrid`/`PersonaTagChip` media render
    validated relative/same-origin asset URLs (plus `avatarAssetId`/
    `avatarThumbUrl` and tag `assetId`/`url`/`thumbUrl`) lazily with
    deterministic icon/initial fallback on error and no external fetch.
  - New Ladle stories (`persona-fields--asset-values`,
    `persona-fields--upload-flow`), docs, README, accessibility notes and
    CHANGELOG updates; visual baselines for the two new stories need refreshing.

## Unreleased

### Patch Changes

- Persona media URLs: accept desktop's safe local
  `persona-media://asset/<sha256>(/thumb)?` protocol alongside validated data
  and same-origin media URLs in `isSafePersonaMediaUrl`/`safePersonaMediaUrl`,
  `safePersonaImageUrl`, `personaMediaSrc` and avatar/tag rendering, preserving
  the normalized scheme URL for `<img src>`. Remote http(s), credentials,
  ports, query/fragment, path traversal, invalid hashes, other hosts and other
  schemes remain rejected. Existing 0.99.3 upload/picker/asset behavior is
  unchanged. Slated for the 0.99.4 patch release.

## 0.99.2

### Patch Changes

- [#204](https://github.com/neuronection/assistant-ui/pull/204) [`f63c200`](https://github.com/neuronection/assistant-ui/commit/f63c200074b159317f2b0775c1be6ee01b167734) Thanks [@constLiakos](https://github.com/constLiakos)! - PersonaSwitcher: focus the collapsed search toggle (or open search input) synchronously when the picker popover opens, so nested modal/drawer focus scopes do not return focus to the trigger.

## 0.99.1

### Patch Changes

- [#201](https://github.com/neuronection/assistant-ui/pull/201) [`eb56e9e`](https://github.com/neuronection/assistant-ui/commit/eb56e9e5bcaa2540d2fb58d2dab0cd92bd2d7195) Thanks [@constLiakos](https://github.com/constLiakos)! - `PersonaSwitcher` and `PersonaPickerScreen`: hide the search field behind a header search toggle by default (`searchCollapsible`, `searchInitiallyOpen`), clear the query when the search collapses, and raise the picker max height to `min(78vh, 560px)` so more personas fit.

  - Picker footer removed; Manage moved to a header icon button beside search; New persona action no longer rendered (`onCreate` retained as a compatibility no-op).
  - Picker rows no longer render per-row Duplicate/copy action buttons (duplicate stays in the Manage personas card list/editor); `onDuplicate` retained as a compatibility no-op.
  - Picker description copy is now hidden behind an info button in the header instead of always occupying a line.

## 0.99.0

### Minor Changes

- [#198](https://github.com/neuronection/assistant-ui/pull/198) [`194b961`](https://github.com/neuronection/assistant-ui/commit/194b961b971d85147042f414c5ef7e77c4832545) Thanks [@constLiakos](https://github.com/constLiakos)! - Consolidated persona/editor additions and fixes:

  - `persona-list`: add `PersonaCardGrid` / `PersonaCard` settings card grid
    (responsive card grid via `--as-persona-card-min`, avatar/tags/badges/meta,
    deep-link `hrefFor` with safe relative/same-origin URLs, read-only
    view/open, lifecycle actions with per-action busy state, shared action-rule
    helper, search/tag filters, toolbar/footer slots, badge cap, loading /
    no-results / empty / error precedence).
  - `persona-switcher`: `PersonaTrigger` now shows the pending persona identity
    and uses the non-duplicating pending accessible name
    `Persona: {name}. Change persona — Pending, applies from your next message`
    (the badge/tooltip `title` keeps the pending note). The popover is modal
    (`modal`, `aria-modal="true"`, focus trap/restore, background inert), rows
    expose hidden state descriptions, tag filters are compact/collapsible with
    always-available clear + count, unavailable uses warning tone with optional
    `unavailableReason`, and the chevron rotates from expanded state. These are
    deliberate behavior/accessible-name changes for existing consumers.
  - `menu`: add additive `MenuRadioGroup` / `MenuRadioItem` radio primitives.
  - new `persona-locales`: `PersonaLocalesEditor` (locale menu trigger with
    endonym + ltr code + badge precedence, source-language Combobox, per-locale
    name/description/language-notes fields at 40/120/500, add/remove locale,
    AI-generate slot with per-locale generating/error state).
  - `persona-fields`: export shared contract constants and `PERSONA_ACCENTS`,
    add `PersonaAccentPicker`, generic `PersonaIconPicker`,
    `PersonaResponseLanguageField` (Combobox + `localeOptions`, Auto,
    unsupported tag → Auto), avatar `name` fallback, safe URL helpers, and
    client media guards in `encodeImageFile` (raw size, header dimensions/
    pixels, animation rejection before decode; validated data URLs only).
  - new `persona-version-history`: `PersonaVersionHistory` and
    `PersonaPublishDialog` (controlled versions/compare/restore/diff slot and
    publish note/required/dirty/submitting/error dialog).
  - new `persona-switch-strip`: `PersonaSwitchStrip` covering pending/queued/
    undo/stop-and-switch/blocked/archived/error states with bidi names,
    status/alert roles and dismiss.
  - `settings-shell`: additive optional controlled
    `back?: { label, onBack, icon? }` control rendered in the rail/header.
  - `chat-drawer`: resize separator now exposes `aria-valuenow`,
    `aria-valuemin` and `aria-valuemax`.
  - `tokens`: popover stacking token (`--as-z-popover`) now sits above modal
    (`--as-z-modal`).
  - docs: document `Combobox` as the family select primitive (no separate
    `SelectField`).

## 0.98.0

### Minor Changes

- [#196](https://github.com/neuronection/assistant-ui/pull/196) [`45429b4`](https://github.com/neuronection/assistant-ui/commit/45429b4ba82b7e1b079a28c7c27141c453737c03) Thanks [@constLiakos](https://github.com/constLiakos)! - Add persona avatars, tags and tag-filtered picker support to `persona-switcher`, and add the shared `persona-fields` module (`PersonaAvatarPicker`, `PersonaTagEditor`, `PersonaTagChip`, image resize helpers and validation labels).

## 0.97.0

### Minor Changes

- [#194](https://github.com/neuronection/assistant-ui/pull/194) [`0da5829`](https://github.com/neuronection/assistant-ui/commit/0da5829b66251e43efd3591efdb48ef675b1a51f) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the persona UI kit: `persona-switcher` (`PersonaSwitcher`,
  `PersonaTrigger`, `PersonaAvatar`, `PersonaScopeBadge`, `PersonaPickerScreen` —
  grouped searchable picker with scope/default/pending/archived markers,
  row-level defaults and duplicate, locked rows, popover/inline variants and
  loading/empty/error states), `template-prompt-field` (`TemplatePromptField` —
  plain-text prompt editor with `{{variable}}` chips inserted at the caret,
  contract-aligned validation (unknown tokens, unclosed/unsupported syntax,
  100-substitution cap, UTF-8 byte soft/hard budgets, invalid encoding) and a
  preview slot) and `tool-access-matrix` (`ToolAccessMatrix` — grouped tool
  switches with risk and approval badges, named unavailable reasons, fixed
  always-on rows, an indeterminate group select-all and an
  “Unavailable — remove” row for selected keys no longer in the catalog).
  Presentational and controlled only — apps keep persona APIs, resolution, authz,
  routing and i18n.

- [#194](https://github.com/neuronection/assistant-ui/pull/194) [`0da5829`](https://github.com/neuronection/assistant-ui/commit/0da5829b66251e43efd3591efdb48ef675b1a51f) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the shared admin-surface kit: `SettingsPageHeader` with a user-facing
  scope-label slot, `AdminResourceTable` (controlled search/sort/filter/page,
  status/scope/default badges, row actions, bulk selection with a cap,
  empty/loading/error states) and `AdminResourceEditor` (`instant` / `save-bar` /
  `card` modes). `SettingsShell` gains `navAriaLabel`, and `ConfirmationModal`
  gains a typed-echo variant for irreversible actions. Presentational only —
  apps keep fetching, authz, stores, routing and i18n.

## 0.96.1

### Patch Changes

- [`6b8d286`](https://github.com/neuronection/assistant-ui/commit/6b8d2869928d02d134bbb8602544303bb1576504) Thanks [@constLiakos](https://github.com/constLiakos)! - PanelModal: use an auto flex basis for the body. Inside the content-sized dialog, WebKit (pywebview on Linux) collapsed the zero-basis body to 0px, so popups rendered only their header and footer.

## 0.96.0

### Minor Changes

- [#190](https://github.com/neuronection/assistant-ui/pull/190) [`e0d30c9`](https://github.com/neuronection/assistant-ui/commit/e0d30c96a9d5b433297036f3f5b1a13d4285288a) Thanks [@constLiakos](https://github.com/constLiakos)! - Adds `AuthShell`, a compact presentational shell for login, register and setup
  surfaces: brand header, controlled interface-language picker, a link back to
  the main site, centered content and a footer with links/version. No full app
  navigation before authentication.

## 0.95.0

### Minor Changes

- [#188](https://github.com/neuronection/assistant-ui/pull/188) [`f61d83e`](https://github.com/neuronection/assistant-ui/commit/f61d83e66da992f00e76dc822dde2eba69de665f) Thanks [@constLiakos](https://github.com/constLiakos)! - UserMenu language rows accept optional `flag`, `badge`, `description` and
  `ariaLabel`. The family language menu can now render the family label
  contract — decorative flag/badge, native primary line, faint English
  secondary line and a complete accessible name — instead of a bare
  `{ id, label }` row.

## 0.94.2

### Patch Changes

- [#178](https://github.com/neuronection/assistant-ui/pull/178) [`692e72d`](https://github.com/neuronection/assistant-ui/commit/692e72d589493c80eade8a4a4dd4b456bf765a38) Thanks [@constLiakos](https://github.com/constLiakos)! - No API change. Releases now publish with npm trusted publishing (OIDC): the
  job uses a short-lived identity instead of the stored `NPM_TOKEN`, and the
  publish is routed through `npm publish --provenance` because pnpm 11 does not
  implement npm's OIDC exchange. The Release workflow triggers on a push to
  `main` and gates on every required check for that commit, since npm rejects
  `workflow_run` as a publishing trigger.

## 0.94.1

### Patch Changes

- [#176](https://github.com/neuronection/assistant-ui/pull/176) [`3b5eaae`](https://github.com/neuronection/assistant-ui/commit/3b5eaae62f616bb0e1fe7952d280d9d4fe45b9fc) Thanks [@constLiakos](https://github.com/constLiakos)! - Use the 🇨🇳 region flag for `zh-Hans` (plan 78, amended UX-1). The family ships only Simplified Chinese today, and a flag renders unchanged in every consumer, including the shared `Combobox`, where a script glyph cannot be chipped. The `badge` field and its precedence stay in the catalog and helper, unused, reserved for `zh-Hant` (`简`/`繁`).

## 0.94.0

### Minor Changes

- [#173](https://github.com/neuronection/assistant-ui/pull/173) [`3677ca6`](https://github.com/neuronection/assistant-ui/commit/3677ca6d9d07703fe67b2dcd0ec11f57ebfcb878) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the family locale label contract to the `languages` subpath and package root (plan 78 UX-1/UX-2): the vendored catalog now carries `variants` (`zh-Hans` badge 简, `pt-BR` flag 🇧🇷), `findLocaleOption` resolves exact tags before the base language, `localeLabel` returns the primary `label` (`badge/flag + native`), the English `description` second line and an `ariaLabel`, and `localeOptions` supplies ready-made `Combobox` options. `ComboboxOption` gains an additive `ariaLabel` that names the option row and the selected single-select trigger, so the decorative flag/badge is not announced. `findLocaleOption`, `localeLabel`, `localeOptions` and the catalog types are exported from both `@neuronection/assistant-ui/languages` and the package root. A generated `languages.generated.ts` is kept in sync by `pnpm verify`.

## 0.93.0

### Minor Changes

- [#171](https://github.com/neuronection/assistant-ui/pull/171) [`e7bda0b`](https://github.com/neuronection/assistant-ui/commit/e7bda0b122cb3c27f5527e48c615b6d140c9ac55) Thanks [@constLiakos](https://github.com/constLiakos)! - Filters: an include-only facet stops excluding, the compact footer can close
  its sheet, the active count is announced, and a facet can withhold its counts
  while they are not trustworthy. Additive except for one bug fix.

  - **Fix — `allowExclude={false}`.** A plain click or Space on an inline or
    popover option used to cycle include → **exclude** on an include-only facet;
    only the row menu and Shift+Enter respected the flag. The cycle is now
    include → clear, so an include-only facet cannot produce an exclusion. The
    menu is not rendered and Shift+Enter is inert, as before, and a stale
    exclusion the host still holds stays removable from its pill.
  - **`FilterRail` `footer` accepts a function.** `footer?: ReactNode |
((close: () => void) => ReactNode)`. In `compact` the callback closes the
    sheet (the same path as the default _Done_ button, including the focus
    return to the trigger); in `rail` it is a no-op. A node footer behaves as
    before and the default footer still renders when `footer` is omitted — a
    host can now render a _Show N results_ button without owning the sheet's
    internal open state.
  - **The active count is a polite live region.** The rail's `activeCount` badge
    and the compact trigger's label carry `aria-live="polite"`, so a filter
    change is announced instead of silently changing the number.
  - **`FilterFacet.countsState?: 'ready' | 'loading' | 'error'`** (default
    `ready`). Anything but `ready` withholds every option count — no badge, no
    `0`, and no count in the option's accessible name, since a stale number is
    worse than none; `loading` also marks the chip `aria-busy`. `ready` renders
    exactly what `0.92.0` rendered, including `0` and `≥N`.

  Docs (`docs/components/filters.md`, `docs/accessibility.md`) and two Ladle
  stories (`FiltersFunctionFooter`, `FiltersCountsLoading`) ship with it.

## 0.92.0

### Minor Changes

- [#168](https://github.com/neuronection/assistant-ui/pull/168) [`c52ff82`](https://github.com/neuronection/assistant-ui/commit/c52ff82b09bb50fdea7ed2f04966f92475b74b7c) Thanks [@constLiakos](https://github.com/constLiakos)! - Extend the filters module with exclude, the null bucket and honest counts.

  Three shapes change: `FilterValue.multi` becomes `{ include: (string | null)[], exclude: (string | null)[] }` (was `{ values: string[] }`), `FilterValue.single.value` widens from `string` to `string | null`, and `FilterOption.value` widens from `string` to `string | null` so the “not recorded” bucket is a real `null` instead of an invented sentinel string.

  `FacetChip` option rows are tri-state — include, exclude, clear — reachable by keyboard (Enter include, Shift+Enter exclude, Delete clear, Shift+F10 opens the row menu) and by touch (per-row menu). Both applied states use `role="checkbox"` with `aria-checked="true"`, the excluded state suffixes the accessible name with `(excluded)`, and counts stay in the name (`≥N` via `FilterOption.countAtLeast`, `0` visible and still selectable, `none match now` on a zero count). `FilterFacet.allowExclude` turns the tri-state off. Active pills are derived from include, exclude and the options, so a selected value that is absent from an empty option list still renders a removable pill with no fabricated count, and removal moves focus to the next pill, or to the facet trigger (popover) / first option (inline) after the last. `FacetChipLabels` gains `excluded`, `noneMatch`, `notRecorded`, `remove` (renamed from `removeNamed`), `include`, `exclude`, `clear` and `optionMenu`; `onToggleOption` now reports the tri-state action instead of a boolean.

  No app imports the filters module yet.

- [#168](https://github.com/neuronection/assistant-ui/pull/168) [`c52ff82`](https://github.com/neuronection/assistant-ui/commit/c52ff82b09bb50fdea7ed2f04966f92475b74b7c) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the vertical filter shell: `FilterSection` and `FilterRail`.

  `FilterSection` is a collapsible rail section — controlled (`open` + `onOpenChange`) or uncontrolled (`defaultOpen`) — with a real `<button>` header whose `aria-expanded` follows the actual state and whose `aria-controls` points at the content element, an active dot plus an sr-only _filtered_ label (`labels.active`) that never forces the section open, a count that renders `0` (and `≥N` via `countAtLeast`, ignored at zero so it can never read `≥0`), no badge when the count is unknown, a 44px header, an RTL-aware chevron and a `motion-reduce:transition-none` guard.

  `FilterRail` is the shell and takes a required `layout`: `rail` renders a vertical `<aside>` with a title, the active count (formatted via `formatCount` and isolated in a `bdi`) and Clear all; `compact` renders a toolbar (host page-level `search` slot plus a `Filters (n)` button with `aria-haspopup="dialog"` / `aria-expanded`) that opens the same children in assistant-ui's `PanelModal`, closes on Escape and returns focus to the trigger. An unknown `activeCount` omits the badge rather than rendering `0`. A host `footer` replaces the default _Done_ footer. The rail adds no sticky or scroll CSS — the app owns it.

  The rail sections host the existing `FacetChip variant="inline"` row, so counts, the exclude menu, the null chip and the focus rules are the A1 implementation, not a second one. The inline row now mirrors the popover's roles (`group`/`checkbox`, `radiogroup`/`radio`) and gives its option chips and per-row menu triggers a 44px minimum at phone widths.

  Count badges in both `FilterSection` and `FacetChip` now isolate their numerals with `<bdi dir="ltr">`, so `≥N` no longer reorders to `N≤` in an RTL document.

## 0.91.1

### Patch Changes

- [#146](https://github.com/neuronection/assistant-ui/pull/146) [`a2c3fa0`](https://github.com/neuronection/assistant-ui/commit/a2c3fa0d2f095230679515bd8e09d53e8336a7aa) Thanks [@constLiakos](https://github.com/constLiakos)! - Release plumbing: publishing now waits for the CI run of the same commit instead
  of racing it, the Version Packages PR gets its own CI run (a branch pushed with
  `GITHUB_TOKEN` never starts one), the rebaseline job only runs on `main` and
  produces a screenshots-only PR, `build` no longer repeats the test suite and the
  smoke matrix packs the built artifact instead of rebuilding it, and every
  release is signed — `changeset publish` spawns `pnpm publish`, which honours
  provenance only as a CLI flag, so the release job now injects `--provenance`.
  A new `publish-smoke` workflow verifies the registry artifact (exports, `.d.ts`,
  attestation, npm == tag == release) and opens an issue when it fails.
  `smoke`, `stories`, the React 18 jobs and `visual` are now required checks,
  mirrored in `.github/required-checks.json` and guarded by
  `scripts/check-required-checks.mjs`.

## 0.91.0

### Minor Changes

- [#143](https://github.com/neuronection/assistant-ui/pull/143) [`ef59fbf`](https://github.com/neuronection/assistant-ui/commit/ef59fbf6c888a3ac37c80d0a1643732821fa6335) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the `filters` module: `FilterBar` + `FacetChip` render faceted filtering
  from a view model (`FilterFacet`/`FilterOption`/`FilterValue`) while the host
  keeps the state and resolves options. Toggle, single and multi facets, popover
  options with counts, a search box above a configurable threshold, removable
  active-value pills, folded “More” facets, clear-all and a host-formatted
  summary. `FacetChip` has a `popover` (default) and an `inline` pill-row variant
  for compact strips, `FilterPills` is the standalone removable row, and both
  take `testId`/`optionTestId`/`itemTestId` hooks. Every label is a prop with an
  English default; counts are formattable (`formatCount`).

## 0.90.0

### Minor Changes

- [#139](https://github.com/neuronection/assistant-ui/pull/139) [`898aa58`](https://github.com/neuronection/assistant-ui/commit/898aa58f31b8a74aed005b9af0efb4b889ee6ea0) Thanks [@constLiakos](https://github.com/constLiakos)! - Refresh the chat surfaces with the Airy look: floating composer card with a gradient send control, flat assistant prose with a soft user bubble, a glowing welcome hero with two-column suggestions, an accent-tinted page surface, action rows that stay inside narrow rails, and a quiet `unavailable` state on `DictationButton` so capability hints live in the mic's popover instead of a permanent composer notice. Adds `--as-radius-xl` and `--as-shadow-float`.

## 0.89.0

### Minor Changes

- [#137](https://github.com/neuronection/assistant-ui/pull/137) [`18a636e`](https://github.com/neuronection/assistant-ui/commit/18a636e3fd253665c8af00cf947774a12ea229d9) Thanks [@constLiakos](https://github.com/constLiakos)! - `chat-composer` / `dictation`: keep the input usable and let capability
  notices be dismissed.

  - **`ChatComposer`** textarea gains a `min-w-32` (8rem) floor. Toolbar slots
    are icon-scale by contract; a prose notice placed in `toolbarStart` /
    `toolbarEnd` can no longer collapse the input on narrow rails.
  - **`DictationUnavailable`** gains optional `onDismiss` and `dismissLabel`
    (default _Dismiss_). When `onDismiss` is provided it renders a labelled
    close control alongside the reason/action; the app owns the dismissal
    state. The row aligns top for multi-line prose.
  - Docs: the composer layout contract and the dictation placement rule
    (full-width above the input row, never a toolbar slot) are stated in the
    component pages; narrow-frame stories added.

- [#137](https://github.com/neuronection/assistant-ui/pull/137) [`18a636e`](https://github.com/neuronection/assistant-ui/commit/18a636e3fd253665c8af00cf947774a12ea229d9) Thanks [@constLiakos](https://github.com/constLiakos)! - `multi-select-picker`: bulk select, built once and shared.

  - **`PickerBulkSelect`** (new export) — the tri-state `role="checkbox"` bulk
    control (`aria-checked="mixed"` when only part of the scope is picked,
    `count={0}` renders nothing, `label`/`clearLabel`/`pickedCount`/
    `onToggle` in, one event out). Hosts whose own body already _is_ the
    browser (a card gallery, a graph, a table) place it directly instead of
    re-implementing select-all.
  - **`PickerBrowseModal` `selectAll`** (opt-in, forwardable through
    `MultiSelectPicker`'s `browseModalProps`) renders that control above the
    list: one click selects every option matching the active
    search/category/host filter, and the second click removes exactly those,
    leaving the rest of the selection untouched.
  - New labels `selectAllLabel` (rendered as `Select all (N)`) and
    `clearSelectionLabel`; `PickerBrowseBodyCtx` gains `selectAll` (node),
    `matching` (the filtered, unpaginated set) and `toggleAll`.

  Off by default, so existing pickers are unchanged.

### Patch Changes

- [#137](https://github.com/neuronection/assistant-ui/pull/137) [`18a636e`](https://github.com/neuronection/assistant-ui/commit/18a636e3fd253665c8af00cf947774a12ea229d9) Thanks [@constLiakos](https://github.com/constLiakos)! - `sidebar-nav`: the collapsed rail's flyout entries highlight on hover again.

  - Flyout children styled their background on `focus` only (no `hover`), so a
    pointer could never move the highlight: Radix's mount autofocus planted it
    on the first child and it stayed there while the mouse travelled. They now
    paint on `hover` and `focus-visible`, matching the inline sub-item style.
  - A **hover**-opened flyout no longer takes focus at all (nor returns it to
    the trigger on close): hovering the rail must not move the caret. Click and
    keyboard opens keep the menu-standard focus handling — first child on open,
    trigger on close.

## 0.88.0

### Minor Changes

- [#130](https://github.com/neuronection/assistant-ui/pull/130) [`9ef0a26`](https://github.com/neuronection/assistant-ui/commit/9ef0a26938970d5b873e9e34443600a1cdb71d20) Thanks [@constLiakos](https://github.com/constLiakos)! - Add revoked/revocable row flags to AccountSessionList

## 0.87.0

### Minor Changes

- [#128](https://github.com/neuronection/assistant-ui/pull/128) [`1887075`](https://github.com/neuronection/assistant-ui/commit/18870753494cfba7075652432d8c590d3b217dc5) Thanks [@constLiakos](https://github.com/constLiakos)! - Add two additive provider-setup affordances: `ProviderSetupForm.hideName` omits the connection-name input while keeping the controlled value intact, and `ProviderSetupManualTile.icon` lets a companion grid tile (for example local-engine detection) render a distinct Lucide icon without forking the component. Existing callers render unchanged.

## 0.86.0

### Minor Changes

- [#125](https://github.com/neuronection/assistant-ui/pull/125) [`df14348`](https://github.com/neuronection/assistant-ui/commit/df143485ea9e54e03707fe421b16c660d6d6d248) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `AccountSessionList` — a presentational active-sessions list with a
  current-session badge, per-row device icon and badge slots, preformatted
  detail lines, a controlled busy row and a per-row revoke event whose
  accessible name includes the row label; and `SecretOnceBlock` — the
  shown-once secret body with a wrapping monospace value, host warning copy and
  a real copy button with transient copied feedback. Both are additive: no
  existing export changes, no fetching, date parsing, i18n engine or secret
  storage.

## 0.85.0

### Minor Changes

- [`31fe752`](https://github.com/neuronection/assistant-ui/commit/31fe752d2e8bb94f5ab13c44d3f45803c85784f4) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `CommandList` — an inline, controlled command listbox with grouped items, per-group fuzzy or app-owned filtering, keyword search, disabled semantics, an IME-safe keyboard contract, active-item reset on filtering and result-count/empty live regions.

- [`31fe752`](https://github.com/neuronection/assistant-ui/commit/31fe752d2e8bb94f5ab13c44d3f45803c85784f4) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `CommandPalette` — a controlled modal command surface built on the library `Modal`, rendering `CommandList` with focus in the search field, focus restore on close and Escape/overlay dismissal.

- [`5c95d31`](https://github.com/neuronection/assistant-ui/commit/5c95d31edaedb087453c95d743d69d6494b8cafe) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `DictationUnavailable`, the presentational sibling state for
  speech-to-text capability gates: an app-resolved reason plus an optional
  settings action (a label without a handler renders nothing). `DictationButton`
  and its props are unchanged; apps choose between the mic and the unavailable
  surface.

- [`31fe752`](https://github.com/neuronection/assistant-ui/commit/31fe752d2e8bb94f5ab13c44d3f45803c85784f4) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `ShortcutList` — a presentational grouped shortcut list with section headings, `<kbd>` keycaps and disabled entries; the app keeps the shell, platform chords and actions.

## 0.84.0

### Minor Changes

- Add `ImportReviewCard`: a presentational review-first import surface with a
  file picker, mapped/dropped/warnings/conflicts report and one explicit apply.
  Apps own parsing and the API; the card owns no fetch, store or write.

## 0.83.0

### Minor Changes

- [`c959eae`](https://github.com/neuronection/assistant-ui/commit/c959eaef742e9103756cd4e1623eef5e44a70bd6) Thanks [@constLiakos](https://github.com/constLiakos)! - Add presentational model-pricing surfaces: `ModelPriceMeta`, `ModelPriceTable`
  and the USD↔micros conversion helpers. `ModelPickerModel` also gained an
  optional `meta` slot for effective-price text in the option row.

## 0.82.0

### Minor Changes

- [`3ca5a6d`](https://github.com/neuronection/assistant-ui/commit/3ca5a6dd4744cf83d72017e7ad89e81a65ed2df0) Thanks [@constLiakos](https://github.com/constLiakos)! - `PanelModal` gains a `description` slot (rendered under the title and wired as
  the dialog description, so screen readers announce it) and an opt-in `bodyFill`
  that makes the body the fill region above the sticky footer, letting a child
  flex column — a form with its own scrolling field area — own scrolling. Both are
  additive; existing panels render unchanged apart from one wrapper element around
  the title.

## 0.81.0

### Minor Changes

- [`764119a`](https://github.com/neuronection/assistant-ui/commit/764119a2d6ffcf2ce7a1559b436e662738819570) Thanks [@constLiakos](https://github.com/constLiakos)! - `FamilyMenu`: the sidebar family switcher. A compact trigger (app-drawer
  glyph + label, default “Explore”) opens a portaled menu with the family
  products — the blue lowercase Neuronection wordmark, tinted marks, two-line
  descriptions, a current-app chip, close button, and a hub link with
  optional version. Presentational: projects,
  labels and links are props; Radix Popover owns focus, Escape and
  outside-click behavior.

## 0.80.0

### Minor Changes

- [`88622fe`](https://github.com/neuronection/assistant-ui/commit/88622fea22606ab6e1914a380c6dcc583287b4f9) Thanks [@constLiakos](https://github.com/constLiakos)! - SegmentedTabs: new opt-in `wrap` prop — long tab sets flow onto multiple rows
  instead of overflowing or needing a horizontal scroll wrapper, and the sliding
  thumb switches from single-row percentage math to measured geometry so it
  follows the selection across rows. Default single-row mode is unchanged.

## 0.79.0

### Minor Changes

- [`917d87e`](https://github.com/neuronection/assistant-ui/commit/917d87e20cde01850097686a6cf558ef3e09510b) Thanks [@constLiakos](https://github.com/constLiakos)! - **ContextMenu supports grouped items.** `ContextMenuProps.items` widens from
  `ContextMenuItem[]` to `ContextMenuEntry[]` — an entry is either an action or
  `{ key, separator: true }`, which renders a non-focusable divider between item
  groups (filter actions above navigation is the motivating shape).

  **Migration (all apps):** none — plain `ContextMenuItem[]` arrays type-check
  unchanged; existing menus render identically. To group, interleave
  `{ key: 'sep', separator: true }` entries. Item clicks no longer bubble
  through the React tree to host handlers (a coordinate-anchored menu may
  overlay clickable cards — the menu consumes its own clicks). New exports:
  `ContextMenuEntry`, `ContextMenuSeparator`. Docs: `context-menu.md` props
  table + grouped example; story `menu--context-menu-separator-story`.

### Patch Changes

- [`ebab19b`](https://github.com/neuronection/assistant-ui/commit/ebab19b764e28c8abd013d5fdeb1e6f050e4885f) Thanks [@constLiakos](https://github.com/constLiakos)! - SidebarNav: closing a rail flyout now cancels the pending hover-open timer, so
  leaving and immediately returning cannot reopen a flyout that was just
  dismissed.

## 0.78.0

### Minor Changes

- [`6927077`](https://github.com/neuronection/assistant-ui/commit/69270771076b1958df57badc8c0126bf96643217) Thanks [@constLiakos](https://github.com/constLiakos)! - IntegrationConfigForm: bounded numeric fields with `x-choices` gain a trailing "Custom…" entry (optional `customLabel` / schema `x-custom-label`) — picking it swaps the chips for a bounded number input, and a stored value outside the presets opens the custom input prefilled (plan 154 source knobs: pages per sync, budgets).

- [`b40e777`](https://github.com/neuronection/assistant-ui/commit/b40e77730e498062e4ca6529c498d8cf9a09db78) Thanks [@constLiakos](https://github.com/constLiakos)! - **ModalContent owns popup padding by default.** `ModalContent` gains a
  `padding` variant — `'padded'` (default) renders a `p-6` frame with
  `gap-4` between sections; `'none'` opts out for full-bleed dialogs
  (command palettes, media, self-chromed editors). `ModalHeader`,
  `ModalBody` and `ModalFooter` are now layout-only — their padding moved
  into the frame.

  **Migration (all apps):** delete hand-rolled `px-6 pb-6` body wrappers
  and `p-6`-family padding on composed dialogs — the frame provides them;
  double padding is the failure mode. Full-bleed dialogs move `p-0` /
  `gap-0` overrides to `padding="none"` (existing explicit classes keep
  winning via twMerge, but prefer the prop). `PanelModal` is unchanged
  (it already defaulted its body padding). Docs: `modal.md` → "spacing
  rhythm".

### Patch Changes

- [`494c6dc`](https://github.com/neuronection/assistant-ui/commit/494c6dc1f092eadf2ac61ae408fcbbf9a62c854e) Thanks [@constLiakos](https://github.com/constLiakos)! - ModelRegistry: a catalog pick no longer re-classifies an explicitly declared kind — choosing a standalone kind card (or standalone chip) then picking from the live catalog keeps the declared caps (Speech stays `tts` on `lfm3-audio`) and only fills the id/label; undeclared and text-kind drafts keep the catalog cap correction (llava → vision, whisper → stt)

## 0.77.0

### Minor Changes

- [`721a19c`](https://github.com/neuronection/assistant-ui/commit/721a19c759bc46d16890a39425f7977c943eb56e) Thanks [@constLiakos](https://github.com/constLiakos)! - SettingsShell: optional `section` group labels on nav items — a muted uppercase divider renders before the first entry carrying it in rail mode (hidden in the narrow chip-row mode, SidebarNav's `section` idiom)

- [`64fbc8e`](https://github.com/neuronection/assistant-ui/commit/64fbc8e81ff292f21c1e5ad102f403d7e552f460) Thanks [@constLiakos](https://github.com/constLiakos)! - SwitchRow: `hideLabel` knob-only variant — the label renders visually hidden so dense grids (routing matrices) keep named switches

## 0.76.0

### Minor Changes

- [`d57c159`](https://github.com/neuronection/assistant-ui/commit/d57c1594969388285d1a35bc14689564b77a5108) Thanks [@constLiakos](https://github.com/constLiakos)! - New `concept-graph` module — the generic node-graph visualizer promoted
  from health-assistant's catalog ontology graph (second consumer:
  career-assistant's taxonomy graph). `ConceptGraphView` renders
  nodes/edges on a React Flow canvas with two synchronous layouts —
  force (d3-force) and hierarchy (dagre, relation-aware via
  `hierarchyReversedRelations`) — plus search-to-dim with Enter-to-center,
  hover quick-preview, collapsible legend, MiniMap, PNG export, and
  consumer-rendered detail cards / context menus through render props.
  Domain vocabularies stay app-side: node/edge colors arrive as
  `kindColors`/`relationColors`, every chrome string is overridable
  through `labels`, toolbar icons through `icons`; chrome colors come from
  `--as-*` tokens and React Flow's stylesheet ships inside `dist/styles.css`.
  `DynamicIcon` (lucide-by-name or DOMPurify-sanitized custom SVG) and the
  hierarchy direction helper ride along.

- [`8865815`](https://github.com/neuronection/assistant-ui/commit/8865815e47859688123ba46badc3afd44c0d9cc0) Thanks [@constLiakos](https://github.com/constLiakos)! - `multi-select-picker` host slots (additive) — the browse/selection chrome
  hosts need now rides props instead of forks: `MultiSelectPicker` gains
  `renderChipExtra` (per-chip leading content, e.g. a relation select),
  `showChips` (host renders selections itself) and `browseModalProps`
  (forwards the modal's props/slots to the internal `PickerBrowseModal`);
  `PickerBrowseModal` gains controlled `category`/`onCategoryChange`,
  `filterOption` (host row predicate that leaves pagination alone),
  `renderRowContent` (rich row text with the live `{ search, category }` ctx;
  the named Add/Added toggle stays), `reloadKey` (re-runs the current search
  when a host-side server filter changes), `hasMore` (host-declared
  pagination state for the _Load more_ button) and `renderBody` (body composition via `PickerBrowseBodyCtx` — default
  filter/search/category/list nodes plus `isSelected`/`toggle` so alternate
  surfaces like a graph feed the same controlled selection).

- [`afc59a5`](https://github.com/neuronection/assistant-ui/commit/afc59a578d09df9462a7c094ff5875d18e03c13c) Thanks [@constLiakos](https://github.com/constLiakos)! - New `multi-select-picker` module — the "two discovery paths" picker
  promoted from career-assistant's `SkillPicker` and health-assistant's
  `CatalogItemPicker`, made generic and data-agnostic (no fetching inside):
  `MultiSelectPicker` (inline debounced type-ahead + in-input browse button,
  selection chips, single/multi modes, full combobox ARIA + keyboard nav)
  and `PickerBrowseModal` (standalone browse half on `PanelModal`: search,
  optional category filter, per-row Add/Added toggles, Load more
  pagination, live selected count). Data flows in through either a plain
  `options` list (client filtering) or `onSearch`/`onLoadMore` callbacks
  (server search); every string is overridable through `labels`.

- [`f7227c9`](https://github.com/neuronection/assistant-ui/commit/f7227c96c89a0b346f5c793e424567dee2752a40) Thanks [@constLiakos](https://github.com/constLiakos)! - AddIntegrationSourceDialog: additive `kind` mode ('chooser' shows two
  source-kind cards first — the Add-provider tile pattern — 'git'/'local'
  pin one kind's fields; choosing local prefills branch/main) and `initial`
  for edit-flow prefill. IntegrationSourcesList: additive `onEditSource`
  affordance (+ `editSourceLabel`/`editSourceAriaLabel`). Back-compat:
  props omitted = the previous behavior everywhere.

  Also: one uniform popup rhythm across the dialog family — content
  regions `px-6 pb-6` with `space-y-4` blocks / `space-y-3` fields,
  meta grids `gap-x-6 gap-y-3`, inset blocks `p-3`, and the consent
  disclosure padded (`py-1 pl-3 pr-2`). ConsentDialog and
  ActionResultDialog no longer add ad-hoc `gap-3` (the section rhythm
  owns spacing), FormModal's body matches the ModalBody standard, and
  consent titles no longer duplicate the extension id.

## 0.75.0

### Minor Changes

- [`f9b0c70`](https://github.com/neuronection/assistant-ui/commit/f9b0c70ff5c9c6757b8be3ef192217f6842469c9) Thanks [@constLiakos](https://github.com/constLiakos)! - New `translation-providers` module — the translation-provider settings
  surface in the AI-providers pattern, composed from the family
  primitives: `TranslationProvidersPanel` (composed drop-in),
  `TranslationProvidersList` (ProviderCards with the management actions —
  enable/disable, reorder, test with the translated sample on the ok line,
  edit, delete — in the `⋯` menu), `TranslationProviderWizard` (SetupSteps
  progress + engine tiles + catalog-driven settings form, `defaultName`/
  `initialType`/`extraFields`/`error` supported), `TranslationEngineTiles`
  and `TranslationProviderSettingsForm` (key link, write-only key with
  stored-key note on edit, `optionalKey` for public/self-hosted engines,
  base URL on the main page only when the catalog requires it, Advanced
  disclosure for name, endpoint override and tuning fields). Fully
  catalog-driven and controlled — persistence, keys and test calls are
  app-side. Story, module docs and tests included.

## 0.74.0

### Minor Changes

- [`c24052d`](https://github.com/neuronection/assistant-ui/commit/c24052d27d03dddbf2825ab87e4795d2a17c6b62) Thanks [@constLiakos](https://github.com/constLiakos)! - ProviderLogo: the full vendor mark set. Eleven more audited marks —
  deepseek (brand blue), mistral (five-tone ramp, named `gold` normalized
  to `#FFD700`), ollama and replicate (mono), openrouter (lime), groq
  (the bolt extracted from the vendor wordmark and scaled to the 24-grid;
  the horizontal wordmark itself is unreadable at tile size), typesafe,
  plus cohere/huggingface/microsoft/qwen registered for family use ahead
  of presets. serper keeps the monogram fallback. All source SVGs audited
  before inlining: no scripts, handlers, external refs or entity
  declarations.

## 0.73.0

### Minor Changes

- [`7416e62`](https://github.com/neuronection/assistant-ui/commit/7416e629448c5ab0a2b26614aa91d3246aabbc2f) Thanks [@constLiakos](https://github.com/constLiakos)! - web-search-providers: provider type tiles carry an optional hosting chip
  (catalog `hosting: 'cloud' | 'self-hosted'`, labels via
  `cloudChipLabel`/`selfHostedChipLabel`, unknown values render nothing)
  and `ProviderLogo` learns multi-path marks with brand fills
  (`IconMarkPath.fill` — absent falls back to currentColor): new vendor
  marks for openai, claude, gemini (flattened from the layered-gradient
  source), deepl, exa and the four-color google-pse 'G', alongside the
  simple-icons marks for searxng/brave/anthropic/mistral/deepseek/
  ollama/openrouter and the composite rounded-square Tavily badge
  (`IconMark.fillRule` evenodd knockout). serper/groq/typesafe keep the
  monogram fallback. All source SVGs audited: no scripts, handlers,
  external refs or entity tricks; gemini's dangling gradient fills
  flattened to a solid brand blue. Tiles stay minimal: key chip +
  hosting chip, and labels wrap to two lines instead of truncating. The
  settings form's main page now keeps only the key (or the base URL when
  the catalog requires one — self-hosted instances); the connection name
  and the optional base-URL override move under the Advanced disclosure,
  and the wizard takes `defaultName(type)` so apps can seed a numbered
  default (label, `label 2`, …) from their existing instances.

## 0.72.0

### Minor Changes

- [`e07358c`](https://github.com/neuronection/assistant-ui/commit/e07358c4a00638e2b5169124dc03088adbb94393) Thanks [@constLiakos](https://github.com/constLiakos)! - web-search-providers: the ADR-0035 settings surface moves to the
  AI-providers UI pattern. `WebSearchProvidersPanel` keeps its controlled
  props contract but now renders a ProviderCard list (type/priority/disabled/
  no-key badges, base-URL subtitle, probe status line) with the management
  actions — enable/disable, reorder, test, edit, delete — in the `⋯` overflow
  menu; Add swaps in a tiles → form wizard (SetupSteps progress, ProviderSetupTiles
  fed from the catalog, then the catalog-driven settings form). New composable
  exports for apps wanting their own chrome: `WebSearchProvidersList`,
  `WebSearchProviderWizard`, `WebSearchProviderSettingsForm`,
  `WebSearchProviderTiles`. Catalog fields gain `type: 'text' | 'number'`,
  `advanced` (renders under the form's Advanced disclosure) and `hint`;
  save inputs carry the extra `fields` bag; the panel's `labels` accepts the
  wizard/form/list label sets. Visual baselines for the two existing stories
  change with the redesign — re-baseline via the `visual-rebaseline` workflow.

## 0.71.0

### Minor Changes

- [`a3124c2`](https://github.com/neuronection/assistant-ui/commit/a3124c2eeec02c55a1eadb0251c75e158e1e7658) Thanks [@constLiakos](https://github.com/constLiakos)! - ModelRegistry: the optional display label moves under the Advanced
  disclosure, next to the tuning fields. The main form is now the model
  picker plus capabilities — the label is secondary (it auto-fills from
  the model id on catalog picks) and always reachable via Advanced, for
  every model kind. The disclosure renders unconditionally; the tuning
  fields inside stay capability-conditional.

## 0.70.0

### Minor Changes

- [`3f795e7`](https://github.com/neuronection/assistant-ui/commit/3f795e7a12f32d7aa0b07dac1b9205a345c4de10) Thanks [@constLiakos](https://github.com/constLiakos)! - ModelRegistry: compact add/edit modal — the provider context banner and the
  change-kind box merge into one quiet context line (provider name, kind chip,
  change-kind link; base URL moves to the name's `title`), and the tuning
  fields (reasoning effort, temperature, max tokens) move under a collapsed
  `<details>` disclosure with the new `advancedLabel` prop (default
  `'Advanced'`). Common fields — model picker and label — now lead the form.

- [`0fbb61c`](https://github.com/neuronection/assistant-ui/commit/0fbb61c3affb301c0b578948fcb730c0735df5e2) Thanks [@constLiakos](https://github.com/constLiakos)! - chat-hitl: `HitlProposalCard` gains the study-promoted resolution extras —
  a `children` body slot rendered between the field rows and the actions
  (app-owned target/edit summaries, rendered diffs, previews), an app-supplied
  `conflictNote`, and conflict-resolvable actions with a `reapply` label
  (approve re-applies the refreshed diff instead of dead-ending the card).

## 0.69.0

### Minor Changes

- [`3f6d92d`](https://github.com/neuronection/assistant-ui/commit/3f6d92deb70c368167efbe5f3257ef61af607e10) Thanks [@constLiakos](https://github.com/constLiakos)! - Consent change-summary depth (plan 38 W6): `IntegrationConsentChangeView` carries the machine `changed` manifest-group list and `ConsentDialog` renders it — "what changed" (version, i18n, report, data, provenance, capabilities, configSchema), not just "something changed". Additive; the desktop host feeds `manifestDiff.changed`.

## 0.68.0

### Minor Changes

- [`626dd66`](https://github.com/neuronection/assistant-ui/commit/626dd660e77033723da1f31573f8b059834a36c9) Thanks [@constLiakos](https://github.com/constLiakos)! - The integrations-kit additive gap fixes (plan 33 Phase D / §2.5 — all optional props, zero breaking changes): per-capability chip labels (`capabilityLabels`), sources-list rows honor `statusLabels` (consistency with the instances list), the `isExtensionCapabilityId` guard export, the consent `context` slot (host copy above the verbatim law text), and the opt-in card `kindLabel` badge channel.

## 0.67.0

### Minor Changes

- [`14fbcd8`](https://github.com/neuronection/assistant-ui/commit/14fbcd8523518512c8cf31ee918e443ac29409c9) Thanks [@constLiakos](https://github.com/constLiakos)! - Integrations UI kit (plan 33 / ADR-0040): the family add / import /
  configure flows as ten presentational modules, generated from the vendored
  extension-charter contract (`@neuronection/assistant-ui/integration-contracts`
  — vocabulary + view-models regenerated from `contracts/extension-charter.json`
  by `sync-extension-vocab.mjs`, byte-identity walled in the test suite and by
  dev's verify-wiring probe).

  - Registry surfaces: `IntegrationCard` (identity, verbatim provenance, D25
    origin chip, tier badge, risk-marked capability chips, update +
    digest-drift states, typed actions out, detail/actions slots),
    `IntegrationCatalogGrid` (charter-category groups, controlled search,
    host-compat reasons verbatim, loading/error/empty),
    `IntegrationInstancesList` (instances grouped under their extension —
    one extension, N configured occurrences — with needs-config/needs-secret
    conditions and runtime fields), `IntegrationSourcesList` (sources with
    status, pinned-ref short forms, GitOps indicators, candidates that hand
    off to the host's consent flow).
  - Flow dialogs: `AddIntegrationSourceDialog` (one flow for git + local
    sources, sealed credential slot, fetch/validate progress),
    `ConsentDialog` (install + capability-growth re-consent + update — the
    charter payload rendered VERBATIM, the D22 law disclosure as data, the
    change summary above the law text), `IntegrationConfigForm`
    (JSON-schema-subset fields, `x-secret` password fields with hint-only
    sealed slots, async host validation via `onValidate` + the `validation`
    result prop).
  - Extension-content dialogs: `ActionResultDialog` (hosts SurfaceRenderer
    for declarative result payloads — loading/error/retry, typed actions
    out, per-product chrome slot), `DocsDialog` (bundle docs tree with an
    app-owned content slot).
  - Atoms: `OriginChip`, `StatusBadge`, `TierBadge`,
    `IntegrationCapabilityChips` (risk-class-marked).
  - `ExtensionSourcesPanel` (plan 32 Phase 3) is absorbed by this kit and is
    REMOVED before its first release — it was never published; career's
    Phase-3 local surface swaps onto the kit in the same wave. The pending
    extension-sources changeset is folded into this one.

  Rides the owner's next Version-Packages wave together with the pending
  surface-renderer changeset — do not publish from a laptop.

- [`6cf27bc`](https://github.com/neuronection/assistant-ui/commit/6cf27bca77e812ecc257e29016292efb32f23832) Thanks [@constLiakos](https://github.com/constLiakos)! - ProviderSetupForm: render the selected provider's mark (ProviderLogo) beside the
  name. The form is the second phase of the guided setup — tiles already show
  each provider's logo, and the form now carries the selection's icon forward via
  the new optional `preset.key` field (omitted = no mark, e.g. manual entries).

- [`6ffee0e`](https://github.com/neuronection/assistant-ui/commit/6ffee0eb17abd5363ad0293a73317134661caac8) Thanks [@constLiakos](https://github.com/constLiakos)! - `ProviderSetupForm`: the setup checklist's copyable unit is now the `run:`
  command tail of a step, not the whole prose line. Steps containing
  "run: <command>" render the command as an inline code chip with its own copy
  button (only the command lands in the clipboard, and `onCopyStep` now
  receives the command); guidance-only steps render without any copy
  affordance. Consumers mirroring copies through `onCopyStep` (Electron IPC)
  should expect the command string.

- [`b381285`](https://github.com/neuronection/assistant-ui/commit/b381285b2ff8192ba491ade76675545b1743c639) Thanks [@constLiakos](https://github.com/constLiakos)! - SurfaceRenderer: the family declarative-surface renderer (ADR-0040 clause 16,
  plan 32 Phase 4) — renders the charter's closed component vocabulary
  (stat, table, cards, filter-bar, select, badge, progress, actions, evidence)
  from a schema + view with RESOLVED labels; controlled facet
  facets (aria-pressed chip rows and selects driving a single
  `onFilterChange` funnel) and typed `run:*` / `item:*` action ids out via
  `onAction` (the host binds semantics). Evidence rows carry host-resolved
  summaries in an evidence disclosure; unknown node/action ids never render;
  raw markup from an extension never mounts (D17). Promoted from desktop's
  PackReportRenderer — career + desktop are the two hosts, pinned by the
  family fixture wall (`the family contract canonical/surface-renderer.fixtures.json`).
  Also adds the previously missing subpath export entry for
  `extension-sources` (the panel's module was staged without it).

## 0.66.0

### Minor Changes

- `ModelRegistry`: the add-model flow becomes a kind-first wizard and can
  open pre-seeded. New optional props:

  - `defaultCaps` — what the add modal opens with (e.g. `['text', 'vision',
'tools']` for providers whose models usually carry the whole chat family,
    `['decision']` for decision-only presets). A function form decides per
    provider (`type` is on the provider object); returning `undefined` falls
    back to the previous behavior (first combinable cap). Values normalize
    through the same rules as a catalog pick: standalone exclusivity, then
    the `capImplications` closure, and a `decision` default stamps the
    app's `decisionTransport`.
  - `modifiersLabel` — label for a nested modifier row: the `capImplications`
    keys (e.g. vision, tools) render under their base cap and only while it
    is selected, making the "these exist only as modifiers of a chat model"
    dependency visible. Deselecting the base removes the row (and the caps,
    as before). When `capImplications` is unset nothing changes.
  - `kindStepLabel`, `changeKindLabel`, `kindDescriptions` — when the app
    declares `standaloneCaps`, the add modal becomes a two-step wizard:
    step 1 renders the kinds as cards (the LLM/text base card plus one card
    per standalone kind — titles from the `caps` descriptors, one-line
    sublines from `kindDescriptions`); picking a card seeds the caps and
    advances to the details step, which carries a compact kind summary with
    a "change type" way back (typed input preserved). Edit mode opens
    directly on the details. Catalog picks can still flip the kind
    implicitly — the kind is always derived from `caps`, which stay the
    single source of truth. Apps without `standaloneCaps` keep the flat
    chips, unchanged.

  Apps rendering the modifier row should pass `modifiersLabel`; the chips'
  toggle semantics are unchanged.

## 0.65.0

### Minor Changes

- [#104](https://github.com/neuronection/assistant-ui/pull/104) [`9660a1e`](https://github.com/neuronection/assistant-ui/commit/9660a1e66728e366f5204ef08b3be2667e494de2) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker`: new optional `placeholder` — the trigger text for
  unassigned rows (e.g. "Inherits from Default decision model"). Lets apps
  express what _empty_ means without adding an explicit inherit option to
  the model list: nothing selected = inherit, selecting = a real model.
  No behavior change when unset (generic "Select a model…" placeholder).

## 0.64.1

### Patch Changes

- [#97](https://github.com/neuronection/assistant-ui/pull/97) [`622e0a9`](https://github.com/neuronection/assistant-ui/commit/622e0a9de4396edfaa7694e59904e30ca04b189d) Thanks [@constLiakos](https://github.com/constLiakos)! - `MenuItem` now styles Radix's `data-highlighted` state (the highlight tint
  previously keyed on `:focus` alone, which pointer hover does not reliably
  produce in every embed — menu rows could hover with no visible change).
  Keyboard navigation keeps the same tint. No API changes.

## 0.64.0

### Minor Changes

- [#95](https://github.com/neuronection/assistant-ui/pull/95) [`04a9c72`](https://github.com/neuronection/assistant-ui/commit/04a9c726275380fbfbe432f80e44473333bc9240) Thanks [@constLiakos](https://github.com/constLiakos)! - `ConnectionTestRow`: `label` becomes opt-in — nothing renders when unset
  (previously it defaulted to the word "Connection", forcing cards to
  carry a filler word just to hold the line; the status text speaks for
  itself). Consumers that want the word still pass it explicitly.

## 0.63.0

### Minor Changes

- [#93](https://github.com/neuronection/assistant-ui/pull/93) [`6bd960c`](https://github.com/neuronection/assistant-ui/commit/6bd960c41b1254137c300a6018f8a1dbeeb4932b) Thanks [@constLiakos](https://github.com/constLiakos)! - `ProviderCard`: new optional `subtitle` — a muted, truncated line under
  the name for discrete always-on context (the endpoint URL), full text on
  its tooltip. Ruling update from the career pilot: the base URL reads
  better as quiet always-on info than as hover-only.

## 0.62.0

### Minor Changes

- [#91](https://github.com/neuronection/assistant-ui/pull/91) [`e472b67`](https://github.com/neuronection/assistant-ui/commit/e472b679e60f5e8005489353e74280d6d7f50782) Thanks [@constLiakos](https://github.com/constLiakos)! - `ConnectionTestRow` / `ProviderCard`: new optional `idleLabel` ("Not
  tested") — the never-tested state previously rendered no status text at
  all, which forced apps to keep a static label just to hold the line.
  No behavior change when the prop is unset.

## 0.61.0

### Minor Changes

- [#89](https://github.com/neuronection/assistant-ui/pull/89) [`9dee853`](https://github.com/neuronection/assistant-ui/commit/9dee853ce919207e11986de0cd86b7e3d1b7d5c1) Thanks [@constLiakos](https://github.com/constLiakos)! - New `ProviderCard` — the provider summary card from the four apps'
  settings provider lists, consolidated: mark + name + identity badges, the
  connection result as the card's second line (status display only), and a
  `⋯` overflow `ActionMenu` for management actions. Config detail (base
  URL) is a name tooltip, not card content — the card is status-forward,
  and the test action lives in the menu, not on the card.

## 0.60.0

### Minor Changes

- [#87](https://github.com/neuronection/assistant-ui/pull/87) [`29d9e9e`](https://github.com/neuronection/assistant-ui/commit/29d9e9ea59adfe88dee00138369b59cc825fecce) Thanks [@constLiakos](https://github.com/constLiakos)! - New guided-setup wizard pieces: `SetupSteps` — the two-plus-step wizard
  progress header (numbered badges, done check, current-step highlight,
  `aria-current="step"`) — and `SetupAssignments` — the titled "Default
  assignments" section (one bordered row per task, each a `SwitchRow` carrying
  its live `now: … · fills: …` context). Both extracted from the four apps'
  setup wizards (career/study/health/desktop), which currently hand-roll them
  app-side; they adopt these on the next version bump.

## 0.59.0

### Minor Changes

- [`2bf4216`](https://github.com/neuronection/assistant-ui/commit/2bf4216c2b1ea1da3f2dc1367298ce6fcd16c058) Thanks [@constLiakos](https://github.com/constLiakos)! - ModelPicker labeled null option (`nullOption?: { label: string }`): the option list leads with the labeled null (inherit) entry — rendered "Inherits — {resolved default model}" by the app — and choosing it assigns `null` (plan 29 / ADR-0036, the Decision defaults card's inherit rows). The props are discriminated: with `nullOption` set, `onChange` receives `string | null`; without it the contract is unchanged.

## 0.58.0

### Minor Changes

- [`255c074`](https://github.com/neuronection/assistant-ui/commit/255c074c16bdbc7cc4d919d9ffea0d0334e0462e) Thanks [@constLiakos](https://github.com/constLiakos)! - `WebSearchProvidersPanel` — the family web-search settings surface
  (ADR-0035 / plan 28): a controlled, presentational ordered multi-provider
  list (enable, reorder, probe-test, edit, delete) with a catalog-driven
  add/edit form. Data contracts mirror the family `providers[]` shape and
  the vendored `search-providers.json` catalog; persistence, key sealing and
  probe calls stay app-side. Study-assistant is the first consumer (its
  local panel is deleted same-commit on adoption); desktop and career follow
  in plan 28 Phases 3–4.

## 0.57.0

### Minor Changes

- [`087968c`](https://github.com/neuronection/assistant-ui/commit/087968cbc8b8b2dd477a897c0221ac001550d2db) Thanks [@constLiakos](https://github.com/constLiakos)! - **ModelRegistry: provider context, modern manual toggle, capability implications.** Three additive refinements to the add/edit modal. A discreet **provider context banner** (configured name + base URL, sr-only `providerContextLabel` prefix) sits at the top so the form always answers "model of _what_?". The **manual-id toggle** becomes a labelled ghost control with a pen icon, right-aligned, and swaps direction copy when manual entry is active (`useCatalogLabel`, default 'Pick from the catalog', with a library icon). New `capImplications` prop expresses **selection implications between combinable caps** — e.g. `{ vision: ['text'], tools: ['text'] }`: selecting a modifier auto-enables its text base, and deselecting the base drops everything that implies it (catalog picks normalize the same way). All optional; without them the form behaves exactly as before. Docs updated in the same change.

## 0.56.0

### Minor Changes

- [`ca62ca8`](https://github.com/neuronection/assistant-ui/commit/ca62ca8cc92816788b35bf254cf1b8376725c112) Thanks [@constLiakos](https://github.com/constLiakos)! - **ModelRegistry: capability-kind add/edit form (plan 26 follow-up).** The add/edit modal becomes capability-conditional and grouped. New additive optional props: `standaloneCaps` + `standaloneLabel` (capabilities that are standalone kinds — decision, stt, tts, embeddings — render in their own cluster and select exclusively: a standalone kind replaces the chat caps and vice versa, expressing the family's D4 slot-separation law in the form) and `decisionTransport` + `decisionTransportLabel` (the app's shipping transport, e.g. `systemone`: a decision selection renders a read-only transport row and carries `decisionTransport` on `ModelRegistryDraft`/`Patch`/`Model`). Generation options — temperature, max tokens, reasoning effort — now render only when a chat-family capability (`text`/`vision`/`tools`) is selected; decision/stt/tts/embeddings models get the minimal form. Without the new props the form behaves exactly as before. Docs page updated in the same change; visual baselines need the CI rebaseline flow for the model-registry story if it renders the modal.

## 0.55.0

### Minor Changes

- [`20e78c5`](https://github.com/neuronection/assistant-ui/commit/20e78c58c3b1397afa7f2ca88e8fd99bf4361caf) Thanks [@constLiakos](https://github.com/constLiakos)! - **ProviderSetupTiles: per-tile capability chips (plan 26 §13.3 follow-up).** Preset entries gain an additive optional `chips?: { key: string; label: string }[]` (`ProviderSetupTileChip`), rendered with the existing `CapabilityChips` badge pattern — neutral styling, i18n labels prop-injected per the family rule (the app derives chips from its preset data: wire type → chat/vision/stt, `decision_models` → decision, keyless-local → local). Frozen props untouched; chips carry text (part of the tile's accessible name) and never rank tiles. Story, docs page, a11y row and README updated in the same change — visual baselines need the CI rebaseline flow for the `ai-settings-setup-tiles-story`.

## 0.54.0

### Minor Changes

- [`93991a7`](https://github.com/neuronection/assistant-ui/commit/93991a73ce3dc376060a9575c30c0c7e503840fb) Thanks [@constLiakos](https://github.com/constLiakos)! - **AI settings: the plan-26 one-click setup kit (Phase 2 promotion)** — the six BYOK/decision setup primitives the family's three hand-built references (desktop `SetupWizard`, study `ProviderSetupModal`, health `byok/` port) converge on. All presentational + controlled (ADR-006): preset data, validation calls, secrets and i18n stay app-side.

  - **`ProviderSetupTiles`** (`provider-setup-tiles`) — neutral equal-weight preset grid in the app's family order; no "recommended" ever; `local` captions, `disabled` tiles with reasons (health overlay), `configured` badges, `suggestedKey` paste-prefix highlight (sr-only note, never color alone); `ProviderSetupManualTile` companion for the manual/custom entry.
  - **`ProviderSetupForm`** (`provider-setup-form`) — guided setup form: vendor checklist with `{url}` interpolation + copy buttons, get-a-key link (or button via `onOpenKeyUrl` for Electron `openExternal`), free-tier note, connection name, write-only API key (`type="password"` + `autoComplete="new-password"`), Advanced `<details>` disclosure with read-only base URL for `fixedBase` presets, `advancedExtra` slot (hosting/country — study/health), and classified error copy keyed off the shared §15 enum (`SETUP_ERROR_CODES` / `SetupErrorCode`) with **labels prop-injected** (`errorLabels`, `suspectedVendorHint` `{vendor}`).
  - **`SetupReview`** (`setup-review`) — editable pre-flight review: model-select cards with capability icons (incl. `decision`) + gap-fill switch rows with `now:` sub-lines and the never-removes footnote. Every edit emits the full five-bind options body `{curatedIds, bindChat, bindVision, bindStt, bindDecision}` (plan 26 D14); decision-only presets show the decision slot only.
  - **`SwitchRow`** (`switch-row`) — labeled `role="switch"` row with animated knob and `currentValue` sub-line; the standalone settings toggle desktop/study/health all hand-rolled.
  - **`ProviderLogo`** (`provider-logo`) — simple-icons path data keyed by preset key, inline (no dependency), `currentColor`, monogram fallback; openai/groq marks are gone upstream so those keys intentionally fall back to the monogram.
  - **`SetupFirstRunCard`** (`setup-first-run-card`) — empty-state CTA when no provider is configured: title/body, `localProbing` status, Set up / optional Dismiss, `children` slot for the app's detected-local banner; chat empty states deep-link to it.

  Companions: `docs/guides/ai-settings.md` rewritten to the full family assembly (first-run card → wizard → defaults-first list → re-configure), per-component docs pages + accessibility rows + Ladle stories (`ai-settings-assembly`), and a composition test proving the five-bind body end-to-end next to the TaskAssignmentPicker Decision group. This release also carries the Phase 0 decision-descriptor verification work (`decision` descriptor + `decision:<cap>` slot coverage in stories/tests, landed unreleased on 4128640) — one release for the whole promotion set, per plan 26.

## 0.53.1

### Patch Changes

- [`a37510a`](https://github.com/neuronection/assistant-ui/commit/a37510a192ab38f2086787bd0ae79088500d2bd8) Thanks [@constLiakos](https://github.com/constLiakos)! - **Default accent contrast (a11y):** the family blue `--as-accent` deepens from `oklch(0.55 0.16 258)` (#2d6fcd) to `oklch(0.52 0.17 258)` (#1c65c8), lifting white/tone-50 text on primary surfaces (user chat bubbles, primary buttons, links, focus rings) from 4.72:1 to **5.39:1** — WCAG AA for normal-size text with headroom. `--as-accent-strong` is unchanged and stays the darker hover tier.

  **User bubble legibility:** two fixes for text inside primary user bubbles. `MarkdownSurface` no longer hard-codes `text-[var(--as-fg)]` on its root — it inherits color from its context, so user messages render in `--as-primary-fg` (white) instead of near-black text on the blue bubble; and user bubbles render `font-medium`, since 14px regular strokes read washed-out on saturated backgrounds even when the ratio passes.

  Apps that brand their own accent (health-assistant overrides `--as-accent`) are unaffected by the token change. Apps consuming the default — or duplicating it, as study-assistant's palette currently does — should bump their `--primary` to `oklch(0.52 0.17 258)` to match.

## 0.53.0

### Minor Changes

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Message states (plan 100 S3):** `ChatMessage` state changes now animate instead of snapping.

  - **Entrance:** every message bubble rises 4px + fades in on mount (`--as-duration-base`, mount-only — stream re-renders never restart it).
  - **Copy feedback:** new `actions.copied` prop (controlled) plus an uncontrolled default — the copy action morphs into a success check for 1.5 s after each copy click, with the `aria-label` following ("Copy" → "Copied", new `labels.copied`, default "Copied").
  - **Interrupted:** the "Stopped" chip slides in with a single amber pulse (`--as-warning`); **error** cards slide up into place.
  - **Action row:** the hover/focus reveal is now owned by `tokens.css` (`data-as="chat-message-actions"`, opacity + 2px rise, `--as-duration-fast`, reduced-motion safe) instead of Tailwind `group-hover` classes — TW3 app CSS can never collide with it. Keyboard reachability is unchanged.
  - **Edit mode:** `ChatMessageEditor` reveals with a slide-up and autofocuses its textarea (previously no focus on mount).
  - **Variant switch:** content crossfades (`--as-duration-fast`) when `variants.index` changes on a branched message — automatic, no new props.

  Consumers: nothing to wire for entrance/error/interrupted/variant animations; copy feedback works uncontrolled out of the box.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Surfaces (plan 100 S6):** the three surface hosts get their final motion pass, plus the chat welcome kit.

  - **New `ChatWelcome`** (`@neuronection/assistant-ui/chat-welcome`) — the chat empty-state kit: a breathing `--as-ai` identity orb (default `Sparkles` icon, overridable node), greeting + subtitle, and a staggered suggestion container (children enter 40 ms apart). Densities `page | sidebar | bubble` via `data-variant`. Non-interactive by itself — suggestion controls are app markup. Intended as `ChatTranscript emptyState`.
  - **`ChatLauncher`:** the panel now springs in from the launcher corner (`--as-ease-spring`, bottom transform-origin), the launcher icon ↔ close icon morph on toggle (never on first mount), and the unread badge pulses once on every value change.
  - **`ChatDrawer`:** the slide-in re-curved onto the spring token (`--as-duration-spring` / `--as-ease-spring`).
  - **`ChatPanel`:** the `banner` strip slides up in when it appears.
  - **`as-anim-pulse-once` rework:** the one-shot attention pulse is now a box-shadow ripple (position-independent) instead of a `::after` overlay — safe on absolutely-positioned hosts like badges; visual behavior on existing consumers (interrupted chip) unchanged.

  Everything is disabled under `prefers-reduced-motion: reduce` (motion contract test enforced).

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **In-chat search (plan 101 P2):** find anything in the conversation without leaving the transcript.

  - **`ChatTranscript search`** prop (`{ query, onQueryChange }`): renders the new **`ChatSearchField`** above the log — a labelled query input with an `n/N` match readout and prev/next controls. Enter jumps to the next match, Shift+Enter to the previous, Escape clears. The active match scrolls into view with a one-shot flash (`data-search-flash`, reduced-motion safe).
  - **`MarkdownSurface query`** prop: case-insensitive matches wrap in `<mark data-as="chat-search-match">` (warning-tinted) via a hand-rolled hast walker — no new dependency, zero cost when no query is set.
  - Custom `renderItem` receives the active query as its fourth argument; transcript rows now carry `data-message-id` for anchor queries.
  - `ChatSearchField` is exported from the `chat-transcript` module (and the root) for standalone composition; new transcript labels: `search`, `searchPlaceholder`, `previousMatch`, `nextMatch`, `clearSearch`, `matches`.

  Jump-scrolling requires a non-virtualized transcript (documented); virtualized transcripts highlight visible rows only.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Motion foundation (plan 100 S1 / ADR-012):** a CSS-first motion system in `tokens.css` — `--as-duration-fast/base/slow/spring` (120/180/280/420ms) and `--as-ease-out/standard/spring` tokens, plus guarded utilities `.as-anim-message-in`, `.as-anim-slide-up`, `.as-anim-fade-swap`, `.as-anim-check-draw`, `.as-anim-pulse-once`, `.as-anim-shimmer`, `.as-anim-breathe` and the `.as-collapse` grid height-reveal (collapsed content leaves the a11y tree + tab order after the transition). Every animation/transition rule in `tokens.css` — including the pre-existing `as-anim-fade/modal/pop/drawer`, which were previously unguarded — is now disabled under `prefers-reduced-motion: reduce`, enforced by a static CSS contract test. Existing entrance timings re-tuned onto the tokens (±30ms, no behavior change). Apps can re-pace the whole family by remapping the tokens in `theme.css` — documented in `docs/theming.md` § Motion tokens. No runtime animation dependency was added (deliberate — see ADR-012).

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Streaming choreography (plan 100 S2):** the live turn now reads as one continuous animation instead of abrupt swaps.

  - **New `ChatPending`** (`@neuronection/assistant-ui/chat-pending`) — the first-token latency placeholder: a narrated phase row (`ChatTurnStatus`: dots + elapsed timer) over an assistant-aligned shimmer bubble tinted with the `--as-ai` accent. Render it as the transcript's `live` tail between send and the first delta (`label`, `startedAt`, `lines`, `children` props).
  - **`MarkdownSurface`:** `streaming` now renders a pulsing `--as-ai` caret at the tail of the last block (static but visible under reduced motion) — the "still generating" signal after the pending handoff.
  - **`ChatReasoning`:** `--as-ai` edge while streaming; expand/collapse animates through the `.as-collapse` height reveal; new `autoCollapse` prop (default `true`, uncontrolled mode only) folds the block when `streaming` turns true → false — a controlled `open` is never auto-collapsed, and a block that never streamed never folds.
  - **`ChatToolCard`:** `--as-ai` edge while running; the running → done transition crossfades into a stroke-drawn check; args/result panes reveal through the animated collapse (collapsed panes are `visibility: hidden` — out of the a11y tree and tab order, so screen-reader behavior matches the old conditional render).
  - **`ChatTurnStatus`:** phase-label changes crossfade (`--as-duration-fast`).

  All effects are compositor-only, mount-keyed (stream re-renders never restart them), and disabled under `prefers-reduced-motion: reduce` with state staying legible. Consumers: compose `ChatPending` into the `live` tail per `docs/guides/chat-surfaces.md`; everything else is automatic on the next dependency bump.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Transcript modernization (plan 100 S5):** `ChatTranscript` + `ChatMessage` gain the modern layout option and navigation polish.

  - **Flat design:** `design="flat"` on `ChatTranscript` (feeds the default renderer) or `ChatMessage` — assistant content renders as prose on the panel surface while the user keeps its bubble; `data-design` styling hook for apps. Default stays `bubbles` — opt-in, zero migration.
  - **Consecutive-message grouping:** `groupConsecutive` tightens spacing between same-role runs and tags rows `data-group-pos` (`single | start | mid | end`, system rows always `single`); `renderItem` now receives the position as a third argument (render group-start avatars only).
  - **Avatar slot:** optional `ChatMessage avatar` node — leading for assistants, trailing for users (`data-as="chat-message-avatar"`).
  - **Unread jump pill:** assistant replies that land while the user is scrolled away are counted; the pill label reads "Scroll to latest — N new messages" (new `labels.newMessages`), shows a `9+` badge chip beyond nine, and resets on return-to-bottom or pill click. The pill slides up in instead of teleporting.
  - **Depth + chrome:** top fade mask while scrolled into the thread (`data-fade-top`) and thin themed scrollbars (`--as-scrollbar-thumb`/`--as-scrollbar-track` tokens, progressive enhancement).
  - **Fix:** the jump pill no longer positions with a translate utility (TW3 double-apply hazard) — margin-centering, identical geometry.

  Consumers: everything is opt-in (`design`, `groupConsecutive`, `avatar`); the unread pill and scroll polish are automatic on the next dependency bump.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Composer intelligence (plan 101 P1):** `ChatComposer` gains the three interaction features modern chat inputs have.

  - **Slash commands / @-mentions:** new `commands` prop — `{ trigger? ('/' default), items, maxItems?, onSelect }`. The palette opens while the caret touches a trigger-started word (caret-aware, works mid-sentence), fuzzy-filters via `searchScore`, and is fully keyboard-driven: ArrowUp/Down move, Enter/Tab select — never submitting while open — Escape dismisses. `onSelect(id, token)` receives the draft span (`start/end/query`) so the app performs the insertion. A11y: `role="listbox"`/`option` + `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant` on the textarea.
  - **Escape to stop:** pressing Escape while a turn is in flight now fires `onStop` (after the palette-dismiss Escape, when both apply).
  - **Prompt recall:** new `history` prop — ArrowUp on an empty draft recalls the last sent prompt, ArrowUp/Down walk the stack, editing a recalled draft exits it.

  New `labels.commands` (listbox name, default "Commands"). Existing behavior (IME guard, canSubmit, drag-drop, multiline hysteresis) unchanged — all 24 composer tests green incl. the new palette/history/keyboard cases.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Media & list polish (plan 101 P4):**

  - **Image lightbox:** `MarkdownSurface lightbox` — markdown images become labelled zoom buttons opening the library `Modal` (Escape closes, Radix focus handling). Aimed at health's medical images and study screenshots; inert images remain the default.
  - **Inline session rename:** `ChatSessionList onRenameCommit(id, title)` — the rename action edits the title in place (autofocused input, Enter/blur commits, Escape cancels, keystrokes never select the row). Dialog-based `onRename` flows are unchanged.
  - **Session rows stagger in** (30 ms steps, `as-slide-up`, reduced-motion safe) via the new `data-as="chat-session-rows"` hook.
  - **New `ChatSuggestionCard`** (`@neuronection/assistant-ui/chat-suggestion-card`) — the standard suggestion chip for `ChatWelcome suggestions` and composer strips: icon + title + hint, real labelled button, hover lift via border/shadow (no transform utilities — TW3-safe).

  New labels: `MarkdownSurface` `zoomImage`/`closeImage`, `ChatSessionList` `renameInput`.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Transcript context (plan 101 P3):** orientation anchors inside long conversations.

  - **Date separators:** `showDateSeparators` on `ChatTranscript` renders Today/Yesterday/date chips between day groups, read from `ChatMessageView.createdAt` (rows without one join the previous group). `formatDate` overrides the older-day format (default `MMM d, yyyy`); new labels `today` / `yesterday`.
  - **Message anchoring:** `focusMessageId` scrolls the row into view and flashes it whenever it changes — wire branch-tree node clicks, citation links or deep links to it. Rows carry `data-message-id`.
  - **Floating stop:** `onStop` on `ChatTranscript` renders a stop pill beside the jump pill while a live turn streams and the user has scrolled away (labelled, keyboard-reachable, `labels.stop`).

  All opt-in; no behavior change for existing consumers.

- [#78](https://github.com/neuronection/assistant-ui/pull/78) [`7fb0f6e`](https://github.com/neuronection/assistant-ui/commit/7fb0f6ea2cb2fdec737a68e4379b917bf20ea79a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Composer micro-interactions (plan 100 S4):** `ChatComposer` state changes now animate.

  - **Send ↔ Stop morph:** the swap rotates through (−90° + fade in, `--as-duration-fast`) — only on state change, never on first mount, so pages don't animate on load. Buttons, labels and focus behavior unchanged.
  - **Focus glow:** the input row's `:focus-within` affordance is now CSS-owned and token-timed (accent border + 3px primary glow ring) instead of Tailwind `focus-within:` classes — TW3 app CSS can never collide.
  - **Drag-over pulse:** while files drag over the composer (`data-dragging`), a 1.4s primary drop-zone pulse runs under the existing dashed border styling.
  - **Rails slide in:** the `attachments` and `suggestions` slot wrappers rise + fade on mount (`as-anim-slide-up`).

  All of it is disabled under `prefers-reduced-motion: reduce` (enforced by the motion contract test). No API changes.

## 0.52.0

### Minor Changes

- [#76](https://github.com/neuronection/assistant-ui/pull/76) [`2911feb`](https://github.com/neuronection/assistant-ui/commit/2911feb99688cf5bb349411aae5482d8763edab1) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatComposer: add the `canSubmit` override for attachment-only submits. The send button's default guard (`value.trim() !== ''`) blocks turns that carry only attachments — health-assistant's image-only "what's this?" chat turn is the driving case. Apps pass `canSubmit={draft.trim() !== '' || hasReadyAttachments}` (or `false` to force-disable); the Enter/form path is unchanged, the app's `onSubmit` stays the single submit guard. Consumers: health wires it in its chat composer (plan 13 H1); career/study only if they add attachment-only sends.

## 0.51.0

### Minor Changes

- [`fabdc5d`](https://github.com/neuronection/assistant-ui/commit/fabdc5da389b64b96152acdd9092aa6c7455b356) Thanks [@constLiakos](https://github.com/constLiakos)! - **chat-core**: new terminal `flow_interrupted` stream event — `{ event: 'flow_interrupted'; reason?: 'user' | 'server'; partial?: boolean }` (plan 24 §2, additive). The server broadcasts it when a turn is cancelled so every consumer terminalizes — not just the one that issued the stop (a stop in one tab reaches the others). The reducer maps it to `status: 'interrupted'`, `stopped: true`, with `finishedAt` — the same terminality class as `flow_finished`/`flow_failed`, and distinct from the resumable HITL `interrupt` pause. `useChatStream` treats it as terminal (late events ignored, watchdog cleared, `reset()` re-arms).

## 0.50.1

### Patch Changes

- [#74](https://github.com/neuronection/assistant-ui/pull/74) [`b509eb9`](https://github.com/neuronection/assistant-ui/commit/b509eb917d21e1d845bf3629605b8077dcd62c57) Thanks [@constLiakos](https://github.com/constLiakos)! - **Deps (security):** katex ^0.16.47 → ^0.19.0 and a pnpm override pinning the whole markdown-math chain (rehype-katex, mermaid, micromark-extension-math — all still declare ^0.16) to the patched line, closing GHSA-238p-pmpm-9mq7 (low; prototype pollution can bypass KaTeX trust restrictions, fixed >0.18.1). 0.18.11 is a deprecated accidental breaking release — 0.19.0 is the maintained fixed line. `pnpm verify` green; inline/display math rendering covered by `tests/chat-markdown.test.tsx`. Note for consumers: npm/pnpm ignore overrides declared inside dependencies, so apps carrying the transitive chain need their own root override until rehype-katex/mermaid declare patched ranges (health-assistant did this in the same pass).

## 0.50.0

### Minor Changes

- [`9923534`](https://github.com/neuronection/assistant-ui/commit/99235343c1359c576cde716217ddc66ffd03a1b7) Thanks [@constLiakos](https://github.com/constLiakos)! - **`InstanceModeControl`** — controlled §4.5 instance access-mode panel (identity-auth §4.5): current mode, the `open → authenticated` transition (owner credentials in the same call), the `authenticated → open` transition (password + explicit acknowledgement), blocked states (server entrypoint, other accounts) and an audit note. Exports `describeInstanceModeError` and the `InstanceAuthMode` type; subpath export `@neuronection/assistant-ui/instance-mode-control`.

### Patch Changes

- [`3fc526f`](https://github.com/neuronection/assistant-ui/commit/3fc526fd5d64c11db8e910ed9ddd87c90d4f0a02) Thanks [@constLiakos](https://github.com/constLiakos)! - Combobox: the portaled open panel now carries an accessible name (`aria-label` derived from the trigger's label/placeholder, overridable per call site via the existing label props). The open-state axe tests previously scanned `container` while Radix portals the panel to `document.body`, so the open picker was never actually asserted — and hid exactly this `aria-dialog-name` violation. Tests now scan `document.body` (the page-level `region` rule disabled for component-level scans, with rationale in the test).

  Also documents the ADR-0024 additions the same-commit rule missed: the three country-picker label props on `ProviderForm` (`countrySearchPlaceholder`, `countryEmptyLabel`, `countryClearLabel`) and the `countries` / `languages` data subpaths in the utilities guide.

## 0.49.0

### Minor Changes

- [`482c2db`](https://github.com/neuronection/assistant-ui/commit/482c2dbafc9ad6727f2ec0ed4a4741e910e6474a) Thanks [@constLiakos](https://github.com/constLiakos)! - Reference catalogs per ADR-0024: `./countries` is now the complete officially assigned ISO 3166-1 alpha-2 list (249 entries, CLDR English names, code-derived flags, `GB` — not `UK` — for the United Kingdom, plus `findCountry`/`pickCountries`/`countryDisplayName`), and a new `./languages` subpath ships the ISO 639-1 superset (43 entries with `nativeName` endonyms and optional flags, plus `findLanguage`/`isLanguageCode`/`pickLanguages`/`languageDisplayName`). No alias maps or normalization shims — clean break. `scripts/export-catalogs.mjs` emits the backend-facing JSON templates. `ProviderForm`'s country field now uses the library `Combobox` (searchable, clearable — the catalog is ~250 entries) instead of a native `<select>`; the `countryOptions` contract is unchanged, with new optional `countrySearchPlaceholder`/`countryEmptyLabel`/`countryClearLabel` label props.

## 0.48.0

### Minor Changes

- [`e24b449`](https://github.com/neuronection/assistant-ui/commit/e24b4496037347ce369dd9e90ed568870f3ae32f) Thanks [@constLiakos](https://github.com/constLiakos)! - **ChatMessage**: new `actions.errorExtra` slot — an app-composed node rendered inside the error card (e.g. an "Open AI settings" link for not-configured failures). It sits next to the Retry button when the error is retryable and renders alone otherwise.

- [`70797f0`](https://github.com/neuronection/assistant-ui/commit/70797f04ad71eea3fe803a0000c541e348dbde3f) Thanks [@constLiakos](https://github.com/constLiakos)! - **ProfileSwitcher redesign**: the trigger becomes an avatar chip (round
  avatar + name + chevron, `UserMenu`-style) instead of an outline button;
  the panel moves to the Menu aesthetic (`w-80`, `backdrop-blur-xl`,
  `--as-shadow-pop`) with a titled header + profile count. Rows are roomier
  (size-8 ringed avatars, `font-medium` names) with pill badges — the
  accent-tinted `Current` pill replaces the bare check text, `Default` gets a
  muted pill — and the row actions compact to `size-7` ghost icon buttons
  (delete hovers to danger). The create row gains an inline `+` prefix icon,
  `↓/↑`/`Home`/`End` now walk the rows, and loading gets `as-anim-fade` +
  `role="status"`. No API changes: every label, icon and callback prop is
  unchanged.

- [`237dcc7`](https://github.com/neuronection/assistant-ui/commit/237dcc7b8afe729cd27f8415d4db36d53b5caa90) Thanks [@constLiakos](https://github.com/constLiakos)! - **UserMenu**: removed the legacy flat identity props (`name`, `email`, `avatarUrl`) — pass the structured `user` prop instead (every family app already does). New `themeLayout` prop (`'auto' | 'submenu' | 'inline'`, default `'auto'`) makes the appearance-section layout explicit instead of inferred from `themeLabels` cardinality. Single-option toggle rows now report `system → light` when toggled off (was `dark`).

## 0.47.0

### Minor Changes

- [`71caea1`](https://github.com/neuronection/assistant-ui/commit/71caea12b7b97bee0d96ace0529b022b8e749bbe) Thanks [@constLiakos](https://github.com/constLiakos)! - **UserMenu**: a full theme set (`light`/`dark`/`system` labels) now renders as a checkable **Theme submenu** whose trigger shows the active theme — mirroring the Languages submenu, so the appearance section is two uniform rows instead of one row next to three. Fewer labels keep the previous inline rows (single `dark` label keeps toggle semantics). New `labels.theme` trigger label (English default `'Theme'`).

## 0.46.0

### Minor Changes

- [`329e05e`](https://github.com/neuronection/assistant-ui/commit/329e05e7f32279ee139f290bb6c2bfd1c877bd2a) Thanks [@constLiakos](https://github.com/constLiakos)! - **Next-gen menu skin** (plan 16 UX polish): menu surfaces upgraded to rounded-xl with raised-surface background, `--as-shadow-pop` shadow and backdrop blur (`p-1.5`, `min-w-56`/`min-w-44`); items get `rounded-lg` hover/highlight states; `MenuSubContent` now renders the full overlay surface and `MenuSubTrigger` gains a trailing chevron; `MenuSub`/`MenuSubTrigger`/`MenuSubContent` exported from the family barrel; `UserMenu` languages moved into a **Languages submenu** with the active language on the sub-trigger, status pill as a full-width row and `w-60` panel; `as-anim-pop` refined (fade + slide + scale, spring-ish ease).

- [`022886a`](https://github.com/neuronection/assistant-ui/commit/022886a674a043442c9bdd5a8b3afbff865e00a9) Thanks [@constLiakos](https://github.com/constLiakos)! - **UserMenu** upgraded to the full family identity-dropdown pattern: `user`
  structured identity (+ `roleBadge`), `switcher` slot for app-composed
  Profile/Tenant switchers, `status` pill, built-in appearance section
  (`theme`/`onThemeChange`, `language`/`onLanguageChange` + `languages`) and a
  dedicated danger `onLogout` row. Legacy flat `name`/`email`/`avatarUrl`
  props and the `items`/`onItemSelect` contract are unchanged.

## 0.45.0

### Minor Changes

- [`f0cadf3`](https://github.com/neuronection/assistant-ui/commit/f0cadf3679290713b041897c0cd2c342b5ccb699) Thanks [@constLiakos](https://github.com/constLiakos)! - `admin-user-table` gains `AdminUserTable`, a presentational + controlled admin user management table (identity-auth §12): email with `"(you)"` marker, activity count, role/status badges and per-row promote/demote, activate/deactivate, inline password reset (min-length gate) and force logout, with loading/empty/error states and guard-rail 403s surfaced through label-driven messages (`describeAdminUserError`). Strings and icons pass in as props with English defaults, tokens only. First consumer is study's admin Users tab (just-in-time exception); career adopts in Phase 3.

- [`0487713`](https://github.com/neuronection/assistant-ui/commit/04877135cb9d9f9c8aef7ee586da47a695d6c2ac) Thanks [@constLiakos](https://github.com/constLiakos)! - `login-form` + `register-form` gain `LoginForm` and `RegisterForm`, the family-standard auth surfaces (identity-auth §12, plan 16 U1): presentational + controlled forms with labelled email/password fields, password visibility toggles, loading/error props (apps map API errors), HTML5 + min-length validation, link slots for the SPA mode switch (`onRegister`/`registerHref`, `forgotHref`, `onLogin`/`loginHref` — omitting them hides the action, covering career's registration-disabled P3c), plus confirm-password mismatch and an optional full-name field on `RegisterForm`. No remember-me: HttpOnly cookies make session lifetime server-owned. Strings and icons pass in as props with English defaults, tokens only. First consumers are study's `LoginOverlay` and career's `LoginScreen` (plan 16 Phase 5 closeout, same-commit deletes of their local form markup).

- [`756e70b`](https://github.com/neuronection/assistant-ui/commit/756e70b117655b39bda7f8e323d7ef2217d8a108) Thanks [@constLiakos](https://github.com/constLiakos)! - `auth-gate` gains `AuthGate`, the shared session gate (identity-auth §4,
  plan 16 Phase 5 closeout): the gate owns the `checking → authenticated |
anonymous` boot machine and its rendering, the app owns the endpoints —
  `boot` (cookie → refresh → desktop exchange) resolves the session,
  `login`/`checking` come in as app-composed nodes, `resetKey` replays the
  machine for mid-session 401s, post-login transitions and forced drops,
  `onStatusChange` reports transitions out. A rejecting boot reads as
  anonymous (never wedged on checking). First consumers are study's
  `SessionGate` (local `AuthGate` state machine deleted) and career's
  `SessionGate` (local `ProtectedRoute` gate deleted; `dropToLogin()` keeps
  its zero-round-trip semantics by answering the replayed boot from the
  store verdict).

- [`51307ba`](https://github.com/neuronection/assistant-ui/commit/51307bae742e8e4b75dcd10faf8969cd9f39bfd5) Thanks [@constLiakos](https://github.com/constLiakos)! - `profile-switcher` gains `ProfileSwitcher`, a presentational + controlled profile switcher (identity-auth §6/§12): current-profile trigger and labelled panel listing the user's profiles with select, create, inline rename, optional set-Default and delete flows, plus loading/empty/error states. Strings and icons pass in as props with English defaults, tokens only. First consumer is career's app chrome (plan 16 P3b); study adopts its ProfileDialog parity later.

## 0.44.0

### Minor Changes

- [`46be477`](https://github.com/neuronection/assistant-ui/commit/46be477fe8657eeffd156bcf332272ffc4f98901) Thanks [@constLiakos](https://github.com/constLiakos)! - `chat-hitl` gains a presentational `density: 'compact' | 'full'` prop on `HitlProposalCard`, `FieldDiff` and `FieldSummary` (default `full`, so existing consumers are unchanged). Compact density caps the visible rows behind a "Show all N fields" expander (`CappedRows`, never a silent truncation) and shrinks long-text diff/summary bodies; full density renders everything. Lets space-constrained chat surfaces (bubble/docked) stay scannable while wide surfaces and preview modals show the complete proposal.

### Patch Changes

- [`8ea6dbd`](https://github.com/neuronection/assistant-ui/commit/8ea6dbd155d10b4a745b965c4f677363175df485) Thanks [@constLiakos](https://github.com/constLiakos)! - Fix chat-transcript stick-to-bottom fighting the reader on fast streams: upward scroll intent (wheel-up, touch drag up, scroll-up keys) now cancels the follow synchronously and any upward scroll event breaks it, so a partial scroll-up inside `scrollThresholdPx` no longer gets re-pinned to the bottom before the user finished reading; scrolling back to the bottom (or the jump pill) re-arms the follow

- [`c582841`](https://github.com/neuronection/assistant-ui/commit/c582841d73df90ff41948185cc0524857398b2aa) Thanks [@constLiakos](https://github.com/constLiakos)! - `DetailValue` panes grow with content instead of cropping: the pairs rows, value chips and the preformatted fallback moved from `max-h-40` to `max-h-96`, so a tool response or trace payload is readable in full without scrolling past a cut-off stub.

## 0.43.0

### Minor Changes

- [`7ab64aa`](https://github.com/neuronection/assistant-ui/commit/7ab64aab3596488684a489eab109ed1b56041552) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the fourth family member everywhere: new `DesktopMark` logo (exported
  from the root and `@neuronection/assistant-ui/logo`), `FamilyApp` widened
  with `'desktop'` (usable as `AboutPanel`'s `familyCurrent` and
  `FamilyBadge`'s `current`), and the default `FamilyBadge` member grid now
  lists Desktop Assistant — four cards in a 2×2 responsive grid
  (`sm:grid-cols-2`, was `sm:grid-cols-3`).

## 0.42.0

### Minor Changes

- [`3d1dae1`](https://github.com/neuronection/assistant-ui/commit/3d1dae182cb2818cdf04fcd8d98fb0a2f68a07f5) Thanks [@constLiakos](https://github.com/constLiakos)! - chat-hitl: structured collection diff rows, preview slot, reverted status

  `FieldDiff`/`FieldSummary` render structured collection values (lists of
  plain objects — plan 99's skills/achievements/links rows) as chip rows
  with the entry's label + role/level suffix; scalar strings and string
  arrays render exactly as before. `HitlProposalCard` gains an optional
  `onPreview?: () => void` slot (ADR-006 tier 3 — the library owns the
  button + a11y, the app owns what a preview is) shown on pending and
  approved/reverted cards, and the terminal `reverted` status variant for
  undone approved cards (plan 99). New stories: `Reverted`, `PreviewSlot`.

## 0.41.0

### Minor Changes

- [`4093020`](https://github.com/neuronection/assistant-ui/commit/409302063427554803dcc548034811f1c3e16bc9) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `ModalBody` to the `Modal` compound: a padded body region (`px-6 pb-6`,
  mergable via className, `data-as="modal-body"`) that sits between
  `ModalHeader` (`p-6 pb-4`) and `ModalFooter` (`p-6 pt-0`). The modal layout
  now owns its full spacing — consumers no longer hand-roll `px-6 pb-6`
  wrappers on the content between header and footer (this was the de-facto
  pattern in every family app, and `FormModal` already used it internally).
  Story + docs + tests updated; no visual regression in existing usage.

- [`cfcf89a`](https://github.com/neuronection/assistant-ui/commit/cfcf89a0b4e8aed583432ceec992bdeff7351b18) Thanks [@constLiakos](https://github.com/constLiakos)! - Refresh the default elevation tokens to softer two-layer ambient+key shadows
  (`--as-shadow-1..3` — lower alpha, wider ambient spread: a calmer "floating
  surface" feel) and deepen `--as-success` from oklch(0.62 0.15 152) to
  oklch(0.55 0.15 152) so white `--as-success-fg` text meets WCAG AA (4.51:1,
  was 3.41:1). A new automated contrast gate (`tests/tokens-contrast.test.ts`)
  converts the light `:root` tokens OKLCH → sRGB → WCAG relative luminance and
  asserts every fg/background text pair stays at 4.5:1 or better, so future
  token edits cannot silently regress accessibility. Components consume the
  tokens — no API changes; apps that re-map these tokens in their own
  `theme.css` are unaffected until they adopt the new defaults.

## 0.40.0

### Minor Changes

- [`e6f84bd`](https://github.com/neuronection/assistant-ui/commit/e6f84bd1923274c96e719c2cef7338aec686afe7) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatToolsCatalog: optional `badge` chip on catalog entries (`{ label, tone?: 'info' | 'warning' }`) rendered beside the tool name — lets apps mark non-callable HITL capability rows distinctly from callable tools (family ADR-0015; warning tone mirrors the HitlProposalCard accent tokens).

## 0.39.0

### Minor Changes

- [`43789ef`](https://github.com/neuronection/assistant-ui/commit/43789ef2dd13a1a24d4f1b749d3a4c20c9e4aaf4) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the `hover-card` module: `HoverCard` (Radix root wrapper with 150/100 ms
  open/close grace defaults and the controlled-first `open`/`onOpenChange`
  contract), `HoverCardTrigger` (focusable — the card opens from keyboard focus
  alone), `HoverCardContent` (`data-as="hover-card"`, tokened surface, `w-72`
  default width) and `HoverCardPortal`. Escape/blur close; styling rides
  `--as-*` tokens only.

### Patch Changes

- [`5b7da2d`](https://github.com/neuronection/assistant-ui/commit/5b7da2dfc273b9cd6663757f447cda55e323dd19) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatComposer: make the `data-multiline` row hook hysteretic — once set it stays until the draft clears. Apps that restructure the row off the flag (e.g. desktop-assistant's footer wrap) change the textarea's width between states, and a flag re-measured at the new width fed back into itself, flipping the layout on every keystroke near the wrap threshold.

## 0.38.0

### Minor Changes

- [`4e0edfe`](https://github.com/neuronection/assistant-ui/commit/4e0edfe645bcde037c9070cfbc2f4218b8b86c09) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the `skeleton` module: `Skeleton` (one block) and `SkeletonText` (a stack
  of text lines) loading placeholders with a `--as-*` token shimmer that sweeps
  via CSS `background-position` (no transforms, radius/circle safe) and disables
  to static muted blocks under `prefers-reduced-motion`. Both primitives are
  `aria-hidden` decorations; the docs pin the container pattern — the app-owned
  loading region carries `aria-busy` while placeholders show.

### Patch Changes

- [`6541949`](https://github.com/neuronection/assistant-ui/commit/65419493f8175f3c8ca0e060ab21ae3bb68faa08) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatComposer: fix multiline auto-grow clipping the first line. The grow
  height now adds a 1px slack over the (browser-rounded-down) scrollHeight
  so fractional line-heights (e.g. `text-sm leading-relaxed` = 22.75px)
  no longer leave the box short and let the caret scroll the first line
  out of a hidden-overflow textarea; an under-cap box also pins
  `scrollTop` to 0. The JS cap now mirrors the CSS box — a `max-h-*`
  class on the textarea wins over `maxRows * 22`, so the two could never
  disagree and hide lines silently.

## 0.37.0

### Minor Changes

- [#48](https://github.com/neuronection/assistant-ui/pull/48) [`89e9608`](https://github.com/neuronection/assistant-ui/commit/89e9608083339c6962011ad2f5ba796ebf8ddc5f) Thanks [@constLiakos](https://github.com/constLiakos)! - feat(settings-shell): respond to the shell's own width instead of the
  viewport. The 1+3 rail grid now switches via a container query: below 48rem
  of shell width (small windows, phones, or a docked side panel squeezing the
  page column) the section rail collapses to a wrapping chip row with the
  header and descriptions hidden; at or above it the classic sticky rail with
  descriptions renders. Adds `data-as` layout hooks (`settings-shell-body`,
  `-nav`, `-navbox`, `-navheader`, `-navitem`, `-navicon`, `-navdesc`,
  `-navtrailing`, `-content`); browsers without container-query support get
  the narrow layout.

## 0.36.2

### Patch Changes

- [`c945e00`](https://github.com/neuronection/assistant-ui/commit/c945e00cd9f897936135040a0c36e28fbfcbee67) Thanks [@constLiakos](https://github.com/constLiakos)! - fix(tooltip): `InfoTooltip` hover mode renders its own `TooltipProvider`,
  so it works standalone — previously it threw
  "`Tooltip` must be used within `TooltipProvider`" in any tree without an
  app-level provider (hit in health-assistant's biomarker detail page).
  The tooltip.md minimal example now includes the provider too.

## 0.36.1

### Patch Changes

- [`84a2648`](https://github.com/neuronection/assistant-ui/commit/84a2648d1f96e9d17996da2b98b2517f015489b3) Thanks [@constLiakos](https://github.com/constLiakos)! - feat(chat): session-list titles wrap to two lines before ellipsising
  (`ChatSessionList`), and chat bubbles use `--as-radius` (soft rounded
  rectangle with the small tail corner) instead of `--as-radius-lg`, which
  turned one-line messages into capsules.

## 0.36.0

### Minor Changes

- [`ac43245`](https://github.com/neuronection/assistant-ui/commit/ac43245ab6adb09d4269ef98425bbc5a92a64542) Thanks [@constLiakos](https://github.com/constLiakos)! - feat(segmented-tabs): new `SegmentedTabs` component — a pill-style
  segmented control with a raised sliding thumb for compact tab switching
  (inspector panels, view/filter switches). Full ARIA tabs semantics:
  roving `tabIndex`, automatic activation on Arrow/Home/End (wrap-around,
  skips disabled items), `aria-selected`, decorative thumb. Tokens-only
  styling with `data-as="segmented-tabs"`; thumb motion respects
  `prefers-reduced-motion`. First consumer: career-assistant CV builder
  inspector.

## 0.35.0

### Minor Changes

- [`f7ca5a3`](https://github.com/neuronection/assistant-ui/commit/f7ca5a311d30988b92d19ffa1022ec4d8aefa67d) Thanks [@constLiakos](https://github.com/constLiakos)! - feat(chat-hitl): create-mode summaries on `HitlProposalCard` — a new
  optional `action` prop (`create | update | delete`) swaps the before→after
  diff for a clean item summary (`FieldSummary`) on create proposals:
  empty fields are skipped, fields render as label/value rows and long
  text as a plain prose block (no red/green TextDiffView — there is no
  before-state to diff against). Update/delete cards keep the classic
  diff; the prop defaults to undefined for full backwards compatibility.
  First consumer: career-assistant chat HITL cards.

## 0.34.0

### Minor Changes

- [`6031a24`](https://github.com/neuronection/assistant-ui/commit/6031a24becf50833f9453ebba5e4c31bb841049f) Thanks [@constLiakos](https://github.com/constLiakos)! - feat(chat-hitl): human-in-the-loop proposal card module —
  `HitlProposalCard` renders a persisted mutation the user resolves:
  field-level before/after diffs (`FieldDiff`, long text through
  `TextDiffView`), Approve/Reject actions with an armed two-step confirm
  for destructive ops, and pending/approved/rejected/conflict/expired
  states. Presentational + controlled (status is a prop, resolve is an
  event) so proposing surfaces keep transport app-side. First consumer:
  career-assistant plan 77 (chatbot profile editing).

## 0.33.2

### Patch Changes

- [`4e5a37a`](https://github.com/neuronection/assistant-ui/commit/4e5a37a81587b97a814612bd5a777945aa1b15da) Thanks [@constLiakos](https://github.com/constLiakos)! - fix(packaging): build the full d.ts shard range in `build:dts` — the committed
  script stopped at `DTS_SHARD=4` while the shard map yields 6 shards, so the
  last shard (wizard, view-toggle) never emitted its `dist/*.d.ts`; every
  published tarball since the shard split shipped a broken exports map that made
  `tsc` fail on apps importing `@neuronection/assistant-ui/wizard`
  ("Could not find a declaration file for module"). Build all six shards; a
  fresh `pnpm build && npm pack` now contains all 87 d.ts files.

## 0.33.1

### Patch Changes

- [`0aafada`](https://github.com/neuronection/assistant-ui/commit/0aafada8a581d396e1c953d7804bcca1aeff9081) Thanks [@constLiakos](https://github.com/constLiakos)! - Fix React ref warning in `Combobox`/`ComboboxMulti`: `ComboboxPanel` is now a
  forwardRef component (ref forwarded to the Radix `Popover.Content`), so the
  `Popover.Portal` slot can attach refs without the
  "Function components cannot be given refs" console warning.

## 0.33.0

### Minor Changes

- [`15755b0`](https://github.com/neuronection/assistant-ui/commit/15755b0fa23ba00727e25b6e120e9cf16047efcb) Thanks [@constLiakos](https://github.com/constLiakos)! - New `@neuronection/assistant-ui/flow-trace` subpath: `FlowTraceCard` renders a
  run ledger over the library-owned `FlowTrace` schema — outcome badge + simulated
  badge for mock-provider rows, the stage timeline, a per-call LLM ledger table
  (task, stage, provider+model, tokens in/out, latency, prompt version, status)
  and the applied/rejected ops list — while `FlowTelemetryStrip` renders the
  compact `calls · tokens in/out · edits` live telemetry counters for the polling
  progress card. Purely presentational (ADR-006): apps map their run data onto
  the schema.

### Patch Changes

- [`7f180ea`](https://github.com/neuronection/assistant-ui/commit/7f180ea0c3baaa8d6ac209047e322c3cf14408a5) Thanks [@constLiakos](https://github.com/constLiakos)! - `ChatToolCard` and `ChatTraceTimeline` detail blocks render JSON
  arguments/results as a **parsed, structured pane** instead of raw JSON text —
  new shared `DetailValue`: objects render as `key: value` rows, arrays as value
  chips, non-JSON payloads stay preformatted text. Also widens the trace-timeline
  row label column (`w-16` → `w-24`) so tool names are not cropped, with the
  detail region indent following the bar alignment.

## 0.32.0

### Minor Changes

- [`2cd79f9`](https://github.com/neuronection/assistant-ui/commit/2cd79f9167f931a8af75ef3c7b069e78235c15c2) Thanks [@constLiakos](https://github.com/constLiakos)! - New `@neuronection/assistant-ui/markdown-diff-view` subpath: `MarkdownDiffView`
  renders a side-by-side **formatted** markdown diff — blocks are compared at the
  markdown-block level (fenced code and `$$` display-math spans stay intact) and
  render through the `chat-markdown` surface, so headings, KaTeX math, tables and
  diagrams appear rendered instead of as source; unchanged blocks render once
  full-width, changed blocks pair side-by-side with add/del tints, plus change
  navigation and unchanged-block folds. `computeUnitDiff` (unit-array diff over
  the existing engine) and `splitMarkdownBlocks` are exported alongside.

## 0.31.0

### Minor Changes

- [`f25f3ef`](https://github.com/neuronection/assistant-ui/commit/f25f3ef0d22d72fb09918af1e050ffe28d53e71a) Thanks [@constLiakos](https://github.com/constLiakos)! - ProviderForm gains a controlled preset-catalog select (`presets`,
  `presetKey`, `onPresetChange`, `presetLabel`, `customPresetLabel` +
  `ProviderPresetOption` and `CUSTOM_PRESET_KEY` exports) so both family apps
  render the same provider catalog picker; the catalog data itself stays
  app-side (ADR-006). New `@neuronection/assistant-ui/countries` subpath
  exports the shared ISO country list (`COUNTRIES`, `CountryOption`,
  `getCountryFlag`) for data-residency pickers.

## 0.30.0

### Minor Changes

- [`815aecb`](https://github.com/neuronection/assistant-ui/commit/815aecbbbde173d2b569a2552d1773d7eaca84c2) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatComposer: the input row now exposes styling hooks —
  `data-as="chat-composer-row"` plus a `data-multiline` attribute that is
  present whenever the auto-growing textarea renders more than one line
  (measured in the same layout pass as the auto-grow height). Layout stays
  unchanged by default; apps opt in via the hook (first consumer:
  desktop-assistant wraps the toolbars into a footer row under the
  full-width textarea once a draft is multiline).

- [`068b817`](https://github.com/neuronection/assistant-ui/commit/068b8174e2701a20d9b4beae411127cbaf0f826c) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatLauncher: new `showClose` prop (default `true`). Set it to `false`
  when the panel body renders its own header actions — the overlaid
  close button pinned to the panel's top-right corner intercepted clicks
  meant for top-right header buttons (career's bubble panel: the
  "New chat" action was unclickable with a mouse). Compose the close
  into the header actions via `onOpenChange(false)` instead.

## 0.29.1

### Patch Changes

- [`6c8882c`](https://github.com/neuronection/assistant-ui/commit/6c8882cfc951a167b728b3977b5e1cffdda87a0b) Thanks [@constLiakos](https://github.com/constLiakos)! - fix(a11y): ChatSessionList and ChatToolsCatalog no longer render their empty/no-matches `<p>` states as children of `role="list"` (aria-required-children, critical — a list expects listitem children). The `role="list"` container now renders only when there are items to show; empty and no-results states render standalone with unchanged copy and styling. Found by desktop-assistant's new exclusion-free axe scans of the chat desktop window; regression axe tests for both components and a SessionListEmpty Ladle story added.

## 0.29.0

### Minor Changes

- [`e73579a`](https://github.com/neuronection/assistant-ui/commit/e73579ad0ab9795e7111a309d852b6042f2f5c2f) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatTraceTimeline: full tool-call observability. `ChatTraceTimelineEntry`
  gains optional `status` (`'ok' | 'error'` — renders a status dot after
  the duration), `args` and `response` (pretty-printed strings) — `tool`
  rows with `args`/`response` render a labelled, expandable detail region
  (`Arguments` / `Response` blocks, `chat-trace-detail-toggle` button +
  `chat-trace-detail` region, accessible name `"<tool> details"`). Labels
  gain `arguments`, `response`, `details`. All fields optional — existing
  usage renders unchanged.

### Patch Changes

- [`5f06c3e`](https://github.com/neuronection/assistant-ui/commit/5f06c3e7fd9ca2cf419ad7dc5b79148edff4022d) Thanks [@constLiakos](https://github.com/constLiakos)! - fix(chat-tools-catalog): sentence-length scope values can no longer break the header row — the scope chip is capped at 40% of the row width with an ellipsis and exposes the full text via a native `title` tooltip, and the name/title slot wraps (`break-words`) instead of painting over the chip and chevron. Docs page, accessibility row, LongScopeAndName story, and a regression test added.

- [`732f29e`](https://github.com/neuronection/assistant-ui/commit/732f29e91edad217b7aa47edcdbd20ead7af75cc) Thanks [@constLiakos](https://github.com/constLiakos)! - fix(build): un-block the release gate — `pnpm build` no longer dies with `ERR_WORKER_OUT_OF_MEMORY` in tsup's dts worker (CI's 7 GB runner and memory-capped machines both hit it once the entry count reached ~80). Declaration emission now runs as sequential `dts: { only: true }` shards (`build:dts`, one tsup invocation + one dts worker each, `DTS_SHARD=0..N` over `tsup.dts.config.ts`, ~10 entries per shard) instead of one worker accumulating all 80 entries; JS output still builds as a single config, so chunk sharing is unchanged. tsup is `pnpm patch`ed to give the dts worker an explicit 3 GB heap (`resourceLimits.maxOldGenerationSizeMb`, overridable via `TSUP_DTS_WORKER_HEAP_MB`) because tsup spawns it without limits and Node sizes the default from total RAM, not cgroup/runner limits. Verified end-to-end under a 7 GB memory cap.

- [`487a853`](https://github.com/neuronection/assistant-ui/commit/487a853ded7d93440851392d00acafcba157da31) Thanks [@constLiakos](https://github.com/constLiakos)! - Fix the `./upload-dropzone` subpath export: the module shipped in the main barrel and was listed in the package `exports` map, but had no tsup entry, so `dist/upload-dropzone.*` was never built and subpath imports failed to resolve in consumer apps. Career-assistant imports it from the main barrel until the next release.

## 0.28.1

### Patch Changes

- [`f8e2630`](https://github.com/neuronection/assistant-ui/commit/f8e2630813411504a9712c32a155ca5588ab003e) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatPanel: the header row is now landmark-free — it renders as
  `div[data-as="chat-panel-header"]` instead of a bare `<header>`, which
  browsers map to a `banner` landmark. Panels embedded inside an app-level
  `main`/region landmark (the desktop-assistant bubble launcher and any
  app that wraps the host in its page landmark) no longer trigger axe's
  `landmark-banner-is-top-level`; the row keeps its styling contract via
  the new `data-as` hook. This makes the implementation match the
  documented contract (the chat-panel page already promised a plain
  landmark-free row).

## 0.28.0

### Minor Changes

- [`a4ca11f`](https://github.com/neuronection/assistant-ui/commit/a4ca11f4789cb49d11b42598fe001e55ab03f8b9) Thanks [@constLiakos](https://github.com/constLiakos)! - New `chat-trace-timeline` module: `ChatTraceTimeline` — a collapsible
  per-turn trace attached to assistant replies (study's `TraceTimeline`,
  generalized). Collapsed: total duration · tool count · model. Expanded:
  duration-proportional bars for flow phases and tool calls, total/token
  row, and a raw-reasoning disclosure. Pure presentational — trace data
  is mapped to `entries` app-side (study adopts it directly; career feeds
  it from persisted `metadata_json`).

## 0.27.0

### Minor Changes

- [`8d707aa`](https://github.com/neuronection/assistant-ui/commit/8d707aa237863fc578eb323b79bce9c1818aae6c) Thanks [@constLiakos](https://github.com/constLiakos)! - New `chat-export` module: `buildChatMarkdown` (conversation → Markdown
  with bold or heading role styles and app-supplied blockquote
  annotations), `chatExportFileName` (slugged `.md` name) and
  `downloadChatMarkdown` (blob download). Career's and study's local
  export builders, generalized as a pure utility.

- [`8d707aa`](https://github.com/neuronection/assistant-ui/commit/8d707aa237863fc578eb323b79bce9c1818aae6c) Thanks [@constLiakos](https://github.com/constLiakos)! - New `chat-history-button` module: `ChatHistoryButton` — a labelled
  history popover for chat headers (career's `HistoryButton` + study's
  ChatPanel history popover, generalized). Owns the panel sizing, an
  `onOpen` refresh hook and the close-on-pick wiring via a `close`
  render-prop; the session list itself stays app-side
  `ChatSessionList` glue.

- [`8d707aa`](https://github.com/neuronection/assistant-ui/commit/8d707aa237863fc578eb323b79bce9c1818aae6c) Thanks [@constLiakos](https://github.com/constLiakos)! - New `chat-tools-catalog` module: `ChatToolsCatalog` renders the catalog of
  tools an assistant can use — searchable disclosure cards with tool name,
  human title, scope chip, description, argument list (name/type/required/
  description), example payload and response shape. Presentational and
  controlled-external: data in via `tools`, fetching and the modal shell
  stay app-side (study's `ToolsDialog` body and career's `/ai/tools`
  surface, generalized).

- [`8d707aa`](https://github.com/neuronection/assistant-ui/commit/8d707aa237863fc578eb323b79bce9c1818aae6c) Thanks [@constLiakos](https://github.com/constLiakos)! - New `chat-trace-meta` module: `ChatTraceMeta` — compact
  `model · duration · N tools` turn-trace badges under an assistant reply
  (career's `TraceMeta`, generalized). Renders nothing without data;
  parsing `metadata_json` stays app-side.

## 0.26.0

### Minor Changes

- [`e2279ae`](https://github.com/neuronection/assistant-ui/commit/e2279ae29c73565770cc09decf830d6b725b9101) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatPanel `page` variant is now a full-bleed shell: the host no longer centers
  itself with `mx-auto max-w-3xl` — header, banner and composer bar span the
  whole page and only the transcript region and the composer body sit in a
  centered `max-w-3xl` column. App pages hosting the page variant integrate with
  the surrounding route chrome (full-width header/dividers) instead of floating
  as a narrow centered card. Sidebar and bubble variants are unchanged.

### Patch Changes

- [`a1b3277`](https://github.com/neuronection/assistant-ui/commit/a1b3277c1902a76909fa3c9235de9fc20a57dfa6) Thanks [@constLiakos](https://github.com/constLiakos)! - `ChatDrawer` now forwards its `ref` to the drawer content element
  (`[data-as="chat-drawer"]`). The render function previously accepted no
  `ref` parameter, which triggered React's "forwardRef render functions
  accept exactly two parameters" development warning in every app using
  the drawer.

- [`f761728`](https://github.com/neuronection/assistant-ui/commit/f7617289a65ab829b7e7bed01411663bf82f0593) Thanks [@constLiakos](https://github.com/constLiakos)! - ChatMessage assistant bubbles use the `--as-muted` fill and drop the border
  (the user bubble keeps the `--as-primary` fill). The white bordered
  `--as-surface-raised` bubble read as a detached card against the family's
  soft-surface look — study's original style-source design was a borderless
  muted bubble, and that is now again what the family renders.

## 0.25.0

### Minor Changes

- [`102ef81`](https://github.com/neuronection/assistant-ui/commit/102ef81e08eb2f85bffcfed78195dd3143eeff8e) Thanks [@constLiakos](https://github.com/constLiakos)! - `ChatToolCard` gains a `renderResult?: (result: string) => ReactNode`
  slot (family plan 12 L2): apps can render per-tool result views (quiz
  previews, state confirmations, domain links) in place of the default
  serialized `<pre>` pane. The card is expandable when only the slot is
  provided (tools with no serialized output); default behavior is
  unchanged when the slot is absent.

- [`4952849`](https://github.com/neuronection/assistant-ui/commit/4952849151e8e0d922fc95204da0042229fb9abe) Thanks [@constLiakos](https://github.com/constLiakos)! - New `chat-turn-status` module: live pre-text turn status generalizing
  study's `TurnTraceStatus` + `ThinkingDots` (family plan 12 L1). Animated
  dots + phase label in a labelled `role="status"` region, optional elapsed
  timer (`startedAt`, 100 ms tick, tabular-nums), `row`/`card` variants,
  dots disabled under `prefers-reduced-motion`.

## 0.24.0

### Minor Changes

- [`b926d22`](https://github.com/neuronection/assistant-ui/commit/b926d224031f657cdc281afac838cec0268573b6) Thanks [@constLiakos](https://github.com/constLiakos)! - chat bubbles (plan 11 L3): `ChatMessage` — the family chat bubble with
  role alignment, hover+focus action row (copy/edit/regenerate + app
  extras), OpenWebUI-style `‹ n/N ›` variant switcher, inline
  edit-and-resend (`ChatMessageEditor`: Cmd/Ctrl+Enter saves, Escape
  cancels), reasoning and below-content slots, badge/chip/attachment rows,
  and accessible error + interrupted states; `ChatReasoning` — the
  collapsible thinking block that streams live reasoning deltas;
  `ChatToolCard` — inline tool-call observation with status, duration and
  expandable args/result panes.

- [`7bd487b`](https://github.com/neuronection/assistant-ui/commit/7bd487bca97d87a6d12d0b483f94a642df327a16) Thanks [@constLiakos](https://github.com/constLiakos)! - chat-composer (plan 11 L4): `ChatComposer` — the family chat input.
  Auto-growing IME-safe textarea (Enter sends, Shift+Enter newlines,
  composition never submits — a correctness gap in all three apps today),
  send/stop swap while a turn is in flight, toolbar slots for app
  attach/equation/dictation controls, attachment rail and suggestion strip
  slots, and drag-drop + paste file wiring behind `onAttachFiles`.

- [`062fca5`](https://github.com/neuronection/assistant-ui/commit/062fca561466dd9d2985fc2ea7a3d9e751e3cab9) Thanks [@constLiakos](https://github.com/constLiakos)! - chat-core — the headless core of the shared chat layer (plan local planning notes/11,
  ADR-0009): `useChatStream`, a transport-injected live-turn state machine
  (send → pending → streaming → done/error/interrupted) with coalesced
  text/reasoning deltas, tool-call observations, HITL interrupts (resumable)
  and a retryable watchdog; `liveTurnReducer`, the pure fixture-testable turn
  machine; `ChatMessageView`, the normalized message contract every chat
  renderer speaks; `ChatStreamEvent`, the family §5 vocabulary (+ `tool_call`
  observation event); and the branch-tree utilities behind OpenWebUI-style
  versioning (`buildBranchTree`, `linearTree`, `walkActivePath`,
  `activePathSet`, `variantInfo`). No fetching, stores or i18n — apps inject
  the transport (WS/SSE adapters ~50 lines), own sessions and persistence.

- [`1ab36a8`](https://github.com/neuronection/assistant-ui/commit/1ab36a820e526094ef2135fe539dead2fb8549ee) Thanks [@constLiakos](https://github.com/constLiakos)! - chat lists (plan 11 L5): `ChatTranscript` — the conversation list with
  `role="log"` semantics, polite screen-reader announcements on assistant
  turn completion (never per token), stick-to-bottom auto-scroll with a
  jump-to-latest pill, and optional dynamic-measurement virtualization for
  thousand-message threads; `ChatBranchTree` — the OpenWebUI-style branch
  rail (commit-graph rows, active-path dots, fork badges, full WAI-ARIA
  tree keyboard navigation) over the family branch-tree contract;
  `ChatSessionList` — fuzzy-searchable, date-grouped session list with
  opt-in rename/delete/export row actions.

- [`f27eba3`](https://github.com/neuronection/assistant-ui/commit/f27eba3731f370d8bb49b10c743c2c78aba0666f) Thanks [@constLiakos](https://github.com/constLiakos)! - chat-markdown — the family's read-only streaming markdown surface (plan 11
  L2): `MarkdownSurface` renders GFM tables, KaTeX math (error-tolerant
  while streaming), lazily-imported mermaid diagrams (strict security,
  code-block fallback), and copyable code blocks with language tags. Raw
  HTML never renders (model output is untrusted); URLs pass a safe default
  transform with an override for app schemes (mentions, citations). KaTeX
  CSS joins `styles.css` with fonts shipped in `dist/fonts`; base chat
  typography is scoped to `[data-as="chat-markdown"]` so it survives app
  preflight. First markdown/math/diagram dependencies in the package —
  isolated behind the `chat-markdown` subpath; apps that don't import it
  bundle nothing extra.

- [`2220f90`](https://github.com/neuronection/assistant-ui/commit/2220f9077ba1a85d9427e1b00ef02e6441f7ecb7) Thanks [@constLiakos](https://github.com/constLiakos)! - chat surface hosts (plan 11 L6): `ChatPanel` — the composed host behind
  the family's three chat shapes (`page` / `sidebar` / `bubble` variants,
  header/banner/transcript/composer/footer slots); `ChatDrawer` — the
  resizable sidepanel on Radix Dialog (focus trap, Escape, drag +
  keyboard resize on a `role="separator"` handle, full-screen below the
  breakpoint); `ChatLauncher` — the floating bubble (aria-expanded
  launcher, anchored non-modal panel, unread badge). One assembly, three
  surfaces — completing the shared chat layer's module set.

### Patch Changes

- [`6503f87`](https://github.com/neuronection/assistant-ui/commit/6503f8734ca9c21441eb7ffc2e7bbcaaabffa56e) Thanks [@constLiakos](https://github.com/constLiakos)! - SettingsShell: the responsive two-pane columns now live in component CSS
  (`[data-as='settings-shell']`, one column → four at `64rem`) instead of
  `grid-cols-1 lg:grid-cols-4` utilities. Host apps compile their own Tailwind
  utilities after the library stylesheet, so any app that generates an
  unconditional `.grid-cols-1` overrode the media-query rule and forced the
  section nav to stack on top of the content at every viewport width. The shell
  no longer carries collidable grid utilities, so the side-by-side layout holds
  regardless of app CSS; intentional `className` column overrides still win.

## 0.23.0

### Minor Changes

- [`9be7c37`](https://github.com/neuronection/assistant-ui/commit/9be7c37787b25b658ff01573d13b9c540a9e6c67) Thanks [@constLiakos](https://github.com/constLiakos)! - RichTextEditor becomes hostable by full apps: `extensions` is now a **full
  override** of the built-in `[StarterKit, Markdown]` set (apps declare their
  complete extension set), and three composition props land — `contentClassName`
  (merged onto the editable region), `onReady` (editor instance on create,
  `null` on destroy — the app handle for commands and event wiring), and
  `headingLevels` (one toggle per level; `labels.heading` is now
  `(level) => string`, default `Heading ${level}`). History buttons now reflect
  undo/redo availability and disable while there is nothing to undo/redo. Also
  fixes a spurious mount-time `onValueChange`: the editable-state effect no
  longer calls `setEditable` when it is already correct (tiptap v3 emits an
  update event from `setEditable`, which surfaced the parsed value back to the
  app on mount).

## 0.22.0

### Minor Changes

- [`7537028`](https://github.com/neuronection/assistant-ui/commit/75370281e944b43b295ff6a315ff4fb7112d471f) Thanks [@constLiakos](https://github.com/constLiakos)! - Combobox and ComboboxMulti gain `allowCreate` (+ optional `createLabel`):
  when the search term matches no option, an `Add "term"` row is offered
  (keyboard included) and picking it reports the raw trimmed term — for
  free-text entry into taxonomy-backed pickers.

- [`2b7e756`](https://github.com/neuronection/assistant-ui/commit/2b7e7566529af6e43528b63908ab590c04085864) Thanks [@constLiakos](https://github.com/constLiakos)! - RichTextEditor becomes hostable by full apps: `extensions` is now a **full
  override** of the built-in `[StarterKit, Markdown]` set (apps declare their
  complete extension set), and three composition props land — `contentClassName`
  (merged onto the editable region), `onReady` (editor instance on create,
  `null` on destroy — the app handle for commands and event wiring), and
  `headingLevels` (one toggle per level; `labels.heading` is now
  `(level) => string`, default `Heading ${level}`). History buttons now reflect
  undo/redo availability and disable while there is nothing to undo/redo.

## 0.21.0

### Minor Changes

- [`ead8dd8`](https://github.com/neuronection/assistant-ui/commit/ead8dd8297e1fe5b090fc1f92dead8d573a975c4) Thanks [@constLiakos](https://github.com/constLiakos)! - SettingsShell nav items accept an optional `trailing` node rendered at the
  row's trailing edge — for status dots, counts or badges next to the label.

## 0.20.0

### Minor Changes

- [`e973c82`](https://github.com/neuronection/assistant-ui/commit/e973c8242355efe8cf6748615d8638211274bc8f) Thanks [@constLiakos](https://github.com/constLiakos)! - New tier-2 "transport-injected hooks" modules: `dictation` (`useDictation` state machine + `DictationButton` + `DictationStrip` — the app injects `transcribe(blob)`, the library owns recording/timer/level/cancel UI) and `ai-text-transform` (`useAiTextTransform` — streaming transform state machine with delta coalescing, poll fallback, hard timeout and terminal-event guard; the app injects start/subscribe/cancel/poll closures). No fetching inside the library — ADR-006 holds.

- [`c00baa9`](https://github.com/neuronection/assistant-ui/commit/c00baa97d3c6446e624bd8b9da30af2eb3fbf743) Thanks [@constLiakos](https://github.com/constLiakos)! - New `rich-text-editor` module: controlled tiptap-based markdown editor with a configurable toolbar (groups + `toolbarExtra` app slot), label/icon props with English defaults, caret-preserving external sync, and a markdown round-trip contract. Adds `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/pm` and `tiptap-markdown` as dependencies.

- [`5d965d8`](https://github.com/neuronection/assistant-ui/commit/5d965d8425fe46f93da2ab24b52e36593fdbf965) Thanks [@constLiakos](https://github.com/constLiakos)! - New `text-diff-view` module: gitlens-style side-by-side diff view (line-level LCS diff with word-level intra-line highlighting, per-side line numbers, prev/next change navigation with active-block tint, expandable/re-collapsible unchanged-line folds, virtualized rows) plus exported `computeLineDiff` / `wordSegments` engine. Adds `@tanstack/react-virtual` as a dependency. Labels are props/callbacks with English defaults.

## 0.19.0

### Minor Changes

- [`f196345`](https://github.com/neuronection/assistant-ui/commit/f19634559278d1b33ba6e14884dba46ca0c405ed) Thanks [@constLiakos](https://github.com/constLiakos)! - AiActionsDropdown: split-button mode via `primaryAction` — the main segment runs the primary action directly, a chevron opens the panel with the remaining actions (primary excluded, name via `moreLabel`).

## 0.18.0

### Minor Changes

- [`f3f37bc`](https://github.com/neuronection/assistant-ui/commit/f3f37bc8ad65e3219e0d7997a786e8131c0de2c1) Thanks [@constLiakos](https://github.com/constLiakos)! - New `flow-status` module: `FlowStatusCard`, a presentational + controlled
  card for multi-step AI flows (per-node status, current-step emphasis,
  progress summary, error + `retryable`, controlled `onRetry`/`onCancel`/
  `onResume`, `detail` payload slot). Apps map the family event vocabulary
  (`flow_started`/`node_*`/`flow_failed`/`interrupt`) to props; the component
  never sees transports.

## 0.17.0

### Minor Changes

- [`6df699b`](https://github.com/neuronection/assistant-ui/commit/6df699b8070318b88a33ba124c7b9d2d90855241) Thanks [@constLiakos](https://github.com/constLiakos)! - SidebarNav: new `compact` prop — a denser layout for short viewports (tighter item padding, smaller icons/typography, slimmer list/pinned/footer regions, `data-as-compact` on the root). Presentational and controlled per ADR-006: the app owns the trigger (e.g. a `max-height` media query hook) and decides whether to hide its footer block in the same state. Composes with `collapsed`; keyboard traversal and the a11y contract are unchanged.

## 0.16.0

### Minor Changes

- [`d0d648b`](https://github.com/neuronection/assistant-ui/commit/d0d648b3a5142badd32de81fdd992fdff803127c) Thanks [@constLiakos](https://github.com/constLiakos)! - SidebarNav: add `secondaryItems` — flat nav items pinned below the scroll area, above `footer` (the Settings/About pattern). Pinned items share the main list's rendering, active state, collapsed-rail behavior and keyboard traversal order (arrows and Home/End cross between regions).

### Patch Changes

- [`d0d648b`](https://github.com/neuronection/assistant-ui/commit/d0d648b3a5142badd32de81fdd992fdff803127c) Thanks [@constLiakos](https://github.com/constLiakos)! - SponsorCard: compact redesign — the decorative primary glow blob, large icon chip and tinted highlight block are gone. The title is bolder with a small inline heart, the footnote renders as a plain second line under the description, and the highlighted channel is emphasized with a primary border and primary name instead of a filled background. The channel list is a responsive grid — one column below the `sm` viewport breakpoint, two above — with a new `columns` prop (`'auto'` default, `1`, `2`) for narrow surfaces like modals.

  FamilyBadge: the current app's card is now clickable to its own hub page (it was rendered as a non-interactive div; the ring and "Current app" badge still mark it).

- [`d0d648b`](https://github.com/neuronection/assistant-ui/commit/d0d648b3a5142badd32de81fdd992fdff803127c) Thanks [@constLiakos](https://github.com/constLiakos)! - SponsorCard: the highlighted channel renders as a soft primary tint (8–12% color-mix fill, primary-mix border, primary text/icon) instead of a solid primary block, with slightly tighter row padding — calmer, more modern hierarchy.

## 0.15.0

### Minor Changes

- [`e7a75e3`](https://github.com/neuronection/assistant-ui/commit/e7a75e3a3970e01f7bdcaf9060f54abe145d5a27) Thanks [@constLiakos](https://github.com/constLiakos)! - ChipInput: the typed draft now renders as a dashed pending chip
  (`data-pending` on the container while a draft exists) so it is visually
  explicit that each entry is its own separate item, and a new `hint` prop
  renders helper text below the field wired to the input via
  `aria-describedby` — use it to spell out the "press Enter or Add after each
  one" contract.

- [`163e5e4`](https://github.com/neuronection/assistant-ui/commit/163e5e4f13d5a097dea56727447fe7e1070e3395) Thanks [@constLiakos](https://github.com/constLiakos)! - ScaleSlider: modern track + thumb (filled progress, larger thumb, visible
  focus ring) via new `styles.css` range rules scoped to
  `[data-as='scale-slider']`; low/high labels are larger and readable
  (text-xs, medium weight, muted color) instead of 9px uppercase.

  ChipInput: new `addLabel` prop renders an explicit add button that commits
  the draft (disabled while empty, re-focuses the input) — makes the
  multi-entry affordance discoverable without keyboard knowledge.

- [`3826518`](https://github.com/neuronection/assistant-ui/commit/3826518fd86f03cbef56344bec9b34b2234086c9) Thanks [@constLiakos](https://github.com/constLiakos)! - New `SidebarNav` component: the family-standard vertical navigation panel
  (groups + section dividers, icons, badges, controlled `activeId`, optional
  collapsed icon rail with hover flyouts, header/footer slots). Fully
  presentational + controlled per ADR-006 — routing, role filtering and i18n
  stay app-side. Ships with keyboard-nav + axe assertions, Ladle stories and
  a docs page; adoption across the family apps is tracked in the nav
  primitives program (family ADR-0007).

- [`3df9ac1`](https://github.com/neuronection/assistant-ui/commit/3df9ac1dbc90079cf1910e34bd213f63e700688b) Thanks [@constLiakos](https://github.com/constLiakos)! - `SidebarNav`: top-level `NavItem` entries now accept `section` — a divider
  label rendered above the item (first occurrence only) so flat sidebars can
  group their entries visually without nested expand/collapse. Sections are
  ignored in the collapsed rail. (Career's sidebar adoption is the first
  consumer; matches the existing child-level `section` dividers.)

- [`3826518`](https://github.com/neuronection/assistant-ui/commit/3826518fd86f03cbef56344bec9b34b2234086c9) Thanks [@constLiakos](https://github.com/constLiakos)! - New `UserMenu` component: the family-standard user menu (avatar or
  initials-disc trigger with name/email, identity header in the panel, item
  model with `tone: 'danger'`, `pending`, and checkable items for
  theme/language toggles). Built on the `Menu` primitives; also adds
  `MenuCheckboxItem` (Radix checkbox menu item with an indicator) to the
  menu module. Health's hand-rolled header dropdown and career's plain
  sign-out button are the adoption targets (family ADR-0007 program).

## 0.14.0

### Minor Changes

- [`d94e5a8`](https://github.com/neuronection/assistant-ui/commit/d94e5a82e3ddaa67e7157a8775b42347b2a6ecdb) Thanks [@constLiakos](https://github.com/constLiakos)! - `ModelRegistry` gains an app-supplied extra-field slot and a per-row enable
  toggle. `extraFields` (`{ key, label, placeholder?, multiline? }[]`) renders
  app-declared fields inside the add/edit modal — e.g. health-assistant's model
  description — with the string values carried verbatim on
  `Model.extra`/`Draft.extra`/`Patch.extra` (included in a patch only when the
  user touched a field or the model already carried non-empty values).
  `onToggleEnabled(model, enabled)` renders a native per-row checkbox
  (`Enabled — <id>` accessible name, hidden for read-only providers) so apps can
  persist the model's enabled flag from the row itself. Note: the visual
  baseline for `model-registry--model-registry-story` needs a CI rebaseline.

- [`4401664`](https://github.com/neuronection/assistant-ui/commit/4401664b46b0a76a70fbca4711c31f5277913982) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentTask` gains `secondaryOnly` — renders ONLY the fallback picker
  line for that row (Fallback badge + picker + info + clear, no primary line)
  for tasks whose assignment itself is a fallback, e.g. an app's single global
  default model; the value round-trips via `secondaryValue`/`onAssignSecondary`.
  It implies `secondary`, so it works flat or inside a section without the
  section-level flag.

### Patch Changes

- [`2e1fe5a`](https://github.com/neuronection/assistant-ui/commit/2e1fe5a0383d810cb01ed1d40c13dea30a7b9292) Thanks [@constLiakos](https://github.com/constLiakos)! - `ConnectionTestRow` wraps long error messages (`whitespace-pre-wrap` +
  `break-words` instead of a single clipped line) so full provider API errors —
  e.g. OpenAI's multi-line 400 payloads — stay readable in app cards.

- [`6d6d6b4`](https://github.com/neuronection/assistant-ui/commit/6d6d6b4c4b8ea8fc73cfd1ff37956bbbe73e5aa2) Thanks [@constLiakos](https://github.com/constLiakos)! - `ModelRegistry` providers accept a `readOnly` flag: read-only providers render their model rows without the Edit/Remove controls and without the Add-model button — for org-managed providers the current user may not modify.

## 0.13.1

### Patch Changes

- [`aff5f8d`](https://github.com/neuronection/assistant-ui/commit/aff5f8df4834e704a0d329ed621a3fcac6df96ad) Thanks [@constLiakos](https://github.com/constLiakos)! - UX clarity from live testing: `ModelRegistry` gains `capsHint` (muted explainer under the capability chips in the catalog modal), and `TaskAssignmentPicker` renders a visible uppercase fallback marker before the secondary picker so the primary/fallback pair is self-explanatory.

- [`aff5f8d`](https://github.com/neuronection/assistant-ui/commit/aff5f8df4834e704a0d329ed621a3fcac6df96ad) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` marks the primary/fallback pickers with compact badges (`primaryLabel`, default "Primary"; the fallback uses `secondaryLabel`) and optional `primaryInfo`/`fallbackInfo` popups (via the library InfoButton) explaining when each is used.

- [`ab46892`](https://github.com/neuronection/assistant-ui/commit/ab468925f37d6bc4a56c91cff4541fab8f8ace22) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` defaults rows use a column layout: the Primary and Fallback badges act as column headers with their pickers aligned beneath (fixed widths keep the columns stuck across rows); override rows render a single unbadged picker; the task title block can no longer be squeezed out by the action columns.

- [`67fed2e`](https://github.com/neuronection/assistant-ui/commit/67fed2ea4a85b96c46cbdf524fcc7590ad7675f8) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` fallback rows get their own clear button (visible when a fallback is assigned) alongside the primary one — each row's X clears exactly its own assignment.

- [`77913e3`](https://github.com/neuronection/assistant-ui/commit/77913e369c260bad9370a1a93376d45efebb3305) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` info buttons are always visible and their popups open on click only — no hover-triggered description popups while moving across the rows.

- [`783ae31`](https://github.com/neuronection/assistant-ui/commit/783ae317463213a084ab95f8d558bf18d5d1af7f) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` defaults cards stack the pickers in rows instead of columns — the fallback picker sits on the first row, the primary picker (with the assignment clear button) on the second; override rows keep a single unbadged picker row.

## 0.13.0

### Minor Changes

- [`f684e2c`](https://github.com/neuronection/assistant-ui/commit/f684e2cece799d89c97de2b334315373e0dacbbf) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` row polish: every task tile falls back to a default `Cpu` icon, the duplicated "Model: provider / model" status line is removed (the row pickers show the selection themselves), the pickers no longer carry an internal clear button (the row-level X is the single remove affordance, vertically centered), accessible names are now just the task label, and `unassignedLabel`/`modelLabel` props are gone. New `@neuronection/assistant-ui/fuzzy` subpath exports `beautifyId` (display-name beautifier) alongside `fuzzyScore`/`searchScore`.

### Patch Changes

- [`f684e2c`](https://github.com/neuronection/assistant-ui/commit/f684e2cece799d89c97de2b334315373e0dacbbf) Thanks [@constLiakos](https://github.com/constLiakos)! - `Combobox`/`ModelPicker` gain `hideLabel` — keeps the accessible name derived from `label` while suppressing the visible label element, for surfaces where the surrounding component already titles the row (e.g. `TaskAssignmentPicker` rows).

## 0.12.1

### Patch Changes

- [`404c345`](https://github.com/neuronection/assistant-ui/commit/404c3453aadafcede9e34dc6bc43f8af68657dca) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentSection` gains an optional `description` rendered as a muted context line under the section label — lets apps carry the explanatory hint once per section instead of repeating it on every row.

## 0.12.0

### Minor Changes

- [`7f69a7d`](https://github.com/neuronection/assistant-ui/commit/7f69a7d8f373e3bf66293d5eb423a2ad7b8115b6) Thanks [@constLiakos](https://github.com/constLiakos)! - `ModelRegistry` moves model add/edit into a **catalog modal** (replacing the inline draft panel and always-visible catalog zone): the picker is a searchable, scrollable `ModelPicker` over the provider's live catalog with a manual-id escape hatch; the draft form gains a **reasoning-effort dropdown with a Custom… option** (free-text), plus **clearable temperature and max-tokens fields** (empty = unset, `null` in drafts/patches — apps persist them per model). Registered rows keep edit/delete; Add-all moves to the modal footer. New labels: `addTitle`, `editTitle`, `selectModelLabel`, `manualIdToggleLabel`, `customOptionLabel`, `temperatureLabel`, `maxTokensLabel`, `emptyProviderLabel`, `externalIdRequiredLabel`; removed: `browseLabel`, `configureLabel`, `addedLabel`, `capFilterLabel`, `unclassifiedLabel`, `manualAddLabel`, `externalIdLabel`, `reasoningEffortPlaceholder`.

- [`7f69a7d`](https://github.com/neuronection/assistant-ui/commit/7f69a7d8f373e3bf66293d5eb423a2ad7b8115b6) Thanks [@constLiakos](https://github.com/constLiakos)! - `ProviderForm` gains optional, flag-gated metadata fields — `showLocationKind` renders a Local/Cloud toggle (`locationKind`/`onLocationKindChange`, icon tile chips) and `showCountry` renders a country select (`country`/`onCountryChange`, app-supplied `countryOptions`). Both default off; apps adopt only what they model.

### Patch Changes

- [`7f69a7d`](https://github.com/neuronection/assistant-ui/commit/7f69a7d8f373e3bf66293d5eb423a2ad7b8115b6) Thanks [@constLiakos](https://github.com/constLiakos)! - `Combobox` search is resilient and accurate: the default filter now ranks matches (exact > substring > token subsequence > bounded typo) instead of plain substring filtering — misspelled queries (`gemni`, `gemeni`, `vicion`) still find their models, separator-agnostic subsequences work (`qwen vl` → `qwen2.5-vl:7b`), and unrelated queries return nothing. New `src/lib/fuzzy` exports `fuzzyScore`/`searchScore` for app reuse.

- [`7f69a7d`](https://github.com/neuronection/assistant-ui/commit/7f69a7d8f373e3bf66293d5eb423a2ad7b8115b6) Thanks [@constLiakos](https://github.com/constLiakos)! - The `Combobox` panel popover is now Radix-`modal` so its list scrolls with the mouse wheel inside dialogs — the dialog's scroll lock was swallowing wheel events on the portaled panel. Outside clicks still close the panel; behavior while closed is unchanged.

- [`7f69a7d`](https://github.com/neuronection/assistant-ui/commit/7f69a7d8f373e3bf66293d5eb423a2ad7b8115b6) Thanks [@constLiakos](https://github.com/constLiakos)! - Model-registry modal polish from live testing: the combobox panel re-enables `pointer-events` so catalogs scroll with the mouse inside dialogs (Radix Dialog blocks body-level pointer events on portaled panels); temperature/max-tokens fields use a dedicated number field with spinner chevrons at the far right (native spinners hidden) and an inline clear button; picking a catalog model auto-fills an editable display name (dashes/colons/dots → spaces, version dots preserved, acronym-aware title case — ports the health-assistant beautifier) unless the label was hand-edited.

## 0.11.0

### Minor Changes

- [`b69b713`](https://github.com/neuronection/assistant-ui/commit/b69b713f4a61887bf1ae1aee3c65f150f6e459e9) Thanks [@constLiakos](https://github.com/constLiakos)! - Model-registry family adopts the health-assistant settings design language, all on tokens: provider cards gain the chevron icon tile (primary-filled when expanded), tinted border + shadow on the open card, an entry fade, and an enabled/total count pill; `CapabilityDescriptor` gains `icon` and every chip/badge carries `data-as-cap` so apps can re-tint per capability; `TaskAssignmentTask` gains `icon` (leading tile). Behavior changes: the remote-catalog zone (search, capability filters, manual add, add-all, catalog rows) is collapsed behind a `browseLabel` trigger button (`aria-expanded`) instead of always visible, and the per-row enable checkbox is removed — apps filter the `models` prop themselves (disabled models re-enter via the catalog's normal add path). `enabledLabel` is gone; `tasks` is optional on `TaskAssignmentPicker`.

### Patch Changes

- [`4f9e9bb`](https://github.com/neuronection/assistant-ui/commit/4f9e9bb923ea09fb5f186312627b124779a0035f) Thanks [@constLiakos](https://github.com/constLiakos)! - `ModelRegistry` draft payloads always carry `reasoningEffort` (empty string when cleared) so apps can distinguish "unset" from "cleared" — previously clearing the field sent `undefined` and the stored value could never be removed.

- [`a93f657`](https://github.com/neuronection/assistant-ui/commit/a93f657ed7577bb347909e211c62a40a36fda87a) Thanks [@constLiakos](https://github.com/constLiakos)! - `ProviderForm` gains `hideBaseUrl` for provider types with a fixed endpoint (Google, Anthropic) — the base URL field is omitted instead of rendering an inert input.

- [`6d8c694`](https://github.com/neuronection/assistant-ui/commit/6d8c694ffdc5b1358d49cc2e596639fbab3818a2) Thanks [@constLiakos](https://github.com/constLiakos)! - `TaskAssignmentPicker` makes `tasks` optional — sections-only usage no longer needs an empty `tasks` array.

## 0.10.0

### Minor Changes

- [`e6a78cf`](https://github.com/neuronection/assistant-ui/commit/e6a78cfda0ccd3f8b4014e8d40f726803ae3c0e2) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the `model-registry` module and the AI-settings patterns it composes. `ModelRegistry` renders provider cards with registered model rows and the remote model catalog behind a two-stage add: quick-add with the app-provided cap guess, or an expandable draft panel where label, capabilities, and reasoning effort are editable before confirming — the same panel doubles as the inline editor, so apps can retire their separate edit dialogs. Adds `CapabilityChips` (controlled cap toggle group / badge display with `minSelected`), a `variant="inline"` + `meta` option on `ConnectionTestRow` for embedding in app provider cards, and v2 additions to `TaskAssignmentPicker`: `requires`-based capability filtering of the row catalog, `sections` grouping, per-task fallback (secondary) model assignment, and a `renderMeta` slot. `ModelPickerModel` gains an optional `capabilities: string[]`. All additions are backward compatible; flat `TaskAssignmentPicker` usage is unchanged.

- [`44d22a7`](https://github.com/neuronection/assistant-ui/commit/44d22a7d3c346d56e4a9c75ffb96c33f0d8ecc20) Thanks [@constLiakos](https://github.com/constLiakos)! - Add `SponsorCard` to the about module and a `sponsor` prop on `AboutPanel`. Channels are data-driven (`SponsorChannel[]`), so apps can start with Buy Me a Coffee (`https://buymeacoffee.com/neuronection`) and add future funding methods without API changes. Highlighted channels render as primary CTAs; per-channel `data-as-channel="<id>"` hooks allow app-side brand theming.

## 0.9.0

### Minor Changes

- [`71f029b`](https://github.com/neuronection/assistant-ui/commit/71f029b3193460db28293b811186a2f46516bf10) Thanks [@constLiakos](https://github.com/constLiakos)! - Add about module: a uniform family "about page" kit. `AboutPanel` composes hero (logo, name, tagline, version badge), creator/license/links cards, tech chips, a toned note (e.g. medical disclaimer), the `FamilyBadge` showcase and a version/copyright footer — all content via props so apps keep their i18n and data. `FamilyBadge` presents the Neuronection brand lockup (mark + wordmark), an open-source/self-hosted family blurb, a prominent hub CTA, and one tile per app (logo, name, tagline, links to its presentation page, GitHub and website where applicable) with the current app highlighted. Building blocks (`AboutCard`, `AboutLinkList`, `AboutNote`, `AboutFooterLine`, `FamilyBadge`, `TechChips`) are also exported individually.

- [`71f029b`](https://github.com/neuronection/assistant-ui/commit/71f029b3193460db28293b811186a2f46516bf10) Thanks [@constLiakos](https://github.com/constLiakos)! - Add logo module with inline brand marks for the Assistant family: `NeuronectionMark`, `NeuronectionWordmark`, `CareerMark`, `StudyMark`, `HealthMark`. All are theme-aware (`theme="light" | "dark"`, mirroring the hub artwork pairs), decorative and non-focusable by default, labeled via an optional `title` prop, sized via `size`, and use per-instance gradient ids so several marks can share a page. The wordmark also accepts `mono` for a `currentColor` fill. Brand artwork keeps its fixed fills as a deliberate exception to the semantic-token rule.

## 0.8.1

### Patch Changes

- [`0421e0e`](https://github.com/neuronection/assistant-ui/commit/0421e0e02ed994182ac3d2e79c23f786aff87b36) Thanks [@constLiakos](https://github.com/constLiakos)! - README: family showcase — neuronection.com, the three Assistant apps
  (career / study / health-assistant.io) front and center; complete component
  index incl. PanelModal, Textarea and the dark-mode / z-token theming notes.
  Docs: correct CSS import order in theming.md, TW3 translate-collision +
  z-index notes in adoption.md, positioning/z-index/audit-import rules in
  adding-a-component.md, AGENTS.md gotchas updated.

## 0.8.0

### Minor Changes

- [`8f92588`](https://github.com/neuronection/assistant-ui/commit/8f92588f6b294c8661fd56d57991c394a1ac9dc1) Thanks [@constLiakos](https://github.com/constLiakos)! - New `TimePicker` (+ standalone `TimePickerContent`): clock-face time picker
  with a 12h AM/PM UI over a 24-hour `HH:MM` value, editable HH:MM fields
  (typing 13–23 or 0 normalizes the period), keyboard-navigable dial, and
  default/unstyled trigger variants. New `TimeList`: chip-based editor for
  `HH:MM` lists with per-chip pickers, remove-on-hover and a max cap.
  Ported from health-assistant (i18n → label props, Radix popover, tokens).

### Patch Changes

- [`077def0`](https://github.com/neuronection/assistant-ui/commit/077def0835ab7d962b7dec04fd4e2cd26ff08bc3) Thanks [@constLiakos](https://github.com/constLiakos)! - `AiButton`: new `showLabel` (icon-only trigger), `closeOnSubmit`
  (auto-close after submit) and controlled `open`/`onOpenChange` props
  (close-on-success form-fill flows).

## 0.7.1

### Patch Changes

- [`904aa08`](https://github.com/neuronection/assistant-ui/commit/904aa083306facd19cf45c03be39ec459400a474) Thanks [@constLiakos](https://github.com/constLiakos)! - Fix modals rendering off-center (bottom-left, outside the viewport) on
  Tailwind 3 apps: overlay centering no longer uses `-translate-x/y-1/2`
  utilities. On a TW3 app those class names also resolve through the app's own
  stylesheet (transform-based), stacking a second translation on top of the
  library's (translate-property) one. `ModalContent`, `PanelModal` and the
  Wizard modal now center with `inset-0` + auto margins; small decorations use
  arbitrary `translate:` properties; the `as-zoom-in` keyframe no longer
  hardcodes a translate.

## 0.7.0

### Minor Changes

- [`8022462`](https://github.com/neuronection/assistant-ui/commit/80224625682e6f59b1d40e2622f4935a50494063) Thanks [@constLiakos](https://github.com/constLiakos)! - Phase-4 file-attachment surface (presentational; upload controllers stay
  app-side): `UploadDropzone` (block/row variants, drag events + file-picker
  results out via `onFiles`, optional folder picker, uploading state),
  `FileCard` (name/size/status/thumbnail, remove, include-in-processing
  toggle) and `FileQueue` (aggregate summary, drag-to-reorder intent via
  `onReorder(fromId, toId)`).

- [`58445ab`](https://github.com/neuronection/assistant-ui/commit/58445ab109ec5c9dce8073b04b9f780f11d8ad50) Thanks [@constLiakos](https://github.com/constLiakos)! - Phase-4 settings-trio blocks (part 2): `ModelPicker` (grouped, searchable
  provider → model combobox with capability chips) and
  `TaskAssignmentPicker` (task → model mapping rows with inline pickers and
  clear buttons). `ComboboxOption` gains an optional `badge` chip.

### Patch Changes

- [`6202ef0`](https://github.com/neuronection/assistant-ui/commit/6202ef0957e2edaaecdd9dce8aa8d25ca5d65344) Thanks [@constLiakos](https://github.com/constLiakos)! - Fix the package-root re-exports for `SettingsShell`, `ProviderForm` and
  `ConnectionTestRow` (missing from `index.d.ts` in 0.6.0 — the per-module
  entry points `/settings-shell`, `/provider-form`, `/connection-test-row`
  were unaffected).

## 0.6.0

### Minor Changes

- [`fc350c6`](https://github.com/neuronection/assistant-ui/commit/fc350c6a684eb85dd5ef18a73af5c0d1a368b315) Thanks [@constLiakos](https://github.com/constLiakos)! - New `AiMagicFill` (describe-in-words prompt modal over `FormModal`, with
  busy/error states — the app applies the extracted data) and a `Textarea`
  primitive with the same label/hint/error wiring as `Input`.

- [`048e70a`](https://github.com/neuronection/assistant-ui/commit/048e70abfcaa349b8e61193ac85961ca834ca8b1) Thanks [@constLiakos](https://github.com/constLiakos)! - Phase-4 settings-trio blocks (part 1): `SettingsShell` (controlled two-pane
  nav — router/store stay app-side), `ProviderForm` (name/base URL plus a
  **write-only** masked API-key field; keyring stays app-side, ADR-006) and
  `ConnectionTestRow` (idle/testing/ok/fail + latency presentation; the ping is
  app-side). `Input`'s `label`/`hint` now accept ReactNode.

## 0.5.0

### Minor Changes

- [`59c5f5a`](https://github.com/neuronection/assistant-ui/commit/59c5f5a545f230c88e11b056088bfbbf991dd5a8) Thanks [@constLiakos](https://github.com/constLiakos)! - Phase-4 assistant patterns: new `AiButton` (sparkles trigger + popover with
  suggestion chips, typed prompt, loading/error state and an `onResponse` render
  slot — the app owns the API call) and `AiActionsDropdown` (action list +
  optional custom prompt, `onAction`/`onPrompt` callbacks). `AiBadge` folds into
  the existing `Badge variant="ai"` instead of a new component; health's live
  task-monitor AIBadge stays app-side (store-coupled, ADR-006).

### Patch Changes

- [`8df2f7a`](https://github.com/neuronection/assistant-ui/commit/8df2f7ad0baee8649e73318857a2c9d9baa6354c) Thanks [@constLiakos](https://github.com/constLiakos)! - `ChipList`/`ChipVariant`: add an `info` variant (accent tint) — health's
  taxonomy chips use it.

- [`2b3da08`](https://github.com/neuronection/assistant-ui/commit/2b3da0894dc56fa6814a083ba0700692a0b70cfb) Thanks [@constLiakos](https://github.com/constLiakos)! - `Table`'s `emptyText` is opt-in now: an empty table renders no filler row
  unless `emptyText` is provided (health-assistant shows nothing for empty
  tables; pass `emptyText` to keep the previous default-row behavior).

- [`8cce666`](https://github.com/neuronection/assistant-ui/commit/8cce666585b7a7cb4553c1c34e359d9fdaaa3c82) Thanks [@constLiakos](https://github.com/constLiakos)! - Overlay stacking is token-driven: new `--as-z-modal` and `--as-z-popover`
  (default 50, see `tokens.css`) replace the hardcoded `z-50` on modal,
  popover, menu, combobox, tooltip and wizard surfaces. Apps with high-z chrome
  (health's sidebar at z-950) raise them in `theme.css`. Also: for Tailwind 3
  apps, import `styles.css` **before** the app's own CSS so app variant
  utilities (`lg:relative` vs a library `.fixed`) win the cascade.

## 0.4.0

### Minor Changes

- [`5b2ff4c`](https://github.com/neuronection/assistant-ui/commit/5b2ff4cc6304c90fa8b15497fd554fd0a14ced21) Thanks [@constLiakos](https://github.com/constLiakos)! - Phase-3 groundwork for health-assistant adoption: `FormModal` gains
  `headerActions`, `onReject`/`rejectLabel`, `hideFooter` and `bodyClassName`
  (health's HITL flows need them); new `CopyButton` (clipboard with legacy
  fallback, copied state, `onCopied`/`onCopyError` callbacks — apps own
  toasts/i18n) and `Breadcrumbs` (router-free: `linkComponent` prop for SPA
  links); `themes/health.css` now matches health's real blue-600 accent with a
  `.dark` token block for its class-based dark mode. New `PanelModal`:
  header (icon/title/actions/close) + scrollable body + sticky footer,
  full-screen on mobile — the shared shape both career and health used as
  their hand-rolled `Modal`. `DatePicker` gains `variant="unstyled"` for
  inline dense usage.

## 0.3.0

### Minor Changes

- [`e8a56d3`](https://github.com/neuronection/assistant-ui/commit/e8a56d33427fc2e8e03784fe7959037f24efb95a) Thanks [@constLiakos](https://github.com/constLiakos)! - Add the six components career-assistant's Phase-2 adoption needs, all shared
  with health-assistant (catalog T1): `ChipInput`, `ChipList` (superset with
  variants + clickable chips), `Table` (tokenized, with empty state), `RangeBar`
  (with optional `label`/`valueLabel`), `ScaleSlider` (+ `scaleColorForValue`),
  and `DatePicker` (Radix popover calendar with days/months/years views, min/max,
  allowClear, and a roving-tabindex arrow-key day grid — an a11y upgrade over
  both app copies). New dependency: `date-fns`.

### Patch Changes

- [`e5252f2`](https://github.com/neuronection/assistant-ui/commit/e5252f26d6f8732a2f5ba4a3fe849b4df50b30c2) Thanks [@constLiakos](https://github.com/constLiakos)! - Ship CHANGELOG.md inside the published package so consuming apps (and their agents) can read what changed without visiting GitHub.

## 0.2.0

### Minor Changes

- [`ec2a8bf`](https://github.com/neuronection/assistant-ui/commit/ec2a8bf7d49bb96435990e9b8cca4d74fc31748b) Thanks [@constLiakos](https://github.com/constLiakos)! - Phase 1: 16 new modules for study-assistant full adoption

  - PopoverButton: self-contained trigger+panel popover on Radix (hover-open, lazy children, closeSignal, controlled mode)
  - InfoButton + FieldLabel: info affordances with popover help
  - Menu: Radix DropdownMenu primitives (Menu, MenuItem, MenuContent…) + items-driven ActionMenu
  - ContextMenu: coordinate-anchored menu with full Radix keyboard/typeahead semantics
  - Combobox + ComboboxMulti: WAI-ARIA listbox pattern, grouping, async mode (onSearchChange + loading), multi-select, clearable
  - FormModal: form-in-modal shell (submit/cancel/busy/disabled) on Modal primitives
  - Wizard + Stepper: wizard state machine with per-step validation gates, modal and drawer variants; dots/labels steppers
  - Ported from study-assistant ui/: CheckIndicator, SearchInput, ExpandableSearch, SelectionBar, ViewToggle, ErrorBanner, UndoNotice, Marquee (useMarquee/MarqueeBand/MarqueeSurface)

  All components: forwardRef where DOM-emitting, semantic --as-\* tokens only, data-as hooks, English-default label props, keyboard-nav + axe tests.

## 0.1.0

### Minor Changes

- [`a211003`](https://github.com/neuronection/assistant-ui/commit/a211003348a5248f65a7995806500325408b6f92) Thanks [@constLiakos](https://github.com/constLiakos)! - Initial release (Phase 0): Button, Badge, Card, Modal, Popover, Tooltip + InfoTooltip, Input, Spinner, EmptyState, ConfirmationModal, Portal, ThemeScope and `cn()` — CSS-variable design tokens, precompiled `styles.css`, React 18/19 and Tailwind 3/4 compatible.
