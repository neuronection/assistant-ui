# PersonaList

Controlled settings card grid for personas, shared by the four product
settings pages. Cards show persona identity (avatar image or icon/letter
fallback, name, description, tags), scope/status/default/imported/unavailable
badges, optional reply-language and app-formatted meta lines, and per-card
actions. Presentational and controlled — the app owns personas, defaults,
persistence, routing and i18n; the grid never fetches or mutates data.

## import

```ts
import {
  PersonaCardGrid,
  PersonaCard,
  type PersonaCardItem,
  type PersonaCardGridIcons,
  type PersonaCardGridLabels,
  type PersonaCardGridProps,
  type PersonaCardProps,
  type PersonaCardStatusTone,
} from '@neuronection/assistant-ui/persona-list'
```

## props

### `PersonaCardGrid`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `personas` | `PersonaCardItem[]` | — | Cards rendered in a responsive grid. |
| `onOpen` | `(persona: PersonaCardItem) => void` | — | Card body button activation (open/edit). |
| `onCreate` | `() => void` | — | Shows the Create action in the empty state. |
| `onRetry` | `() => void` | — | Shows Retry in the error banner. |
| `onDuplicate` | `(persona: PersonaCardItem) => void` | — | Enables Duplicate per card when allowed (not `copyable === false`, and not `rowLocked` unless `copyable === true`). |
| `onSetDefault` | `(persona: PersonaCardItem) => void` | — | Enables Make default when not `isDefault` and not `defaultLocked`. |
| `onDelete` | `(persona: PersonaCardItem) => void` | — | Enables Delete when not `rowLocked`. |
| `loading` | `boolean` | `false` | Six skeleton cards with `aria-busy` on the grid. |
| `error` | `string \| null` | `null` | Inline `role="alert"` banner above the grid; Retry when `onRetry` is given. |
| `emptyLabel` | `string` | — | Empty-state title override (defaults to `labels.empty`). |
| `labels` | `Partial<PersonaCardGridLabels>` | English defaults | All visible strings, action labels and per-card accessible names. |
| `icons` | `PersonaCardGridIcons` | lucide defaults | Optional `empty`, `create`, `duplicate`, `setDefault`, `delete` icons. |
| `className` | `string` | — | Merged onto the grid root (`data-as="persona-card-grid"`). |

`PersonaCardGrid` forwards its ref to the root grid element and spreads native
div props. The grid uses CSS grid
`grid-template-columns: repeat(auto-fill, minmax(240px, 1fr))`, has `min-w-0`
and wraps at narrow widths without horizontal scrolling.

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
| `avatarUrl` | `string` | Optional avatar data URL; falls back to `icon`/letter on error. |
| `tags` | `PersonaTag[]` | Rendered as `PersonaTagChip` rows (wrapping, no nested controls). |
| `isDefault` | `boolean` | Default badge; hides Make default. |
| `defaultLocked` | `boolean` | Hides Make default; with `isDefault` shows the managed-by-org badge. |
| `rowLocked` | `boolean` | Hides Delete; hides Duplicate unless `copyable === true`. |
| `copyable` | `boolean` | `false` hides Duplicate. |
| `archived` | `boolean` | Archived badge. |
| `unavailable` | `boolean` | Not-available badge. |
| `replyLanguage` | `string` | Endonym shown in the meta line. |
| `toolsSummary` | `string` | Carried from `PersonaItem`; not rendered on cards. |
| `imported` | `boolean` | Imported badge. |
| `statusLabel` | `string` | Optional status badge text. |
| `statusTone` | `'neutral' \| 'success' \| 'warning'` | Status badge tone (default `neutral`). |
| `meta` | `string` | Optional app-formatted meta line (for example an updated date). |
| `actionsDisabled` | `boolean` | Disables the card body and every card action button. |

### `PersonaCard`

The single-card subcomponent is exported for custom layouts (forwardRef to the
`<article>` root). Props: `persona`, `onOpen`, optional `onDuplicate`,
`onSetDefault`, `onDelete`, `labels`, `icons`, `className` and native article
props. The card body is one `<button>` named by `labels.editNamed(name)`;
action buttons live in a sibling `role="group"` named by
`labels.actionsNamed(name)`, so there are no nested interactive elements.

## controlled contract

The component has no internal state. Personas, loading/error states and every
mutation are owned by the app: handlers receive the `PersonaCardItem` and the
app re-renders with fresh `personas` (or clears `loading`). Actions render
only when their handler is supplied and the per-card rules allow them:
Delete requires `onDelete` and not `rowLocked`; Duplicate requires
`onDuplicate`, not `copyable === false`, and an explicit `copyable ? true :
!rowLocked`; Make default requires `onSetDefault`, not `isDefault` and not
`defaultLocked`. `persona.actionsDisabled` disables every control on that card.
When `loading` is true skeleton cards render with `aria-busy`; when `error` is
set the `role="alert"` banner renders (Retry only with `onRetry`) and an empty
list shows the error instead of the empty state; otherwise an empty list shows
the empty state with the optional Create action.

## label / i18n contract

All copy comes from `labels` (partial merge over English defaults):
`gridLabel`, `loading`, `empty`, `emptyDescription`, `create`, `retry`,
`actionsNamed(name)`, `editNamed(name)`, `duplicateNamed(name)`,
`defaultNamed(name)`, `deleteNamed(name)`, `scopeLabel(scope)`,
`defaultBadge`, `importedBadge`, `archivedBadge`, `unavailableBadge`,
`managedByOrg`, `replyLanguage(language)`. Persona names, descriptions, tag
labels, status labels and `meta` are authored data and are never translated
by the library. The `emptyLabel` prop overrides only the empty-state title.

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

realistic (translating labels, duplicate + create + retry):

```tsx
<PersonaCardGrid
  personas={personas.map((persona) => ({
    ...persona,
    meta: t('personas.updated', { date: formatDate(persona.updatedAt) }),
  }))}
  onOpen={(persona) => navigate(`/settings/personas/${persona.id}`)}
  onCreate={() => navigate('/settings/personas/new')}
  onDuplicate={(persona) => duplicatePersona(persona.id)}
  onSetDefault={(persona) => setDefaultPersona(persona.id)}
  onDelete={(persona) => deletePersona(persona.id)}
  loading={isLoading}
  error={errorMessage}
  onRetry={refetch}
  labels={{
    gridLabel: t('personas.list'),
    loading: t('personas.loading'),
    empty: t('personas.empty'),
    editNamed: (name) => t('personas.editNamed', { name }),
    duplicateNamed: (name) => t('personas.duplicateNamed', { name }),
    defaultNamed: (name) => t('personas.defaultNamed', { name }),
    deleteNamed: (name) => t('personas.deleteNamed', { name }),
    scopeLabel: (scope) => t(`personas.scope.${scope}`),
  }}
/>
```

## accessibility

The grid is a labelled `role="group"` (`labels.gridLabel`); loading sets
`aria-busy` with visually hidden loading text and `aria-hidden` skeletons.
Each card is an `<article>` whose body is a native button named
`labels.editNamed(name)` containing only non-interactive avatar, text, badges
and tag chips; the action buttons are siblings in a `role="group"` named
`labels.actionsNamed(name)`, so there are no nested interactive elements.
The card body is named from `editNamed` and action buttons are native buttons
named from `duplicateNamed`/`defaultNamed`/`deleteNamed` with matching `title`,
reachable by Tab in DOM order (card body, then its actions, then the next
card). Errors use
`role="alert"` and the empty state's Create action is a native button. See
[accessibility.md](../accessibility.md#composite-widgets).

## related

[`persona-switcher`](./persona-switcher.md), [`persona-fields`](./persona-fields.md),
[`card`](./card.md), [`badge`](./badge.md), [`empty-state`](./empty-state.md),
[`error-banner`](./error-banner.md), [`skeleton`](./skeleton.md).
