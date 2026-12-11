# ToolAccessMatrix

Controlled tool-access editor for persona settings: grouped fieldsets of
switches with risk badges, availability reasons, and a per-group select-all
with an indeterminate state. Always-on infrastructure renders as fixed rows
without a switch. Presentational only — the app owns entitlement, authorization,
validation and the save.

The matrix is a **filter, never a grant**: selecting tools selects a closed set
of tools the caller already holds; it never unlocks a tool. The host renders the
header copy (“A persona can narrow the tools you already have. It can't unlock
new ones.”) and the “You have N of M optional tools” summary.

## import

```ts
import { ToolAccessMatrix } from '@neuronection/assistant-ui/tool-access-matrix'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ToolAccessItem[]` | — | Rows, grouped in first-seen order by `group`. |
| `selected` | `string[]` | — | Selected tool keys. |
| `onChange` | `(selected: string[]) => void` | — | Row toggle and group action both emit the full next selection. |
| `onSetGroup` | `(group: string, checked: boolean) => void` | — | Additional group-intent event (the resulting set still arrives through `onChange`). |
| `labels` | `Partial<ToolAccessMatrixLabels>` | — | All strings. |
| `className` | `string` | — | Merged onto the root. |

`ToolAccessItem`:

| Field | Type | Description |
| --- | --- | --- |
| `key` | `string` | Tool key sent back in `selected`. |
| `label` | `string` | Row label and switch accessible name. |
| `description` | `string` | One-line description wired through `aria-describedby`. |
| `group` | `string` | Fieldset legend, e.g. “Read your data” or “Always available (fixed)”. |
| `risk` | `'read' \| 'external' \| 'state-changing' \| 'destructive' \| 'phi'` | Risk badge (Read / External / Needs approval / Always requires approval / PHI). |
| `requiresApproval` | `boolean` | Adds “Needs approval” when the risk badge does not already say it. |
| `available` | `boolean` | `false` renders a disabled switch named with `reason`. |
| `reason` | `string` | Named reason for unavailable or fixed rows. |
| `alwaysOn` | `boolean` | Fixed row: no switch, “Always available” badge, never counted by group select-all. |

## controlled contract

The component never filters by entitlement, never guesses defaults and never
drops a stale key. It renders what the app passes:

- a group select-all selects only the group's **available, non-always-on** rows;
  clearing removes every key in the group, including a selected-but-now-
  unavailable row the app must remove before save
- the select-all checkbox is `indeterminate` when some but not all selectable
  rows are selected; a group with no selectable rows disables it
- `alwaysOn` rows are excluded from counts and carry no switch
- `available: false` rows keep their checked state when the app still lists the
  key, so the “selected but no longer available” case is visible and Save stays
  app-blocked
- a selected key absent from `items` is **not dropped silently**: it renders in
  a final “Unavailable — remove” fieldset with a disabled checked switch and a
  named Remove action; Remove emits `onChange` without that key. The component
  deliberately does not auto-reconcile, so the app can show the removal and
  audit it
- `forwardRef` lands on the root.

## label / i18n contract

All copy comes from `labels`: `selectGroup(group)`,
`groupCount(selected, available)`, `alwaysAvailable`,
`alwaysAvailableReason`, `unavailable`, `requiresApproval`, `riskRead`,
`riskExternal`, `riskNeedsApproval`, `riskAlwaysApproval`, `riskPhi`, `empty`,
`staleGroup`, `staleTool(key)`, `staleReason`, `remove`, `removeTool(label)`.
Risk labels are text, never colour alone. Tool labels are data.

## examples

```tsx
<ToolAccessMatrix
  items={tools.map((tool) => ({
    key: tool.key,
    label: tool.label,
    description: tool.description,
    group: tool.group,
    risk: tool.risk,
    requiresApproval: tool.requiresApproval,
    available: tool.entitled,
    reason: tool.unavailableReason,
    alwaysOn: tool.alwaysOn,
  }))}
  selected={selectedTools}
  onChange={setSelectedTools}
  onSetGroup={(group, checked) => trackGroupIntent(group, checked)}
  labels={{
    selectGroup: (group) => t('tools.selectGroup', { group }),
    groupCount: (selected, available) =>
      t('tools.groupCount', { selected, available }),
    unavailable: t('tools.notAvailable'),
  }}
/>
```

## accessibility

Each group is a `<fieldset>` with a `<legend>`; the select-all is a labelled
native checkbox whose `indeterminate` state reflects the partial selection.
Each optional row is a native `role="switch"` button with `aria-checked`, an
accessible name from the row label, and description/reason wired through
`aria-describedby`. Unavailable switches are disabled; always-on rows contain
no interactive control and expose “Always available” as text. Stale selected
keys render in a separate “Unavailable — remove” fieldset: the disabled checked
switch is named from the key and the Remove button carries `removeTool(label)`
as its accessible name. Risk and approval markers are text badges, so colour is
never the only signal. Clean under jest-axe default, partial, unavailable,
stale and RTL; see [accessibility.md](../accessibility.md).

## related

[`switch-row`](./switch-row.md), [`badge`](./badge.md),
[`field-label`](./field-label.md), [`empty-state`](./empty-state.md),
[`settings-shell`](./settings-shell.md).
