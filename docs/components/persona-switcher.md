# PersonaSwitcher

The chat persona picker: a named trigger plus a grouped, searchable dialog
(`persona-switcher`) or an inline picker region for a bubble surface
(`persona-switcher` with `variant="inline"`). Presentational and controlled —
the app owns personas, defaults, resolution, API calls, routing and i18n.

The picker is a **grouped dialog**, not a combobox: rows are native buttons with
scope/default/pending/archived markers and row-level actions, and the search
field inside the dialog filters name, description, reply language and tag
labels. Personas may render an avatar image and tag chips, and the picker adds
a multi-select tag filter bar derived from the personas' tags.

## import

```ts
import {
  PersonaSwitcher,
  PersonaTrigger,
  PersonaAvatar,
  PersonaScopeBadge,
  PersonaPickerScreen,
} from '@neuronection/assistant-ui/persona-switcher'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `personas` | `PersonaItem[]` | — | Rows, grouped by scope in the component. |
| `currentId` | `string \| null` | — | Active persona id; `null` falls back to the first row for the trigger. |
| `pendingId` | `string \| null` | `null` | Chosen-but-not-yet-applied persona; the trigger shows the pending persona avatar and name with the Pending marker and pending note. |
| `onSelect` | `(persona: PersonaItem) => void` | — | Row selection. The app applies it from the next message. |
| `onSetDefault` | `(persona: PersonaItem) => void` | — | Enables the per-row “Make default” action. |
| `onManage` | `() => void` | — | Footer “Manage personas”. |
| `onCreate` | `() => void` | — | Footer “New persona”. |
| `onDuplicate` | `(persona: PersonaItem) => void` | — | Enables Duplicate on row-locked, copyable rows. |
| `loading` | `boolean` | `false` | Three skeleton rows with `aria-busy`. |
| `error` | `string \| null` | `null` | Inline `role="alert"` banner; pass `onRetry` for the Retry action. |
| `onRetry` | `() => void` | — | Retry action in the error banner. |
| `variant` | `'popover' \| 'inline'` | `'popover'` | Modal popover dialog or inline region screen. |
| `size` | `'sm' \| 'md'` | `'md'` | Avatar/name density (page vs sidebar/bubble). |
| `disabled` | `boolean` | `false` | Offline/loading gate: the trigger cannot open the picker. |
| `disabledReason` | `string` | — | Trigger `title` explaining the disabled state. |
| `returnFocusRef` | `RefObject<HTMLElement \| null>` | — | Inline variant: focus target after select/back (e.g. the composer); defaults to the trigger. |
| `tagFilterMode` | `'any' \| 'all'` | `'any'` | `any`: a persona matches when it has any selected tag; `all`: it must have every selected tag. |
| `enableTagFilter` | `boolean` | `true` | Shows the tag filter bar when at least one persona has tags; `false` hides it. |
| `selectedTags` | `string[]` | — | Controlled selected tag labels. When omitted the picker keeps its own selection. |
| `onSelectedTagsChange` | `(labels: string[]) => void` | — | Called with the next selected tag labels (canonical first-seen label casing). |
| `labels` | `Partial<PersonaSwitcherLabels>` | — | All strings, including scope labels and function labels. |
| `icons` | `PersonaSwitcherIcons` | — | Optional Lucide icons. |
| `className` | `string` | — | Merged onto the root. |

`PersonaPickerScreenProps` accepts the same props minus `variant`, `size`,
`disabled`, `disabledReason` and `returnFocusRef`, plus `onClose` and
`autoFocusSearch`.

`PersonaItem`:

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Stable id. |
| `name` | `string` | Authored data, never `t()`; rendered in a `<bdi>`. |
| `description` | `string` | One-line description, also used by search. |
| `scope` | `'user' \| 'organization' \| 'system' \| 'builtin'` | Group and scope badge. |
| `icon` | `LucideIcon` | Decorative avatar glyph (fallback when no avatar image or the image errors). |
| `accent` | `'primary' \| 'ai' \| 'success' \| 'warning' \| 'neutral'` | Token accent for the avatar. |
| `avatarUrl` | `string` | Optional avatar data URL (`data:image/(png\|jpeg\|webp);base64,...`), rendered as an `<img>` with `alt=""`; falls back to `icon`/letter on error. |
| `tags` | `PersonaTag[]` | Optional tags `{ label, icon?, imageUrl? }`; rendered as chips and used for tag filtering and search. Labels are authored data. |
| `isDefault` | `boolean` | Default marker and sort-first within the group. |
| `defaultLocked` | `boolean` | With `isDefault`, renders “Managed by your organization”. |
| `rowLocked` | `boolean` | Read-only row; Duplicate is offered when `copyable` is not `false`. |
| `copyable` | `boolean` | `false` hides Duplicate. |
| `archived` | `boolean` | Archived marker; not selectable for a new chat. |
| `unavailable` | `boolean` | Not-available marker; disabled row. |
| `replyLanguage` | `string` | Endonym shown when the reply language is not Auto. |
| `toolsSummary` | `string` | App-supplied summary (“3 tools”, “No extra tools”). |

`PersonaTrigger` accepts `persona`, `pendingPersona`, `size`, `labels`, `icons`
and native button props; it renders a real button named
`Persona: {name}. Change persona`. When `pendingPersona` is provided the
trigger visibly shows the pending persona avatar and name, the Pending badge,
and the pending note appended to its accessible name (`aria-label`) and
`title` (e.g. `Persona: Research. Change persona Pending: Research — applies
from your next message`). `PersonaAvatar` is decorative (`aria-hidden`).
`PersonaScopeBadge` renders a scope chip with an optional label.
`PersonaPickerScreen` renders the same picker as an inline `role="region"`
(bubble), with an optional Back control.

## controlled contract

`open` and the search term are the only internal state. Everything else is
controlled: the app owns the list, the active/pending ids and the default row,
and re-supplies them after `onSelect`/`onSetDefault`/`onDuplicate`. The picker
never fetches, never resolves defaults and never writes a persona.

- grouping is `Yours → Organization → System → Built-in`; default rows sort
  first inside their group, then alphabetical; at most 50 rows render and
  “Search to narrow” appears when more were filtered
- search matches name, description, reply-language endonym and tag labels;
  search and tag filters combine with AND across dimensions; a no-match state
  names the query or selected tags and offers Clear / Clear filters
- tag filter options are derived from `personas` in first-seen order with
  case-insensitive dedupe; labels are authored data and never translated;
  the bar is omitted when no persona has tags or `enableTagFilter` is false.
  Chips are `aria-pressed` toggle buttons; multi-select uses `any` (default)
  or `all` matching. `selectedTags`/`onSelectedTagsChange` provide the
  controlled form; without `selectedTags` the selection is internal.
- `archived`/`unavailable` rows are disabled; `rowLocked` rows stay usable
- `forwardRef` lands on the root (`PersonaSwitcher` / `PersonaPickerScreen`).

## label / i18n contract

All copy comes from `labels` (partial merge over English defaults). Function
labels: `trigger(name)`, `pendingNote(name)`, `makeDefault(name)`,
`duplicate(name)`, `scopeLabel(scope)`, `rowLabel(name, scope)`,
`replyLanguage(language)`, `emptyQuery(query)`, `noMatchForTags(tags)`,
`tagChipLabel(tag)`, `removeTag(tag)`, `tagsCount(n)`. Tag-filter strings:
`filterByTags`, `clearFilters`. Persona names, descriptions and tag labels are
data and are never translated by the library. `scopeLabel` supplies the
product's scope term (“Yours”, “Organization”, “System”, “Built-in”) for both
the group heading and the badge.

## examples

```tsx
<PersonaSwitcher
  personas={personas}
  currentId={session.personaId}
  pendingId={session.pendingPersonaId}
  onSelect={(persona) => switchPersona(persona.id)}
  onSetDefault={(persona) => setDefault(persona.id)}
  onManage={() => navigate('/settings/personas')}
  onCreate={() => navigate('/settings/personas/new')}
  labels={{
    trigger: (name) => t('personas.trigger', { name }),
    panelTitle: t('personas.choose'),
    scopeLabel: (scope) => t(`personas.scope.${scope}`),
  }}
/>
```

```tsx
<PersonaSwitcher
  personas={personas}
  currentId={session.personaId}
  onSelect={switchPersona}
  variant="inline"
  size="sm"
  returnFocusRef={composerRef}
/>
```

```tsx
const [selectedTags, setSelectedTags] = useState<string[]>([])

<PersonaSwitcher
  personas={personas}
  currentId={session.personaId}
  onSelect={switchPersona}
  tagFilterMode="all"
  selectedTags={selectedTags}
  onSelectedTagsChange={setSelectedTags}
  labels={{
    filterByTags: t('personas.filterByTags'),
    clearFilters: t('personas.clearFilters'),
    noMatchForTags: (tags) => t('personas.noMatchForTags', { tags: tags.join(', ') }),
  }}
/>
```

`personas` entries can carry `avatarUrl` and `tags`:

```tsx
const personas = [
  {
    id: 'coach',
    name: 'Interview coach',
    scope: 'user',
    avatarUrl: 'data:image/webp;base64,...',
    tags: [
      { label: 'Research', icon: '🔎' },
      { label: 'Care', imageUrl: 'data:image/png;base64,...' },
    ],
  },
]
```

## accessibility

The trigger is a real button named `Persona: {name}. Change persona`; it is
never avatar-only. With a pending persona the button shows the pending avatar
and name, the Pending badge, and the pending note in both `aria-label` and
`title`. The popover is a focus-trapped `role="dialog"` named
“Choose a persona” with Escape closing and focus returning to the trigger;
outside interaction closes it. The inline variant is a labelled `role="region"`
with Back, and selection/Back return focus to `returnFocusRef` (or the
trigger). Rows are native buttons with `aria-current`, an accessible name of
name + scope, and description/tool summary/tag chips wired through
`aria-describedby`; tag chips contain no nested interactive elements. The tag
filter bar is a labelled `role="group"` of native `aria-pressed` toggle
buttons with a focus ring; selections update `aria-pressed`, Enter/Space
activate a chip, Tab reaches chips in DOM order and ArrowDown moves to the
first enabled row. Filter-empty states announce `noMatchForTags` through a
`role="status"` live region. ArrowDown/ArrowUp/Home/End walk rows; Enter on
the search field selects the first enabled row; the current row scrolls into
view. The panel width is `min(22.5rem, calc(100vw - 2rem))` and the middle
list scrolls internally, so the 320 px rail stays readable. Clean under
jest-axe closed, open, loading, empty, error, inline, RTL and with tag filters
active or empty; see [accessibility.md](../accessibility.md).

## related

[`profile-switcher`](./profile-switcher.md), [`persona-fields`](./persona-fields.md),
[`combobox`](./combobox.md), [`search-input`](./search-input.md),
[`badge`](./badge.md), [`empty-state`](./empty-state.md),
[`error-banner`](./error-banner.md), [`skeleton`](./skeleton.md).
