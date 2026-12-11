# ConfirmationModal

Ready-made destructive/confirm dialog on the [`Modal`](./modal.md) compound:
icon tile, title/description, cancel + confirm (loading-capable) buttons.

## import

```ts
import { ConfirmationModal } from '@neuronection/assistant-ui/confirmation-modal'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `open` | `boolean` | — | controlled |
| `onOpenChange` | `(open: boolean) => void` | — | Escape/× report `false` |
| `title` | `string` | — | |
| `description` | `string` | — | |
| `confirmLabel` | `string` | `'Confirm'` | |
| `cancelLabel` | `string` | `'Cancel'` | |
| `destructive` | `boolean` | `false` | danger icon tint + destructive confirm button |
| `busy` | `boolean` | `false` | confirm shows a spinner, both actions disable |
| `onConfirm` | `() => void` | — | |
| `icon` | `LucideIcon` | `AlertTriangle` | |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'sm'` | |
| `closeLabel` | `string` | `'Close'` | |
| `typedEcho` | `ConfirmationModalTypedEcho` | — | opt-in typed-echo confirmation (see below) |

`typedEcho`:

| field | type | description |
| --- | --- | --- |
| `label` | `string` | Instruction and default accessible label of the confirmation field; include the echo phrase the app wants typed. |
| `expected` | `string` | Exact server-echo value; Confirm stays disabled until the draft matches. |
| `inputLabel` | `string` | Optional separate visible/accessible label for the input. |
| `placeholder` | `string` | Optional input placeholder. |
| `hint` | `string` | Optional help text under the input. |
| `mismatchLabel` | `string` | Shown after the field is touched with a non-matching value (default `The text does not match.`). |

With `typedEcho`, `onConfirm` receives the matched draft as its first argument.

## controlled contract

`open` + `onOpenChange` + `onConfirm`. Await your mutation, keep `busy` up
while it runs, close from the app when it resolves. Escape while busy
reports `onOpenChange(false)` — gate in the handler if you must block.

`typedEcho` is a UI gate over the server’s real check: the app still sends and
verifies the echo server-side (A5 — a UI-only confirmation is not enforcement).
The field resets whenever the dialog opens or `expected` changes.

## labels & i18n

`title`/`description`/`confirmLabel`/`cancelLabel` and every `typedEcho` field
are app strings. `typedEcho.label` is the instruction, so include the
product-localized echo phrase there (or in `hint`).

## examples

minimal:

```tsx
<ConfirmationModal
  open={open}
  onOpenChange={setOpen}
  title="Delete note?"
  description="This cannot be undone."
  destructive
  onConfirm={remove}
/>
```

realistic (study pattern with a `useConfirm` hook):

```tsx
const ok = await confirm({
  title: t('settings.deleteProvider'),
  description: t('settings.confirmDeleteProvider'),
  confirmLabel: t('settings.deleteProvider'),
  cancelLabel: t('common.cancel'),
  destructive: true,
})
if (ok) remove.mutate(provider.id)
```

## accessibility

See [accessibility.md](../accessibility.md#overlays): Enter on confirm fires
`onConfirm`, Escape reports `onOpenChange(false)`, busy disables both
actions; inherits `Modal`'s focus restoration. With `typedEcho`, the field
autofocuses, carries a label and hint, announces a mismatch as `role="alert"`
after blur, and Confirm stays disabled until the exact echo matches.

## related

[`Modal`](./modal.md), [`FormModal`](./form-modal.md), [`Button`](./button.md).
