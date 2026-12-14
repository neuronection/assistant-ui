# PersonaVersionHistory

Presentational persona version history and publish dialog:
`PersonaVersionHistory` renders a controlled list of versions with
published/current badges, hashes, notes, compare/restore actions and a diff
slot; `PersonaPublishDialog` composes `FormModal` + `Textarea` around a diff
slot, change-note field, required-note gate, dirty guard, submitting state
and error display. The app owns persistence, hashing, diff rendering and
conflict handling.

## import

```ts
import {
  PersonaVersionHistory,
  PersonaPublishDialog,
  type PersonaVersion,
  type PersonaVersionHistoryLabels,
  type PersonaVersionHistoryProps,
  type PersonaPublishDialogLabels,
  type PersonaPublishDialogProps,
} from '@neuronection/assistant-ui/persona-version-history'
```

## props — `PersonaVersionHistory`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `versions` | `PersonaVersion[]` | — | `{ id, version, createdAt, published?, current?, contentHash?, note? }[]`. |
| `selectedVersionId` | `string \| null` | `null` | Controlled selected row (highlight + diff context). |
| `onCompare` | `(version: PersonaVersion) => void` | — | Adds the per-row Compare action. |
| `diffSlot` | `ReactNode` | — | Host-rendered diff content; when omitted the diff region shows `labels.diffEmpty`. |
| `onRestore` | `(version: PersonaVersion) => void` | — | Adds the per-row Restore action. |
| `restoringVersion` | `string \| null` | `null` | Version id currently restoring; marks the section/row busy and disables actions. |
| `disabled` | `boolean` | `false` | Disables compare/restore. |
| `labels` | `Partial<PersonaVersionHistoryLabels>` | English defaults | Title, empty, badges, action names, diff label/empty text. |

## props — `PersonaPublishDialog`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` / `onOpenChange` | `boolean` / `(open) => void` | — | Controlled dialog visibility (Radix modal via `FormModal`). |
| `diff` | `ReactNode` | — | Diff/content preview inside the labelled Changes region (`labels.diffEmpty` fallback). |
| `changeNote` / `onChangeNote` | `string` / `(value) => void` | — | Controlled change-note textarea. |
| `noteRequired` | `boolean` | `false` | When true, empty/whitespace note shows an inline error and disables Publish. |
| `dirty` / `dirtyReason` | `boolean` / `string` | `false` / — | Blocks Publish with a visible status explanation (`labels.dirtyNotice(reason)`). |
| `submitDisabled` | `boolean` | `false` | Additional host gate (for example validation failure). |
| `submitting` | `boolean` | `false` | Disables fields/actions and marks Publish busy. |
| `error` | `string \| null` | `null` | Dialog-level `role="alert"` error (including stale-hash/diff-changed copy from the host). |
| `onSubmit` | `() => void` | — | Publish action (only fires when not blocked). |
| `labels` | `Partial<PersonaPublishDialogLabels>` | English defaults | Title, description, field labels, dirty/required copy, action labels, diff labels. |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'lg'` | `FormModal` width. |

## controlled contract

`PersonaVersionHistory` and `PersonaPublishDialog` hold no data state. The
host supplies versions, selection, diff markup, note text, dirty/stale
checks, submitting state and error copy; callbacks report intent. Publish is
disabled while `submitting`, `dirty`, `submitDisabled`, or (with
`noteRequired`) the note is blank; each blocked reason has visible copy.

## label / i18n contract

`PersonaVersionHistoryLabels`: `title`, `empty`, `versionLabel(version)`,
`publishedBadge`, `currentBadge`, `compare`, `compareNamed(version)`,
`restore`, `restoreNamed(version)`, `restoring`, `diffLabel`, `diffEmpty`.
`PersonaPublishDialogLabels`: `title`, `description`, `changeNoteLabel`,
`changeNotePlaceholder`, `changeNoteRequired`, `dirtyNotice(reason?)`,
`diffLabel`, `diffEmpty`, `publish`, `cancel`, `close`. Version numbers,
dates, hashes and authored notes are data, not translated by the library.

## examples

```tsx
<PersonaVersionHistory
  versions={versions}
  selectedVersionId={selectedId}
  onCompare={(version) => setSelectedId(version.id)}
  onRestore={(version) => restoreVersion(version.id)}
  restoringVersion={restoringId}
  diffSlot={<TextDiffView before={before} after={after} />}
/>

<PersonaPublishDialog
  open={publishOpen}
  onOpenChange={setPublishOpen}
  diff={<PersonaDiff draft={draft} published={published} />}
  changeNote={note}
  onChangeNote={setNote}
  noteRequired
  dirty={stale}
  dirtyReason={stale ? t('personas.publish.stale') : undefined}
  submitting={publishing}
  error={publishError}
  onSubmit={publish}
  labels={{ title: t('personas.publish.title') }}
/>
```

## accessibility

The history section is labelled by its heading and marks itself and the
restoring row busy; compare/restore are named native buttons with focus
rings, disabled during restore, and keyboard reachable in DOM order. The
diff region is a labelled `role="region"`. The publish dialog inherits
`Modal`/`FormModal` semantics: labelled `role="dialog"`, focus trap, Escape
reports `onOpenChange(false)` and restores focus, native form submit with
disabled gates; the required-note error is an `aria-invalid` /
`aria-describedby` `role="alert"`, dirty state is `role="status"`, and
dialog errors are `role="alert"`. Clean under jest-axe; see
[accessibility.md](../accessibility.md#overlays).

## related

[`persona-list`](./persona-list.md), [`form-modal`](./form-modal.md),
[`text-diff-view`](./text-diff-view.md), [`modal`](./modal.md).
