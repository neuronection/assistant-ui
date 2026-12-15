# PersonaSwitcher

The chat persona picker: a named trigger plus a grouped, searchable dialog
(`persona-switcher`) or an inline picker region for a bubble surface
(`persona-switcher` with `variant="inline"`). Presentational and controlled —
the app owns personas, defaults, resolution, API calls, routing and i18n.

The picker is a **grouped dialog**, not a combobox: rows are native buttons with
scope/default/pending/archived markers and row-level actions, and the optional
search field inside the dialog filters name, description, reply language and
tag labels. Search is collapsed behind a header toggle by default so more rows
fit; use `searchInitiallyOpen` or `searchCollapsible={false}` to show it
immediately. Personas may render an avatar image and tag chips, and the picker
adds a multi-select tag filter bar derived from the personas' tags.

## import

```ts
import {
  PersonaSwitcher,
  PersonaTrigger,
  PersonaAvatar,
  PersonaScopeBadge,
  PersonaPickerScreen,
  isSafePersonaMediaUrl,
  resolvePersonaAvatarSrc,
  personaAvatarFromContract,
  personaAvatarToContract,
} from '@neuronection/assistant-ui/persona-switcher'
```

## props

The picker header keeps only the title and icon actions (info, search, manage).
The `panelDescription` copy is shown only when the **About personas** info button is toggled.


| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `personas` | `PersonaItem[]` | — | Rows, grouped by scope in the component. |
| `currentId` | `string \| null` | — | Active persona id; `null` falls back to the first row for the trigger. |
| `pendingId` | `string \| null` | `null` | Chosen-but-not-yet-applied persona; the trigger shows the pending persona avatar and name with the Pending marker and pending note. |
| `onSelect` | `(persona: PersonaItem) => void` | — | Row selection. The app applies it from the next message. |
| `onSetDefault` | `(persona: PersonaItem) => void` | — | Enables the per-row “Make default” action. |
| `onManage` | `() => void` | — | Header icon button “Manage personas” (beside the search toggle). |
| `onCreate` | `() => void` | — | Deprecated/no-op: the picker no longer renders a New persona footer button (creation lives behind Manage); retained for source compatibility. |
| `onDuplicate` | `(persona: PersonaItem) => void` | — | Deprecated/no-op: picker rows no longer render Duplicate/copy; duplication lives in the Manage personas page/card list. Retained for source compatibility. |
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
| `searchCollapsible` | `boolean` | `true` | Hide search behind the header toggle; `false` keeps the search row always visible. |
| `searchInitiallyOpen` | `boolean` | `false` | Open the collapsible search with the picker; ignored when `searchCollapsible={false}`. |
| `labels` | `Partial<PersonaSwitcherLabels>` | — | All strings, including scope labels and function labels. |
| `icons` | `PersonaSwitcherIcons` | — | Optional Lucide icons. |
| `className` | `string` | — | Merged onto the root. |

`PersonaPickerScreenProps` accepts the same props minus `variant`, `size`,
`disabled`, `disabledReason` and `returnFocusRef`, plus `onClose`,
`autoFocusSearch`, `searchCollapsible` and `searchInitiallyOpen`.

`PersonaItem`:

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Stable id. |
| `name` | `string` | Authored data, never `t()`; rendered in a `<bdi>`. |
| `description` | `string` | One-line description, also used by search. |
| `scope` | `'user' \| 'organization' \| 'system' \| 'builtin'` | Group and scope badge. |
| `icon` | `LucideIcon` | Decorative avatar glyph (fallback when no avatar image or the image errors). |
| `accent` | `'primary' \| 'ai' \| 'success' \| 'warning' \| 'neutral'` | Token accent for the avatar. |
| `avatarUrl` | `string` | Optional avatar data URL (`data:image/(png\|jpeg\|webp);base64,...`), validated same-origin media URL (`/api/v1/personas/media/<sha256>(/thumb)?` or absolute same-origin equivalent), or desktop's safe local `persona-media://asset/<sha256>(/thumb)?` protocol, rendered lazily as an `<img>` with `alt=""`; remote URLs, malformed paths and unsafe schemes are rejected and errors fall back to `icon`/letter. |
| `avatarAssetId` | `string` | Optional content-addressed asset id (64-hex SHA-256); derives `/api/v1/personas/media/<id>/thumb` for the compact avatar when no explicit URL is given. |
| `avatarThumbUrl` | `string` | Optional validated same-origin thumbnail media path, preferred for the compact avatar. |
| `tags` | `PersonaTag[]` | Optional tags `{ label, icon?, imageUrl?, assetId?, url?, thumbUrl? }`; rendered as chips and used for tag filtering and search. Labels are authored data; logo media follows the same validated asset/data-URL rules with icon fallback on error. |
| `isDefault` | `boolean` | Default marker and sort-first within the group. |
| `defaultLocked` | `boolean` | With `isDefault`, renders “Managed by your organization”. |
| `rowLocked` | `boolean` | Read-only row (no Duplicate/copy action in the picker). |
| `copyable` | `boolean` | Used by the persona card list/Manage page action rules; picker rows do not render Duplicate. |
| `locked` | `boolean` | Locked marker carried for shared action rules. |
| `archived` | `boolean` | Archived marker; not selectable for a new chat. |
| `unavailable` | `boolean` | Not-available marker (warning/outline tone); disabled row. |
| `unavailableReason` | `string` | Authored reason shown in row meta and state description. |
| `replyLanguage` | `string` | Endonym shown when the reply language is not Auto. |
| `toolsSummary` | `string` | App-supplied summary (“3 tools”, “No extra tools”). |

`PersonaTrigger` accepts `persona`, `pendingPersona`, `size`, `labels`, `icons`
and native button props; it renders a real button named
`Persona: {name}. Change persona`. When `pendingPersona` is provided the
trigger visibly shows the pending persona avatar and name, the Pending badge,
and uses the non-duplicating pending accessible name
`Persona: {name}. Change persona — Pending, applies from your next message`
(`labels.pendingTrigger(name)`), while the badge/tooltip `title` and button
`title` still carry `labels.pendingNote(name)` (e.g. `Pending: Research —
applies from your next message`). The pending accessible name is explicit
and asserted in tests; the product switch strip owns the live-region
announcement so the trigger never double-announces. `PersonaAvatar` is
decorative (`aria-hidden`) and renders only validated
`data:image/(png|jpeg|webp);base64,…`, same-origin
`/api/v1/personas/media/...` avatar URLs or desktop's safe local
`persona-media://asset/<sha256>(/thumb)?` protocol (unsafe/remote schemes fall
back to icon/letter); images load lazily with deterministic icon/initial
fallback on error, and `avatarAssetId`/`avatarThumbUrl` derive or prefer the
asset thumbnail. `PersonaScopeBadge` renders a scope chip with an optional label.
`PersonaPickerScreen` renders the same picker as an inline `role="region"`
(bubble), with an optional Back control.

Compatibility note: `PersonaTrigger` pending identity and the non-duplicating
pending accessible name are intentional behavior changes compared with
earlier releases that rendered the active persona or concatenated the active
label and pending note.

## controlled contract

`open` and the search term are the only internal state. Everything else is
controlled: the app owns the list, the active/pending ids and the default row,
and re-supplies them after `onSelect`/`onSetDefault`. The picker
never fetches, never resolves defaults and never writes a persona.

- grouping is `Yours → Organization → System → Built-in`; default rows sort
  first inside their group, then alphabetical; at most 50 rows render and
  “Search to narrow” appears when more were filtered
- search matches name, description, reply-language endonym and tag labels;
  search and tag filters combine with AND across dimensions; a no-match state
  names the query or selected tags and offers Clear / Clear filters. The
  search row is hidden by default and toggled from the header; collapsing
  clears the query so rows cannot stay hidden by an off-screen filter, while
  tag-filter selections remain active. Escape in the search field clears a
  non-empty query first, then collapses and returns focus to the toggle.
- tag filter options are derived from `personas` in first-seen order with
  case-insensitive dedupe; labels are authored data and never translated;
  the bar is omitted when no persona has tags or `enableTagFilter` is false.
  Chips are `aria-pressed` toggle buttons; multi-select uses `any` (default)
  or `all` matching. `selectedTags`/`onSelectedTagsChange` provide the
  controlled form; without `selectedTags` the selection is internal. The bar
  caps visible chips at six with a show-all/show-fewer toggle and `+N`
  remainder, scrolls within a bounded height so the popover cannot blow out,
  and always shows the selected count plus Clear filters while tags are
  selected.
- row action visibility uses the exported `personaActionRules` helper shared
  with [`persona-list`](./persona-list.md); locked rows require explicit
  `copyable: true` to offer Duplicate in the Manage personas card list (not the picker rows).
- `archived`/`unavailable` rows are disabled; `rowLocked` rows stay usable
- the popover variant is a modal Radix popover (`modal`, `aria-modal="true"`,
  focus trap/restore, background inertness); the trigger chevron rotates from
  `aria-expanded`/`data-expanded`, never a Radix-only selector.
- `forwardRef` lands on the root (`PersonaSwitcher` / `PersonaPickerScreen`).

## label / i18n contract

All copy comes from `labels` (partial merge over English defaults). Function
labels: `trigger(name)`, `pendingTrigger(name)`, `pendingNote(name)`,
`makeDefault(name)`, `duplicate(name)`, `scopeLabel(scope)`,
`rowLabel(name, scope)`, `replyLanguage(language)`, `emptyQuery(query)`,
`noMatchForTags(tags)`, `tagChipLabel(tag)`, `removeTag(tag)`, `tagsCount(n)`,
`showAllTags(count)`. Tag-filter strings: `filterByTags`, `clearFilters`,
`showFewerTags`. Search toggle string: `searchButton` (default
`Search personas`). Persona names, descriptions and tag labels are data and are
never translated by the library. `scopeLabel` supplies the product's scope
term (“Yours”, “Organization”, “System”, “Built-in”) for both the group
heading and the badge. Hosts that override `trigger` for localization should
also override `pendingTrigger` so the pending accessible name stays in their
language.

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

`personas` entries can carry `avatarUrl`/`avatarAssetId`/`avatarThumbUrl` and `tags`:

```tsx
const personas = [
  {
    id: 'coach',
    name: 'Interview coach',
    scope: 'user',
    avatarUrl:
      '/api/v1/personas/media/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/thumb',
    tags: [
      { label: 'Research', icon: '🔎' },
      {
        label: 'Care',
        imageUrl:
          '/api/v1/personas/media/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      },
    ],
  },
]
```

Map contract `avatar` objects with `personaAvatarFromContract(avatar)` or
render `avatar.asset_id`/`avatar.url` via `avatarAssetId`/`avatarUrl`; remote
origins are never requested. Use `personaAvatarToContract` to write the
canonical `{ data_url }`/`{ asset_id, url }` shape back to the API.

## accessibility

The trigger is a real button named `Persona: {name}. Change persona`; it is
never avatar-only. With a pending persona the button shows the pending avatar
and name, the Pending badge, and the exact accessible name
`Persona: {name}. Change persona — Pending, applies from your next message`
(no duplicated persona note in `aria-label`); the badge/tooltip `title` still
carries `Pending: {name} — applies from your next message`. The popover is a
modal focus-trapped `role="dialog"` with `aria-modal="true"` named “Choose a
persona”, Escape closing and focus returning to the trigger; outside
interaction closes it. The inline variant is a labelled `role="region"` with
Back, and selection/Back return focus to `returnFocusRef` (or the trigger).
Rows are native buttons with `aria-current`, an accessible name of name +
scope, and `aria-describedby` wiring description, hidden state text
(Current/Default/Pending/Archived/Not available + reason/Managed/Read-only),
reply language/tools summary and tag chips; tag chips contain no nested
interactive elements. Unavailable markers use warning/outline tone. The tag
filter bar is a labelled `role="group"` of native `aria-pressed` toggle
buttons with a focus ring and 44 px `max-sm` targets; selections update
`aria-pressed`, Enter/Space activate a chip, Tab reaches chips in DOM order
and ArrowDown moves to the first enabled row. Filter-empty states announce
`noMatchForTags` through a `role="status"` live region. ArrowDown/ArrowUp/
Home/End walk rows; Enter on the search field selects the first enabled row;
the current row scrolls into view. The collapsible search toggle is a named
icon button (`labels.searchButton`, default “Search personas”) with
`aria-expanded`, `aria-controls` while open, a focus ring and a 44 px `max-sm`
target; opening focuses the input and collapsing returns focus to the toggle
(collapsing clears the query). When `autoFocusSearch` is true the picker opens
focus on the toggle (or the input when the search is initially open); hidden
inputs are never focused. Escape in the search field clears then collapses
without closing the dialog. Roving tabindex is not applied: Tab walks every
row/action in DOM order and arrows move between rows (documented behavior).
Transitions are disabled under reduced motion. The panel width is
`min(22.5rem, calc(100vw - 2rem))` and its max height is
`min(78vh, 560px)`; the middle list scrolls internally, so the 320 px rail
stays readable and nothing clips. Clean under jest-axe closed, open (search
collapsed and expanded), loading, empty, error, inline, RTL and with tag
filters active or empty; see [accessibility.md](../accessibility.md).

## related

[`profile-switcher`](./profile-switcher.md), [`persona-fields`](./persona-fields.md),
[`combobox`](./combobox.md), [`search-input`](./search-input.md),
[`badge`](./badge.md), [`empty-state`](./empty-state.md),
[`error-banner`](./error-banner.md), [`skeleton`](./skeleton.md).
