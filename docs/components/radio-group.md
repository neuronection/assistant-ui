# RadioGroup

Native radio inputs grouped under a labelled `role="radiogroup"` with
hint/error wiring.

## import

```ts
import { RadioGroup, type RadioOption } from '@neuronection/assistant-ui/radio-group'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `name` | `string` | — | shared radio input name |
| `options` | `RadioOption[]` | — | `{ value, label, hint?, disabled? }` |
| `value` / `onValueChange` | `string` / `(v) => void` | — | controlled |
| `defaultValue` | `string` | — | uncontrolled start |
| `label` | `ReactNode` | — | group label (`aria-labelledby`) |
| `hint` / `error` | `ReactNode` / `string` | — | description/error |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | layout |

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): native radio
keyboard semantics (arrows move within the group), labelled group,
`aria-describedby` error.
