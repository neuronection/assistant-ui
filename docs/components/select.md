# Select

Native `<select>` with the Input label/hint/error contract: auto `id`,
`aria-describedby`, `aria-invalid`, error `role="alert"`.

## import

```ts
import { Select } from '@neuronection/assistant-ui/select'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `label` | `ReactNode` | — | `<label htmlFor>` |
| `hint` | `ReactNode` | — | muted helper line |
| `error` | `string` | — | replaces hint, `role="alert"` |
| `containerClassName` | `string` | — | wrapper class |

Extends `React.ComponentProps<'select'>`; pass native `<option>` children.

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): native select
semantics, label association, `aria-invalid` + described-by errors.
