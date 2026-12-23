# Pagination

Controlled previous/next pager. Renders nothing when `pageCount <= 1`.

## import

```ts
import { Pagination } from '@neuronection/assistant-ui/pagination'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `page` | `number` | — | 1-based current page (clamped) |
| `pageCount` | `number` | — | pages; hidden at `<= 1` |
| `onPageChange` | `(page: number) => void` | — | next/previous emit |
| `labels` | `{ nav?, previous?, next?, pageOf? }` | English | inject translated copy |
| `className` | `string` | — | merged onto `<nav>` |

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): labelled `<nav>`,
named prev/next buttons, disabled at bounds.
