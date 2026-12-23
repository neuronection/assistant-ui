# Checkbox

Native checkbox with label/hint/error wiring (`aria-invalid`,
`aria-describedby`, error `role="alert"`).

## import

```ts
import { Checkbox } from '@neuronection/assistant-ui/checkbox'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `label` | `ReactNode` | — | `<label htmlFor>` |
| `hint` | `ReactNode` | — | helper line |
| `error` | `string` | — | `role="alert"` error |
| `containerClassName` | `string` | — | wrapper class |

Extends `React.ComponentProps<'input'>` minus `type`; native `checked` /
`onChange` / `indeterminate` via ref.

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): native checkbox
semantics, label association, error announcement.
