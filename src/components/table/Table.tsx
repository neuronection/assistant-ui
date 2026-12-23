import * as React from 'react'
import { cn } from '../../lib/utils'
import { ScrollRegion } from '../scroll-region'

export interface TableProps extends React.ComponentProps<'div'> {
  headers: string[]
  rows: React.ReactNode[][]
  /** Rendered as a full-width row when the table is empty. No default. */
  emptyText?: string
  /** Accessible name for the focusable scroll wrapper. */
  scrollLabel?: string
  stickyHeader?: boolean
}

export const Table = React.forwardRef<HTMLDivElement, TableProps>(
  function Table({ headers, rows, emptyText, scrollLabel = 'Table', stickyHeader = false, className, ...props }, ref) {
    return (
      <ScrollRegion
        ref={ref}
        label={scrollLabel}
        data-as="table"
        className={cn(className)}
        {...props}
      >
        <table className="min-w-full divide-y divide-[var(--as-border)]">
          <thead className={cn('bg-[var(--as-muted)]', stickyHeader && 'sticky top-0 z-[1]')}>
            <tr>
              {headers.map((header, index) => (
                <th
                  key={index}
                  scope="col"
                  className="px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-[var(--as-muted-fg)]"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[color-mix(in_srgb,var(--as-border)_55%,transparent)] bg-[var(--as-surface-raised)]">
            {rows.length === 0 && emptyText ? (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-4 py-6 text-center text-sm text-[var(--as-muted-fg)]"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="transition-colors hover:bg-[color-mix(in_srgb,var(--as-muted)_60%,transparent)]"
                >
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="whitespace-nowrap px-4 py-3 text-sm text-[var(--as-fg)]"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </ScrollRegion>
    )
  },
)
