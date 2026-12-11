# AdminResourceTable

Generic controlled admin resource list: search (`query`), sort, filters,
pagination, status/scope/default badges, row actions, bulk selection with a
hard cap, and the loading / empty / error states. Built for the family admin
surface — presentational only, no fetching, store, authz or router.

`AdminUserTable` stays the user-specific component and is **not** nested here.
The app decides permissions and hides/disables actions app-side; the server is
always authoritative.

## import

```ts
import { AdminResourceTable } from '@neuronection/assistant-ui/admin-resource-table'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `caption` | `string` | — | Screen-reader `<caption>` and accessible name of the table. |
| `columns` | `AdminResourceColumn[]` | — | `{ key, label, sortable?, align? }`; cells are looked up by `key`. |
| `rows` | `AdminResourceRow[]` | — | The page’s rows (`id`, `cells`, optional `label`, `status`, `scope`, `isDefault`). |
| `query` | `string` | — | Controlled search text. |
| `page` | `number` | — | 1-based current page. |
| `total` | `number` | — | Total row count across pages (result-count label). |
| `onQueryChange` | `(query: string) => void` | — | Enables the search field when provided. |
| `sort` | `AdminResourceSort \| null` | `null` | `{ key, direction: 'asc' \| 'desc' }`. |
| `onSortChange` | `(sort: AdminResourceSort) => void` | — | Sortable column headers call this. |
| `filters` | `AdminResourceFilter[]` | `[]` | `{ key, label, value, options }` rendered as labelled selects. |
| `onFilterChange` | `(key: string, value: string) => void` | — | Enables the filter row when provided. |
| `pageSize` | `number` | `20` | Used to derive the page count for the result/pagination labels. |
| `onPageChange` | `(page: number) => void` | — | Enables the previous/next controls when `total > pageSize`. |
| `selectedIds` | `string[]` | `[]` | Controlled bulk selection. |
| `onSelectionChange` | `(ids: string[]) => void` | — | Enables checkboxes and selection bar. |
| `bulkMax` | `number` | — | Hard cap; rows past the cap cannot be added, and a caller-supplied `selectedIds` already above it withholds the bulk-action slot while the cap message renders. |
| `bulkActions` | `ReactNode` | — | Actions rendered in the selection bar. |
| `rowActions` | `(row: AdminResourceRow) => ReactNode` | — | Per-row actions in a labelled group. |
| `loading` | `boolean` | `false` | Spinner state. |
| `error` | `string \| null` | `null` | Load error banner above the list. |
| `onRetry` | `() => void` | — | Adds a retry action to the error banner. |
| `emptyIcon` | `LucideIcon` | `Boxes` | Empty-state icon. |
| `labels` | `Partial<AdminResourceTableLabels>` | — | Every string, including function labels. |
| `className` | `string` | — | Merged onto the root. |

`AdminResourceRow`:

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Stable row id, used for selection. |
| `cells` | `Record<string, ReactNode>` | Cell content keyed by `column.key`. |
| `label` | `string` | Accessible name for the row (defaults to `id`). |
| `status` | `AdminResourceBadge` | Status badge, rendered in an auto column when any row has one. |
| `scope` | `AdminResourceBadge` | Scope badge (e.g. “Instance”, “Personal”). |
| `isDefault` | `boolean` | Renders the `defaultBadge` label in a Default column. |

`AdminResourceBadge` is `{ label, variant? }` where `variant` matches the
`Badge` variants (`default`, `secondary`, `outline`, `success`, `warning`,
`danger`, `ai`). Badge columns appear when any row on the page has the field;
pass stable page rows during refetch to avoid a header change.

## controlled contract

Fully controlled: the table never slices, filters, sorts or fetches. The app
owns the page’s rows (`rows`), the total, the query, sort, filter values, the
current page and the selected ids, and re-supplies them after each event:

- sort headers toggle `asc → desc` for the same key, else start at `asc`; a
  column is sortable in the DOM only when it declares `sortable` **and**
  `onSortChange` is supplied, so no inoperable `aria-sort` is announced
- header checkbox selects the current page (or clears it) and respects `bulkMax`
- a row checkbox past the cap is disabled; `onSelectionChange` is not called
- if controlled `selectedIds` already exceeds `bulkMax` (a caller bug), the
  bulk-action slot is withheld and the cap message renders; the app should
  clamp its own selection. The clear action stays available.
- pagination is explicit: `page`/`total`/`pageSize` are shown, the app decides
  server paging or client slicing
- empty/filtered-empty is inferred from a non-empty query or a filter value
  other than `''`/`'all'`; pass your own label functions to change the copy

`forwardRef` lands on the root `div[data-as="admin-resource-table"]`.

## label / i18n contract

All strings come from `labels` (partial merge over English defaults). Function
labels interpolate: `selectRow(label)`, `resultCount(shown, total)`,
`selectionCount(count)`, `bulkLimitReached(max)`, `page(page, totalPages)`.
`status`, `scope`, `defaultBadge`, `empty`, `emptyFiltered`, `loading`,
`previousPage`, `nextPage`, `retry`, `clearSelection`, `selectAll`,
`searchLabel`, `searchPlaceholder`, `filtersLabel` and `actions` are plain
strings. Apps translate at the call site.

## examples

minimal:

```tsx
<AdminResourceTable
  caption={t('ai.tasks')}
  columns={[
    { key: 'task', label: t('ai.task'), sortable: true },
    { key: 'model', label: t('ai.model') },
  ]}
  rows={[{ id: task.id, label: task.name, cells: { task: task.name, model: task.model } }]}
  query=""
  page={1}
  total={tasks.length}
/>
```

controlled list:

```tsx
<AdminResourceTable
  caption={t('users.title')}
  columns={[
    { key: 'email', label: t('users.email'), sortable: true },
    { key: 'role', label: t('users.role') },
  ]}
  rows={rows}
  query={query}
  onQueryChange={setQuery}
  sort={sort}
  onSortChange={setSort}
  filters={[
    {
      key: 'status',
      label: t('users.status'),
      value: status,
      options: [{ value: 'all', label: t('common.all') }, /* … */],
    },
  ]}
  onFilterChange={(_, value) => setStatus(value)}
  page={page}
  pageSize={pageSize}
  total={total}
  onPageChange={setPage}
  selectedIds={selectedIds}
  onSelectionChange={setSelectedIds}
  bulkMax={50}
  bulkActions={<Button size="sm">{t('users.deactivateSelected')}</Button>}
  rowActions={(row) => <RowMenu user={row} />}
  loading={loading}
  error={error}
  onRetry={refetch}
/>
```

## accessibility

Native `<table>` with a screen-reader `<caption>`, `scope="col"` headers and
`aria-sort` (`ascending`/`descending`/`none`) on sortable columns. Search and
filters are labelled; the result count is a `role="status"` live region. Bulk
checkboxes are named per row (`selectRow(label)`) and the header checkbox is
`selectAll`; the cap message is visible text. Row actions sit in a labelled
`role="group"`. Pagination buttons are named and disabled at the ends. Empty,
loading and error states render in the same column region; error has `role="alert"`
and an optional retry. Clean under jest-axe in default, empty, loading, error,
selection and RTL states.

## related

[`table`](./table.md), [`admin-user-table`](./admin-user-table.md),
[`admin-resource-editor`](./admin-resource-editor.md),
[`badge`](./badge.md), [`empty-state`](./empty-state.md),
[`error-banner`](./error-banner.md), [`search-input`](./search-input.md),
[`selection-bar`](./selection-bar.md).
