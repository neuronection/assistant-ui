# ScrollRegion

Focusable, labelled scroll container (`role="region"`, `tabIndex=0`) so
keyboard and screen-reader users can reach and scroll overflowing areas.

## import

```ts
import { ScrollRegion } from '@neuronection/assistant-ui/scroll-region'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `label` | `string` | — | required accessible name (`aria-label`) |
| `maxHeight` | `number \| string` | — | number → px |
| `hideScrollbar` | `boolean` | `false` | hides the visual scrollbar |
| `className` / `style` | — | — | merged |

## controlled contract

Presentational wrapper only. `ref` forwards to the scroll element.

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): focusable
`role="region"` with `aria-label`; `tabIndex=0`; focus-visible outline.
