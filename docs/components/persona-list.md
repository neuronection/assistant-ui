# PersonaList

Controlled settings card grid for personas, shared by the product settings
pages. Cards show persona identity (avatar image or icon/letter fallback,
name, description, tags), primary badges (scope + one state), compact
secondary markers, optional reply-language/unavailable-reason/meta lines,
and per-card actions. Supports deep-link cards (`hrefFor`), read-only/view
cards, lifecycle actions, per-action busy state, optional search/tag filters
and toolbar/footer slots. Presentational and controlled — the app owns
personas, defaults, persistence, routing and i18n; the grid never fetches or
mutates data.

## import

```ts
import {
  PersonaCardGrid,
  PersonaCard,
  personaActionRules,
  isSafePersonaHref,
  isSafePersonaImageUrl,
  isSafePersonaMediaUrl,
  personaAvatarFromContract,
  personaAvatarToContract,
  type PersonaCardItem,
  type PersonaCardGridIcons,
  type PersonaCardGridLabels,
  type PersonaCardGridProps,
  type PersonaCardProps,
  type PersonaCardActionId,
  type PersonaCardStatusTone,
  type PersonaActionRules,
} from '@neuronection/assistant-ui/persona-list'
```

## props

### `PersonaCardGrid`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `personas` | `PersonaCardItem[]` | — | Cards rendered in a responsive grid. |
| `onOpen` | `(persona: PersonaCardItem) => void` | — | Card body activation (open/edit/view). Remains available on read-only cards. |
| `hrefFor` | `(persona: PersonaCardItem) => string \| undefined` | — | When it returns a safe relative or same-origin link, the card body renders an `<a href>`; unsafe schemes fall back to a `<button>`. |
| `onCreate` | `() => void` | — | Shows the Create action in the empty state. |
| `onRetry` | `() => void` | — | Shows Retry in the error banner. |
| `onDuplicate` | `(persona: PersonaCardItem) => void` | — | Enables Duplicate per the shared action rules. |
| `onSetDefault` | `(persona: PersonaCardItem) => void` | — | Enables Make default per the shared action rules. |
| `onDelete` | `(persona: PersonaCardItem) => void` | — | Enables Delete with danger tint per the shared action rules. |
| `onArchive` | `(persona: PersonaCardItem) => void` | — | Enables Archive per the shared action rules. |
| `onPublish` | `(persona: PersonaCardItem) => void` | — | Enables Publish per the shared action rules. |
| `onLock` / `onUnlock` | `(persona: PersonaCardItem) => void` | — | Enables Lock when `locked` is not true, or Unlock when `locked` is true. |
| `onVersionHistory` | `(persona: PersonaCardItem) => void` | — | Adds the Version history affordance (available on read-only rows too). |
| `renderActions` | `(persona: PersonaCardItem) => ReactNode` | — | Extra actions slot rendered inside each card's labelled action group. |
| `busyAction` | `PersonaCardActionId \| string \| null \| ((persona) => string \| null)` | — | Per-card or global busy action id; only that action is busy/disabled, leaving other actions and open enabled. `persona.busyAction` is a per-card fallback. |
| `loading` | `boolean` | `false` | Six skeleton cards with `aria-busy` on the grid. Error takes precedence over loading (banner only, no skeletons). |
| `error` | `string \| null` | `null` | Inline `role="alert"` banner above the grid; Retry when `onRetry` is given. |
| `emptyLabel` | `string` | — | Empty-state title override (defaults to `labels.empty`). |
| `noResultsLabel` | `string` | — | No-results title override (defaults to `labels.noResults`). |
| `noResultsDescription` | `string` | — | No-results description override. |
| `toolbar` / `footer` | `ReactNode` | — | Host slots above/below the grid (filters, row count, pagination). |
| `searchable` | `boolean` | `false` | Shows the built-in search field (filters name, description, scope label, status, tags, reason and meta). |
| `searchValue` / `defaultSearchValue` / `onSearchChange` | `string` / `string` / `(value) => void` | — | Controlled (with `searchValue`) or uncontrolled search state. |
| `enableTagFilter` | `boolean` | `false` | Shows the built-in tag filter bar when personas have tags. |
| `selectedTags` / `onSelectedTagsChange` | `string[]` / `(labels) => void` | — | Controlled or internal tag-filter selection. |
| `tagFilterMode` | `'any' \| 'all'` | `'any'` | Tag matching mode. |
| `labels` | `Partial<PersonaCardGridLabels>` | English defaults | All visible strings, action labels and per-card accessible names. |
| `icons` | `PersonaCardGridIcons` | lucide defaults | Optional `empty`, `create`, `duplicate`, `setDefault`, `delete`, `archive`, `publish`, `lock`, `unlock`, `history` icons. |
| `className` / `style` | `string` / `CSSProperties` | — | Merged onto the grid root; `style` merges with `--as-persona-card-min: 240px`. |

`PersonaCardGrid` forwards its ref to the root grid element and spreads native
div props. The grid template is component CSS:
`repeat(auto-fill, minmax(min(100%, var(--as-persona-card-min, 240px)), 1fr))`,
so narrow widths never overflow horizontally. Search and tag filter states
preserve distinct empty (no personas) and no-results (filters match nothing,
with a clear-filters action) states; selected counts and a clear button are
always available while filters are active. `toolbar` and `footer` are
`col-span-full` slots so products can compose their own pagination without
forking the grid.

### `PersonaCardItem`

Extends `PersonaItem` from [`persona-switcher`](./persona-switcher.md):

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Stable id. |
| `name` | `string` | Authored data, never `t()`; rendered in a `<bdi>`. |
| `description` | `string` | Clamped to two lines. |
| `scope` | `'user' \| 'organization' \| 'system' \| 'builtin'` | Scope badge via `labels.scopeLabel`. |
| `icon` | `LucideIcon` | Decorative avatar fallback glyph. |
| `accent` | `'primary' \| 'ai' \| 'success' \| 'warning' \| 'neutral'` | Avatar token accent. |
| `avatarUrl` | `string` | Optional avatar data URL, validated same-origin media URL (`/api/v1/personas/media/<sha256>(/thumb)?` or absolute same-origin equivalent) or desktop's safe local `persona-media://asset/<sha256>(/thumb)?` protocol; only those render (no remote URLs or unsafe schemes), lazily with deterministic `icon`/letter fallback on error/missing. |
| `avatarAssetId` | `string` | Optional content-addressed asset id; derives `/api/v1/personas/media/<id>/thumb` for the compact card avatar when no explicit URL is set. |
| `avatarThumbUrl` | `string` | Optional validated same-origin thumbnail media path, preferred for the compact card avatar. |
| `tags` | `PersonaTag[]` | Rendered as `PersonaTagChip` rows (wrapping, no nested controls); tag logos accept validated data URLs or same-origin asset URLs/`assetId` with icon fallback on error. |
| `isDefault` | `boolean` | Default marker. |
| `defaultLocked` | `boolean` | Locks default/delete/archive; with `isDefault` shows the managed-by-org marker. |
| `rowLocked` | `boolean` | Read-only row: hides Delete/Archive/Publish/Lock; Duplicate requires explicit `copyable: true`. |
| `copyable` | `boolean` | `false` hides Duplicate; `true` allows Duplicate on a locked row. |
| `locked` | `boolean` | With `locked: true`, the Lock action becomes Unlock. |
| `archived` | `boolean` | Archived marker; hides default/archive/publish. |
| `unavailable` | `boolean` | Not-available marker (warning/outline tone); not selectable or actionable. |
| `unavailableReason` | `string` | Authored reason shown in the meta line and state description. |
| `replyLanguage` | `string` | Endonym shown in the meta line. |
| `toolsSummary` | `string` | Carried from `PersonaItem`; not rendered on cards. |
| `imported` | `boolean` | Imported marker. |
| `statusLabel` | `string` | Optional primary status badge text. |
| `statusTone` | `'neutral' \| 'success' \| 'warning'` | Status badge tone (default `neutral`). |
| `meta` | `string` | Optional app-formatted meta line (for example an updated date). |
| `actionsDisabled` | `boolean` | Disables the card action buttons only; the open/view body stays available. |
| `busyAction` | `PersonaCardActionId \| string \| null` | Per-card busy action id. |

### `PersonaCard`

The single-card subcomponent is exported for custom layouts (forwardRef to the
`<article>` root). Props: `persona`, `onOpen`, optional `hrefFor`,
`busyAction`, lifecycle handlers (`onDuplicate`, `onSetDefault`, `onDelete`,
`onArchive`, `onPublish`, `onLock`, `onUnlock`, `onVersionHistory`),
`renderActions`, `labels`, `icons`, `className` and native article props.
The card body is one button or anchor named by `openNamed` / `viewNamed` /
`editNamed` (precedence: `openNamed` → `viewNamed` → `editNamed`); action
buttons live in a sibling `role="group"` named by `labels.actionsNamed(name)`,
so there are no nested interactive elements.

## shared action rules

`personaActionRules` is exported and shared with
[`persona-switcher`](./persona-switcher.md) so both surfaces agree on one
truth table:

- `setDefault`: handler present, not default, not `defaultLocked`, not
  archived, not unavailable.
- `duplicate`: handler present, not unavailable, and `copyable === true` or
  (`rowLocked !== true` and `copyable !== false`).
- `delete`: handler present, not `rowLocked`, not `defaultLocked`.
- `archive`: handler present, not locked, not archived, not `defaultLocked`,
  not unavailable.
- `publish`: handler present, not locked, not archived, not unavailable.
- `lock`: handler present, not locked, `locked !== true`, not unavailable.
- `unlock`: handler present, not locked, `locked === true`.
- `history`: handler present (still available on read-only rows).

## controlled contract

The component has no network or persistence state. Personas, loading/error
states and every mutation are owned by the app: handlers receive the
`PersonaCardItem` and the app re-renders with fresh `personas`. Built-in
search/tag state is uncontrolled unless the matching controlled props are
passed; the host can always supply its own toolbar/footer and filtering.
When `loading` and `error` are both set, the error banner wins and skeletons
are not rendered.

Badge hierarchy is capped: primary badges show the scope plus at most one
primary state (`statusLabel`, otherwise Default); secondary markers
(`imported`, `archived`, `unavailable`, managed-by-org, and Default when
status takes the primary slot) render compactly with at most two visible
badges and a `+N` overflow badge whose title lists the remaining markers.
Every marker is still part of the hidden state description.

## label / i18n contract

All copy comes from `labels` (partial merge over English defaults):
`gridLabel`, `loading`, `empty`, `emptyDescription`, `noResults`,
`noResultsDescription`, `create`, `retry`, `clearFilters`, `clearSearch`,
`searchLabel`, `searchPlaceholder`, `filterByTags`, `tagsCount(n)`,
`tagChipLabel(tag)`, `showAllTags(n)`, `showFewerTags`, `actionsNamed(name)`,
`editNamed(name)`, `openNamed(name)`, `viewNamed(name)`,
`duplicateNamed(name)`, `defaultNamed(name)`, `deleteNamed(name)`,
`archiveNamed(name)`, `publishNamed(name)`, `lockNamed(name)`,
`unlockNamed(name)`, `historyNamed(name)`, `scopeLabel(scope)`,
`defaultBadge`, `importedBadge`, `archivedBadge`, `unavailableBadge`,
`managedByOrg`, `rowLocked`, `replyLanguage(language)`, `secondaryOverflow(count)`.
Persona names, descriptions, tag labels, status labels, reasons and `meta`
are authored data and are never translated by the library.

## examples

minimal:

```tsx
<PersonaCardGrid
  personas={personas}
  onOpen={(persona) => navigate(`/settings/personas/${persona.id}`)}
  onSetDefault={(persona) => setDefaultPersona(persona.id)}
  onDelete={(persona) => deletePersona(persona.id)}
/>
```

realistic (deep links, lifecycle, busy action, filters and pagination):

```tsx
<PersonaCardGrid
  personas={personas}
  hrefFor={(persona) => `/settings/personas/${persona.id}`}
  onOpen={(persona) => navigate(`/settings/personas/${persona.id}`)}
  onCreate={() => navigate('/settings/personas/new')}
  onDuplicate={(persona) => duplicatePersona(persona.id)}
  onSetDefault={(persona) => setDefaultPersona(persona.id)}
  onDelete={(persona) => deletePersona(persona.id)}
  onArchive={(persona) => archivePersona(persona.id)}
  onPublish={(persona) => publishPersona(persona.id)}
  onVersionHistory={(persona) => navigate(`/settings/personas/${persona.id}/history`)}
  busyAction={(persona) => (busyId === persona.id ? busyActionId : null)}
  searchable
  enableTagFilter
  loading={isLoading}
  error={errorMessage}
  onRetry={refetch}
  footer={<Pagination page={page} pageCount={pageCount} onPageChange={setPage} />}
  labels={{
    gridLabel: t('personas.list'),
    empty: t('personas.empty'),
    noResults: t('personas.noResults'),
    clearFilters: t('personas.clearFilters'),
    viewNamed: (name) => t('personas.viewNamed', { name }),
  }}
/>
```

## accessibility

The grid is a labelled `role="group"` (`labels.gridLabel`); loading sets
`aria-busy` with visually hidden loading text and `aria-hidden` skeletons.
Each card is an `<article>` whose body is a native button or anchor named
`openNamed`/`viewNamed`/`editNamed` and described by a hidden state
description covering description, status/default/imported/archived/unavailable
reason/managed/read-only, tags and reply language. Action buttons are siblings
in a labelled `role="group"` with matching `title`/`aria-label`, and the Delete
action uses danger tint. `busyAction` marks only the affected action busy
(`aria-busy` + disabled). Unavailable markers use warning/outline tone.
Icon-only actions and filter chips carry `max-sm` 44 px minimum targets; card
and filter transitions respect reduced motion; focus rings are offset inside
the clipped card. Errors use `role="alert"`, no-results uses `role="status"`.
See [accessibility.md](../accessibility.md#composite-widgets).

## related

[`persona-switcher`](./persona-switcher.md), [`persona-fields`](./persona-fields.md),
[`persona-locales`](./persona-locales.md),
[`persona-version-history`](./persona-version-history.md),
[`card`](./card.md), [`badge`](./badge.md), [`empty-state`](./empty-state.md),
[`error-banner`](./error-banner.md), [`skeleton`](./skeleton.md).
