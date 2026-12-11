# AdminResourceEditor

Layout and validation shell for editing one admin resource. The app composes
the fields; the shell owns the page structure, controlled `mode`, dirty /
saving / saved / error / validation slots and the save/cancel affordances. It
never persists anything and imposes no single persistence model (ADR-0080).

## import

```ts
import { AdminResourceEditor } from '@neuronection/assistant-ui/admin-resource-editor'
```

## modes

| Mode | Shape |
| --- | --- |
| `instant` | Fields save as they change. No save/cancel buttons; a status line reports dirty/saving/saved. |
| `save-bar` | Fields plus an action bar with Save/Cancel. Save is disabled until `dirty`; Enter submits the form. |
| `card` | The `save-bar` behavior wrapped in a bordered surface, suitable beside other cards. |

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'instant' \| 'save-bar' \| 'card'` | — | Required layout/persistence shape. |
| `title` | `ReactNode` | — | Heading; also labels the region. |
| `description` | `ReactNode` | — | Supporting copy under the title. |
| `children` | `ReactNode` | — | The app-composed fields. |
| `dirty` | `boolean` | `false` | Enables Save and shows “Unsaved changes”. |
| `saving` | `boolean` | `false` | Disables actions, shows a spinner and “Saving…”. |
| `saved` | `boolean` | `false` | Shows “Saved” when not dirty or saving. |
| `error` | `string \| null` | `null` | Save error banner (`role="alert"`). |
| `validation` | `ReactNode` | — | Validation summary/field-slot content above the fields. |
| `onSave` | `() => void` | — | Save event (submit button or form Enter). |
| `onCancel` | `() => void` | — | Cancel/revert event. |
| `onRetry` | `() => void` | — | Adds a retry action to the error banner. |
| `footer` | `ReactNode` | — | Extra controls between the status and Save/Cancel. |
| `labels` | `Partial<AdminResourceEditorLabels>` | — | `save`, `saving`, `saved`, `cancel`, `retry`, `unsavedChanges`. |
| `className` | `string` | — | Merged onto the root `<section>`. |

Extends `React.ComponentProps<'section'>` (without `title`); `forwardRef` lands
on the section.

## controlled contract

`mode`, `dirty`, `saving`, `saved`, `error` and `validation` are props; the app
owns the form state and the mutation. `onSave` fires from the submit button or
an Enter submit in `save-bar`/`card`, only while `dirty` and not `saving`.
`instant` renders no actions and leaves saving to the field handlers. Never
treat `dirty` or the UI as authorization — the server is authoritative.

## labels & i18n

All strings come from `labels` (partial merge over English defaults); apps pass
translated strings at the call site. Field labels, hints and validation text
are app-composed inside `children`/`validation`.

## examples

instant:

```tsx
<AdminResourceEditor
  mode="instant"
  title={t('settings.webSearch')}
  saved={saved}
  dirty={dirty}
>
  <SwitchRow label={t('settings.enabled')} checked={enabled} onCheckedChange={setEnabled} />
</AdminResourceEditor>
```

save-bar:

```tsx
<AdminResourceEditor
  mode="save-bar"
  title={t('ai.configuration')}
  dirty={dirty}
  saving={saving}
  error={error}
  onRetry={retry}
  validation={validationSummary}
  onSave={submit}
  onCancel={reset}
>
  <ModelPicker … />
</AdminResourceEditor>
```

card with destructive confirmation handled by the app:

```tsx
<AdminResourceEditor mode="card" title={t('provider.general')} dirty={dirty} onSave={save}>
  <ProviderForm … />
</AdminResourceEditor>
```

## accessibility

The root is a `<section>` labelled by its heading when `title` is given. In
`save-bar`/`card` the fields and actions form one `<form>`; Enter submits.
Status text is a `role="status"` live region; errors are `role="alert"` with an
optional labelled Retry. Native buttons carry Save/Cancel names. Clean under
jest-axe in all modes and under `dir="rtl"`.

## related

[`admin-resource-table`](./admin-resource-table.md),
[`confirmation-modal`](./confirmation-modal.md),
[`input`](./input.md), [`switch-row`](./switch-row.md).
