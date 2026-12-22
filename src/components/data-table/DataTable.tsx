import * as React from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { cn } from '../../lib/utils'
import { ScrollRegion } from '../scroll-region'

export type DataTableSortDirection = 'asc' | 'desc'
export type DataTableDensity = 'compact' | 'default' | 'comfortable'

export interface DataTableSort {
  columnId: string
  direction: DataTableSortDirection
}

export interface DataTableColumn<Row> {
  id: string
  header: React.ReactNode
  cell?: (row: Row, index: number) => React.ReactNode
  sortable?: boolean
  /** Pin a column to an edge while the rest scrolls horizontally. */
  sticky?: 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  className?: string
  headerClassName?: string
}

export interface DataTableLabels {
  /** Accessible name of the scrollable region (defaults to `ariaLabel`/caption). */
  region?: string
  selectRow?: (rowLabel: string) => string
  selectAll?: string
  previousPage?: string
  nextPage?: string
  retry?: string
}

export interface DataTableProps<Row> extends Omit<React.ComponentProps<'div'>, 'children'> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  rowKey: (row: Row, index: number) => string
  /** Visible table caption (also used as region label fallback). */
  caption?: React.ReactNode
  ariaLabel?: string
  sort?: DataTableSort | null
  onSortChange?: (sort: DataTableSort | null) => void
  density?: DataTableDensity
  stickyHeader?: boolean
  selectedKeys?: string[]
  onSelectionChange?: (keys: string[]) => void
  selectable?: boolean
  loading?: boolean
  loadingNode?: React.ReactNode
  error?: React.ReactNode
  errorNode?: React.ReactNode
  onRetry?: () => void
  emptyNode?: React.ReactNode
  emptyText?: string
  pagination?: React.ReactNode
  mobileCard?: (row: Row, index: number) => React.ReactNode
  mobileBreakpoint?: 'sm' | 'md' | 'lg'
  maxHeight?: number | string
  labels?: DataTableLabels
}

const DENSITY_CELL: Record<DataTableDensity, string> = {
  compact: 'px-2 py-1.5 text-xs',
  default: 'px-3 py-2.5 text-sm',
  comfortable: 'px-4 py-3.5 text-sm',
}
const DENSITY_HEADER: Record<DataTableDensity, string> = {
  compact: 'px-2 py-1.5 text-[11px]',
  default: 'px-3 py-2.5 text-xs',
  comfortable: 'px-4 py-3 text-xs',
}

const DEFAULT_LABELS = {
  selectAll: 'Select all rows',
  selectRow: (label: string) => `Select ${label}`,
}

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  ariaLabel,
  sort = null,
  onSortChange,
  density = 'default',
  stickyHeader = false,
  selectedKeys,
  onSelectionChange,
  selectable = false,
  loading = false,
  loadingNode,
  error,
  errorNode,
  onRetry,
  emptyNode,
  emptyText,
  pagination,
  mobileCard,
  mobileBreakpoint = 'md',
  maxHeight,
  labels,
  className,
  ...props
}: DataTableProps<Row>): React.JSX.Element {
  const selectedSet = React.useMemo(
    () => new Set(selectedKeys ?? []),
    [selectedKeys],
  )
  const selectableActive = selectable && Boolean(onSelectionChange)
  const allSelected =
    selectableActive && rows.length > 0 && rows.every((row, index) => selectedSet.has(rowKey(row, index)))
  const someSelected = selectableActive && rows.some((row, index) => selectedSet.has(rowKey(row, index)))
  const regionLabel =
    labels?.region ?? ariaLabel ?? (typeof caption === 'string' ? caption : 'Data table')
  const errorContent =
    errorNode ?? (error ? String(error) : null)

  const toggleAll = () => {
    if (!onSelectionChange) return
    const keys = rows.map((row, index) => rowKey(row, index))
    onSelectionChange(allSelected ? [] : keys)
  }
  const toggleRow = (key: string) => {
    if (!onSelectionChange) return
    const next = new Set(selectedKeys ?? [])
    if (next.has(key)) next.delete(key)
    else next.add(key)
    onSelectionChange([...next])
  }
  const changeSort = (column: DataTableColumn<Row>) => {
    if (!column.sortable || !onSortChange) return
    if (!sort || sort.columnId !== column.id) {
      onSortChange({ columnId: column.id, direction: 'asc' })
    } else if (sort.direction === 'asc') {
      onSortChange({ columnId: column.id, direction: 'desc' })
    } else {
      onSortChange(null)
    }
  }

  const mobileHidden =
    mobileBreakpoint === 'sm' ? 'sm:hidden' : mobileBreakpoint === 'lg' ? 'lg:hidden' : 'md:hidden'
  const desktopHidden =
    mobileBreakpoint === 'sm' ? 'hidden sm:block' : mobileBreakpoint === 'lg' ? 'hidden lg:block' : 'hidden md:block'
  const alignClass = (align?: DataTableColumn<Row>['align']) =>
    align === 'end' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
  const cellPadding = DENSITY_CELL[density]
  const headerPadding = DENSITY_HEADER[density]

  return (
    <div data-as="data-table" className={cn('w-full min-w-0 space-y-2', className)} {...props}>
      {loading ? (
        <div role="status" aria-live="polite" data-as="data-table-loading">
          {loadingNode ?? (
            <div className="space-y-2 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface-raised)] p-4">
              <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--as-secondary)]" />
              <div className="h-8 w-full animate-pulse rounded bg-[var(--as-secondary)]" />
              <span className="sr-only">Loading…</span>
            </div>
          )}
        </div>
      ) : errorContent ? (
        <div
          role="alert"
          data-as="data-table-error"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--as-radius)] border border-[var(--as-danger)] bg-[var(--as-surface)] px-3 py-2 text-sm text-[var(--as-danger)]"
        >
          <span>{errorContent}</span>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-[var(--as-radius-sm)] border border-[var(--as-border)] bg-[var(--as-surface-raised)] px-2.5 py-1 text-xs font-semibold text-[var(--as-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
            >
              {labels?.retry ?? 'Retry'}
            </button>
          ) : null}
        </div>
      ) : rows.length === 0 ? (
        <div
          data-as="data-table-empty"
          className="rounded-[var(--as-radius)] border border-dashed border-[var(--as-border)] bg-[var(--as-surface-raised)] px-4 py-8 text-center text-sm text-[var(--as-muted-fg)]"
        >
          {emptyNode ?? emptyText ?? 'No data'}
        </div>
      ) : (
        <>
          {mobileCard ? (
            <div className={cn('grid gap-3', mobileHidden)} data-as="data-table-cards">
              {rows.map((row, index) => (
                <div
                  key={rowKey(row, index)}
                  data-as="data-table-card"
                  className="rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface-raised)] p-3"
                >
                  {mobileCard(row, index)}
                </div>
              ))}
            </div>
          ) : null}
          <ScrollRegion
            label={regionLabel}
            maxHeight={maxHeight}
            className={cn(mobileCard ? desktopHidden : undefined, 'rounded-[var(--as-radius)] border border-[var(--as-border)]')}
          >
            <table
              data-as="data-table-table"
              aria-label={ariaLabel}
              className="w-full border-collapse text-[var(--as-fg)]"
            >
              {caption ? (
                <caption className="sr-only">{caption}</caption>
              ) : null}
              <thead
                className={cn(
                  'bg-[var(--as-muted)] text-[var(--as-muted-fg)]',
                  stickyHeader && 'sticky top-0 z-[1]',
                )}
              >
                <tr>
                  {selectableActive ? (
                    <th scope="col" className={cn(headerPadding, 'w-8 text-left')}>
                      <input
                        type="checkbox"
                        aria-label={labels?.selectAll ?? DEFAULT_LABELS.selectAll}
                        checked={allSelected}
                        ref={(node) => {
                          if (node) node.indeterminate = someSelected && !allSelected
                        }}
                        onChange={toggleAll}
                        className="size-4 accent-[var(--as-primary)]"
                      />
                    </th>
                  ) : null}
                  {columns.map((column) => {
                    const active = sort?.columnId === column.id ? sort.direction : null
                    const ariaSort =
                      active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : 'none'
                    const SortIcon =
                      active === 'asc' ? ArrowUp : active === 'desc' ? ArrowDown : ChevronsUpDown
                    return (
                      <th
                        key={column.id}
                        scope="col"
                        aria-sort={column.sortable ? ariaSort : undefined}
                        className={cn(
                          headerPadding,
                          'font-medium uppercase tracking-wide',
                          alignClass(column.align),
                          column.sticky === 'left' && 'sticky left-0 z-[2] bg-[var(--as-muted)]',
                          column.sticky === 'right' && 'sticky right-0 z-[2] bg-[var(--as-muted)]',
                          column.headerClassName,
                        )}
                      >
                        {column.sortable ? (
                          <button
                            type="button"
                            onClick={() => changeSort(column)}
                            className="inline-flex items-center gap-1 rounded-sm font-medium uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
                          >
                            {column.header}
                            <SortIcon className="size-3.5" aria-hidden="true" />
                          </button>
                        ) : (
                          column.header
                        )}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--as-border)] bg-[var(--as-surface-raised)]">
                {rows.map((row, index) => {
                  const key = rowKey(row, index)
                  const selected = selectedSet.has(key)
                  const rowLabel = String(key)
                  return (
                    <tr
                      key={key}
                      data-selected={selected || undefined}
                      className="transition-colors hover:bg-[var(--as-muted)] data-[selected]:bg-[var(--as-primary-tint)]"
                    >
                      {selectableActive ? (
                        <td className={cn(cellPadding, 'w-8')}>
                          <input
                            type="checkbox"
                            aria-label={(labels?.selectRow ?? DEFAULT_LABELS.selectRow)(rowLabel)}
                            checked={selected}
                            onChange={() => toggleRow(key)}
                            className="size-4 accent-[var(--as-primary)]"
                          />
                        </td>
                      ) : null}
                      {columns.map((column) => (
                        <td
                          key={column.id}
                          className={cn(
                            cellPadding,
                            alignClass(column.align),
                            column.sticky === 'left' && 'sticky left-0 z-[1] bg-[var(--as-surface-raised)]',
                            column.sticky === 'right' && 'sticky right-0 z-[1] bg-[var(--as-surface-raised)]',
                            column.className,
                          )}
                        >
                          {column.cell ? column.cell(row, index) : null}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </ScrollRegion>
        </>
      )}
      {pagination ? <div data-as="data-table-pagination">{pagination}</div> : null}
    </div>
  )
}
