# PersonaSwitchStrip

Presentational pending/queued/undo/stop-and-switch/blocked/archived/error
strip shared by product chat surfaces. Shows status text with bidi-isolated
persona names, state-appropriate actions (Undo, Stop and switch, Retry,
Dismiss), live-region semantics and token tones. Presentational and
controlled — the app owns pending state, message queueing and API calls.

## import

```ts
import {
  PersonaSwitchStrip,
  type PersonaSwitchStripState,
  type PersonaSwitchStripLabels,
  type PersonaSwitchStripProps,
} from '@neuronection/assistant-ui/persona-switch-strip'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `state` | `'pending' \| 'queued' \| 'undo' \| 'stop-and-switch' \| 'blocked' \| 'archived' \| 'error'` | — | Visual, copy and live-region state. |
| `pendingName` / `activeName` | `string` | — | Authored persona names interpolated into state copy and isolated in `<bdi>`. |
| `reason` | `string` | — | Optional reason appended to the state message (blocked/error/stale details). |
| `onUndo` | `() => void` | — | Renders Undo in `pending`, `queued` and `undo` states. |
| `onStopAndSwitch` | `() => void` | — | Renders Stop and switch in `pending`, `queued` and `stop-and-switch` states. |
| `onRetry` | `() => void` | — | Renders Retry in `blocked` and `error` states. |
| `onDismiss` | `() => void` | — | Renders the named Dismiss button when provided. |
| `busy` | `boolean` | `false` | Marks the strip `aria-busy` and disables actions. |
| `labels` | `Partial<PersonaSwitchStripLabels>` | English defaults | State message functions and action labels. |

## controlled contract

State and names are host-controlled data; actions are callbacks. The strip
never starts or stops a request itself. `pending`/`queued` mark pending
changes, `undo` exposes an undo affordance, `stop-and-switch` accompanies a
running reply, `archived` reports an archived previous persona, and `blocked`/
`error` report refusal/failure with optional `reason`.

## live-region semantics

`pending`, `queued`, `undo`, `stop-and-switch` and `archived` render
`role="status"` with `aria-live="polite"`; `blocked` and `error` render
`role="alert"` with `aria-live="assertive"`. The strip owns the live
announcement for pending changes — `PersonaTrigger` includes pending state in
its accessible name but is not a live region, so there is no double
announcement.

## label / i18n contract

`labels` merges over English defaults: state messages `pending(pendingName,
activeName?)`, `queued(...)`, `undo(...)`, `stopAndSwitch(...)`,
`blocked(...)`, `archived(...)`, `error(...)`, and action labels
`undoAction`, `stopAndSwitchAction`, `retryAction`, `dismissAction`. Persona
names are authored data and never translated by the library.

## examples

```tsx
<PersonaSwitchStrip
  state="pending"
  pendingName={pending.name}
  activeName={active.name}
  onUndo={clearPending}
  onStopAndSwitch={stopAndSwitch}
  onDismiss={dismiss}
  labels={{
    pending: (pending, active) =>
      t('personas.switch.pending', { pending, active }),
    undoAction: t('common.undo'),
    dismissAction: t('common.dismiss'),
  }}
/>
```

## accessibility

Messages are wrapped in `<bdi>` with `break-words`; the strip uses logical
spacing and swaps roles/live politeness per state as described above.
Actions are native buttons with focus-visible rings, Enter/Space activation
and 44 px `max-sm` targets; tone uses warning/danger/success tokens, never
colour alone (icons are decorative and copy carries state). Transitions
respect reduced motion. Clean under jest-axe in every state and RTL; see
[accessibility.md](../accessibility.md#status--feedback).

## related

[`persona-switcher`](./persona-switcher.md), [`undo-notice`](./undo-notice.md),
[`error-banner`](./error-banner.md).
