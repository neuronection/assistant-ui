# Tabs

Accessible tabs: `role="tablist"`/`tab`/`tabpanel`, roving tabindex,
Arrow/Home/End keyboard navigation with selection following focus, and a
horizontally scrollable tab row for long localized labels.

## import

```ts
import { Tabs, type TabItem } from '@neuronection/assistant-ui/tabs'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `items` | `TabItem[]` | — | `{ value, label, icon?, disabled?, content? }` |
| `value` | `string` | — | controlled active tab |
| `onValueChange` | `(value: string) => void` | — | |
| `ariaLabel` | `string` | — | tablist accessible name |
| `children` | `ReactNode` | — | overrides `TabItem.content` |
| `panelClassName` | `string` | — | panel class |

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): tablist/tab/
tabpanel pattern, roving tabIndex, ArrowLeft/Right/Up/Down/Home/End move
selection, disabled tabs skipped.
