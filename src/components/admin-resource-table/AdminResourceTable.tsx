import * as React from 'react'
import { ArrowDown, ArrowUp, Boxes, ChevronsUpDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Badge, type BadgeProps } from '../badge/Badge'
import { Button } from '../button/Button'
import { EmptyState } from '../empty-state/EmptyState'
import { ErrorBanner } from '../error-banner/ErrorBanner'
import { SearchInput } from '../search-input/SearchInput'
import { SelectionBar } from '../selection-bar/SelectionBar'
import { Spinner } from '../spinner/Spinner'
import { ScrollRegion } from '../scroll-region'

export type AdminResourceSortDirection = 'asc' | 'desc'

export interface AdminResourceSort {
  key: string
  direction: AdminResourceSortDirection
}

export interface AdminResourceFilterOption {
  value: string
  label: string
}

export interface AdminResourceFilter {
  key: string
  label: string
  value: string
  options: AdminResourceFilterOption[]
}

export type AdminResourceBadgeTone =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'success'
  | 'warning'
  | 'danger'
  | 'ai'

export interface AdminResourceBadge {
  label: string
  variant?: AdminResourceBadgeTone
}

export interface AdminResourceColumn {
  key: string
  label: string
  sortable?: boolean
  align?: 'start' | 'end'
}

export interface AdminResourceRow {
  id: string
  cells: Record<string, React.ReactNode>
  /** Accessible name used for selection and row-action groups. Defaults to `id`. */
  label?: string
  status?: AdminResourceBadge
  scope?: AdminResourceBadge
  isDefault?: boolean
}

export interface AdminResourceTableLabels {
  searchLabel: string
  searchPlaceholder: string
  filtersLabel: string
  actions: string
  selectAll: string
  selectRow: (label: string) => string
  status: string
  scope: string
  defaultBadge: string
  empty: string
  emptyFiltered: string
  loading: string
  resultCount: (shown: number, total: number) => string
  selectionCount: (count: number) => string
  clearSelection: string
  bulkLimitReached: (max: number) => string
  previousPage: string
  nextPage: string
  page: (page: number, totalPages: number) => string
  retry: string
}

export interface AdminResourceTableProps {
  caption: string
  columns: AdminResourceColumn[]
  rows: AdminResourceRow[]
  query: string
  page: number
  total: number
  onQueryChange?: (query: string) => void
  sort?: AdminResourceSort | null
  onSortChange?: (sort: AdminResourceSort) => void
  filters?: AdminResourceFilter[]
  onFilterChange?: (key: string, value: string) => void
  pageSize?: number
  onPageChange?: (page: number) => void
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  bulkMax?: number
  bulkActions?: React.ReactNode
  rowActions?: (row: AdminResourceRow) => React.ReactNode
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  emptyIcon?: LucideIcon
  labels?: Partial<AdminResourceTableLabels>
  className?: string
}

const defaultLabels: AdminResourceTableLabels = {
  searchLabel: 'Search resources',
  searchPlaceholder: 'Search…',
  filtersLabel: 'Filters',
  actions: 'Actions',
  selectAll: 'Select all rows',
  selectRow: (label) => `Select ${label}`,
  status: 'Status',
  scope: 'Scope',
  defaultBadge: 'Default',
  empty: 'No resources',
  emptyFiltered: 'No resources match your filters',
  loading: 'Loading resources…',
  resultCount: (shown, total) => `Showing ${shown} of ${total}`,
  selectionCount: (count) => `${count} selected`,
  clearSelection: 'Clear selection',
  bulkLimitReached: (max) => `Bulk actions are limited to ${max} rows.`,
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (page, totalPages) => `Page ${page} of ${totalPages}`,
  retry: 'Retry',
}

const badgeVariant: Record<
  AdminResourceBadgeTone,
  NonNullable<BadgeProps['variant']>
> = {
  default: 'default',
  secondary: 'secondary',
  outline: 'outline',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  ai: 'ai',
}

function renderBadge(badge: AdminResourceBadge) {
  return <Badge variant={badgeVariant[badge.variant ?? 'secondary']}>{badge.label}</Badge>
}

function selectionHasActiveFilters(
  query: string,
  filters: AdminResourceFilter[],
): boolean {
  return (
    query.trim().length > 0 ||
    filters.some((filter) => filter.value !== '' && filter.value !== 'all')
  )
}

export const AdminResourceTable = React.forwardRef<
  HTMLDivElement,
  AdminResourceTableProps
>(function AdminResourceTable(
  {
    caption,
    columns,
    rows,
    query,
    page,
    total,
    onQueryChange,
    sort = null,
    onSortChange,
    filters = [],
    onFilterChange,
    pageSize = 20,
    onPageChange,
    selectedIds = [],
    onSelectionChange,
    bulkMax,
    bulkActions,
    rowActions,
    loading = false,
    error = null,
    onRetry,
    emptyIcon,
    labels: labelsProp,
    className,
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultLabels, ...labelsProp }),
    [labelsProp],
  )
  const uid = React.useId()
  const selectAllRef = React.useRef<HTMLInputElement>(null)
  const selectable = typeof onSelectionChange === 'function'
  const selected = React.useMemo(() => new Set(selectedIds), [selectedIds])
  const pageIds = React.useMemo(() => rows.map((row) => row.id), [rows])
  const allOnPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id))
  const someOnPageSelected = pageIds.some((id) => selected.has(id))
  const capReached = bulkMax !== undefined && selected.size >= bulkMax
  const overCap = bulkMax !== undefined && selected.size > bulkMax
  const showStatus = rows.some((row) => row.status !== undefined)
  const showScope = rows.some((row) => row.scope !== undefined)
  const showDefault = rows.some((row) => row.isDefault !== undefined)
  const showActions = Boolean(rowActions)
  const activeFilters = selectionHasActiveFilters(query, filters)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someOnPageSelected && !allOnPageSelected
    }
  }, [someOnPageSelected, allOnPageSelected])

  const updateSelection = (next: string[]) => {
    onSelectionChange?.(next)
  }

  const toggleAll = () => {
    if (allOnPageSelected) {
      updateSelection(selectedIds.filter((id) => !pageIds.includes(id)))
      return
    }
    const room =
      bulkMax === undefined ? Number.POSITIVE_INFINITY : Math.max(0, bulkMax - selected.size)
    const toAdd = pageIds.filter((id) => !selected.has(id)).slice(0, room)
    updateSelection([...selectedIds, ...toAdd])
  }

  const toggleRow = (id: string) => {
    if (selected.has(id)) {
      updateSelection(selectedIds.filter((candidate) => candidate !== id))
      return
    }
    if (capReached) return
    updateSelection([...selectedIds, id])
  }

  const toggleSort = (column: AdminResourceColumn) => {
    if (!column.sortable || !onSortChange) return
    const direction: AdminResourceSortDirection =
      sort?.key === column.key && sort.direction === 'asc' ? 'desc' : 'asc'
    onSortChange({ key: column.key, direction })
  }

  const sortState = (column: AdminResourceColumn): 'none' | 'ascending' | 'descending' => {
    if (sort?.key !== column.key) return 'none'
    return sort.direction === 'asc' ? 'ascending' : 'descending'
  }

  return (
    <div
      ref={ref}
      data-as="admin-resource-table"
      className={cn('space-y-3', className)}
    >
      {onQueryChange || (filters.length > 0 && onFilterChange) ? (
        <div
          data-as="admin-resource-table-toolbar"
          className="flex flex-wrap items-end gap-2"
        >
          {onQueryChange ? (
            <SearchInput
              value={query}
              onChange={onQueryChange}
              placeholder={labels.searchPlaceholder}
              ariaLabel={labels.searchLabel}
              className="min-w-56 flex-1"
            />
          ) : null}
          {filters.length > 0 && onFilterChange ? (
            <div
              data-as="admin-resource-table-filters"
              role="group"
              aria-label={labels.filtersLabel}
              className="flex flex-wrap items-end gap-2"
            >
              {filters.map((filter) => {
                const id = `${uid}-filter-${filter.key}`
                return (
                  <div key={filter.key} className="flex flex-col gap-1">
                    <label
                      htmlFor={id}
                      className="text-[11px] font-medium uppercase tracking-wider text-[var(--as-muted-fg)]"
                    >
                      {filter.label}
                    </label>
                    <select
                      id={id}
                      value={filter.value}
                      onChange={(event) =>
                        onFilterChange(filter.key, event.target.value)
                      }
                      className="h-9 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] px-2 text-sm text-[var(--as-fg)] focus-visible:border-[var(--as-focus-ring)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--as-focus-ring)]"
                    >
                      {filter.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      <p
        data-as="admin-resource-table-result-count"
        role="status"
        aria-live="polite"
        className="text-xs text-[var(--as-muted-fg)]"
      >
        {labels.resultCount(rows.length, total)}
      </p>

      {error ? (
        <ErrorBanner
          message={error}
          action={
            onRetry ? (
              <Button type="button" size="sm" variant="outline" onClick={onRetry}>
                {labels.retry}
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {selectable && selected.size > 0 ? (
        <SelectionBar
          count={selected.size}
          onClear={() => updateSelection([])}
          countLabel={labels.selectionCount(selected.size)}
          clearLabel={labels.clearSelection}
        >
          {overCap ? null : bulkActions}
          {bulkMax !== undefined && selected.size >= bulkMax ? (
            <span data-as="admin-resource-table-bulk-cap" className="text-xs text-[var(--as-muted-fg)]">
              {labels.bulkLimitReached(bulkMax)}
            </span>
          ) : null}
        </SelectionBar>
      ) : null}

      {loading ? (
        <div
          data-as="admin-resource-table-loading"
          role="status"
          className="flex items-center justify-center gap-2 rounded-[var(--as-radius)] border border-[var(--as-border)] py-10"
        >
          <Spinner size="md" />
          <span className="text-sm text-[var(--as-muted-fg)]">{labels.loading}</span>
        </div>
      ) : rows.length === 0 ? (
        error ? null : (
          <EmptyState
            icon={emptyIcon ?? Boxes}
            title={activeFilters ? labels.emptyFiltered : labels.empty}
            compact
          />
        )
      ) : (
        <ScrollRegion label={caption} className="rounded-[var(--as-radius)] border border-[var(--as-border)]">
          <table className="w-full text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-[var(--as-muted)] text-start">
              <tr>
                {selectable ? (
                  <th scope="col" className="w-10 px-3 py-2.5">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      aria-label={labels.selectAll}
                      checked={allOnPageSelected}
                      onChange={toggleAll}
                      className="size-4 accent-[var(--as-primary)]"
                    />
                  </th>
                ) : null}
                {columns.map((column) => {
                  const sorted = sortState(column)
                  const sortable = Boolean(column.sortable && onSortChange)
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      aria-sort={sortable ? sorted : undefined}
                      className={cn(
                        'px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)]',
                        column.align === 'end' ? 'text-end' : 'text-start',
                      )}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1 rounded-[var(--as-radius-sm)] text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)] transition-colors hover:text-[var(--as-fg)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)]',
                            column.align === 'end' && 'flex-row-reverse',
                          )}
                        >
                          <span>{column.label}</span>
                          {sorted === 'none' ? (
                            <ChevronsUpDown className="size-3.5" aria-hidden />
                          ) : sorted === 'ascending' ? (
                            <ArrowUp className="size-3.5" aria-hidden />
                          ) : (
                            <ArrowDown className="size-3.5" aria-hidden />
                          )}
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  )
                })}
                {showStatus ? (
                  <th scope="col" className="px-4 py-2.5 text-start text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)]">
                    {labels.status}
                  </th>
                ) : null}
                {showScope ? (
                  <th scope="col" className="px-4 py-2.5 text-start text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)]">
                    {labels.scope}
                  </th>
                ) : null}
                {showDefault ? (
                  <th scope="col" className="px-4 py-2.5 text-start text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)]">
                    {labels.defaultBadge}
                  </th>
                ) : null}
                {showActions ? (
                  <th scope="col" className="px-4 py-2.5 text-end text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)]">
                    {labels.actions}
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[color-mix(in_srgb,var(--as-border)_55%,transparent)]">
              {rows.map((row) => {
                const rowLabel = row.label ?? row.id
                const rowSelected = selected.has(row.id)
                return (
                  <tr key={row.id} className="bg-[var(--as-surface-raised)]">
                    {selectable ? (
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={labels.selectRow(rowLabel)}
                          checked={rowSelected}
                          disabled={!rowSelected && capReached}
                          onChange={() => toggleRow(row.id)}
                          className="size-4 accent-[var(--as-primary)]"
                        />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          'px-4 py-3 align-top text-[var(--as-fg)]',
                          column.align === 'end' ? 'text-end' : 'text-start',
                        )}
                      >
                        {row.cells[column.key] ?? null}
                      </td>
                    ))}
                    {showStatus ? (
                      <td className="px-4 py-3 align-top">
                        {row.status ? renderBadge(row.status) : null}
                      </td>
                    ) : null}
                    {showScope ? (
                      <td className="px-4 py-3 align-top">
                        {row.scope ? renderBadge(row.scope) : null}
                      </td>
                    ) : null}
                    {showDefault ? (
                      <td className="px-4 py-3 align-top">
                        {row.isDefault ? (
                          <Badge variant="outline">{labels.defaultBadge}</Badge>
                        ) : null}
                      </td>
                    ) : null}
                    {showActions ? (
                      <td className="px-4 py-3 align-top">
                        <div
                          role="group"
                          aria-label={`${labels.actions} — ${rowLabel}`}
                          className="flex flex-wrap items-center justify-end gap-1"
                        >
                          {rowActions?.(row)}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </ScrollRegion>
      )}

      {onPageChange && total > pageSize ? (
        <div
          data-as="admin-resource-table-pagination"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            {labels.previousPage}
          </Button>
          <span className="text-xs text-[var(--as-muted-fg)]">
            {labels.page(page, totalPages)}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            {labels.nextPage}
          </Button>
        </div>
      ) : null}
    </div>
  )
})
