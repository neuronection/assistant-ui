# DataTable

Controlled enterprise table: columns/cell renderers, controlled sort,
density, sticky header/columns, selection, loading/error/empty nodes,
pagination slot, focusable scroll region and optional mobile card fallback.
Presentational only — no fetching, filtering or state ownership.

## import

```ts
import { DataTable, type DataTableColumn, type DataTableSort } from '@neuronection/assistant-ui/data-table'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `columns` | `DataTableColumn<Row>[]` | — | `{ id, header, cell?, sortable?, sticky?, align? }` |
| `rows` | `Row[]` | — | |
| `rowKey` | `(row, index) => string` | — | stable key + row label |
| `caption` / `ariaLabel` | `ReactNode` / `string` | — | caption and scroll-region label |
| `sort` / `onSortChange` | `DataTableSort \| null` | — | controlled sort; cycle asc→desc→null |
| `density` | `'compact' \| 'default' \| 'comfortable'` | `'default'` | cell spacing |
| `stickyHeader` | `boolean` | `false` | sticky `thead` |
| `selectedKeys` / `onSelectionChange` | `string[]` / `(keys) => void` | — | controlled selection |
| `selectable` | `boolean` | `false` | renders row/select-all checkboxes |
| `loading` / `loadingNode` | `boolean` / `ReactNode` | — | `role="status"` state |
| `error` / `errorNode` / `onRetry` | — | — | `role="alert"` + Retry |
| `emptyNode` / `emptyText` | `ReactNode` / `string` | — | empty state |
| `pagination` | `ReactNode` | — | pagination slot |
| `mobileCard` | `(row, index) => ReactNode` | — | card list below `mobileBreakpoint` |
| `maxHeight` | `number \| string` | — | scroll region cap |

## controlled contract

Sort, selection and pagination are entirely host-controlled: emit through
`onSortChange` / `onSelectionChange`; render `<Pagination>` in `pagination`.

## accessibility

See [accessibility.md](../accessibility.md#data-and-forms): `aria-sort` on
sortable headers, named row/select-all checkboxes, focusable named
`ScrollRegion`, `role=status`/`role=alert` data states, `role=tab`-free
native sort buttons.
