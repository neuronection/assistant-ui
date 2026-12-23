import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface PaginationLabels {
  nav?: string
  previous?: string
  next?: string
  pageOf?: (page: number, pageCount: number) => string
}

export interface PaginationProps extends Omit<React.ComponentProps<'nav'>, 'onChange'> {
  /** 1-based current page. */
  page: number
  /** Total page count (at least 1 to show; renders nothing when <= 1). */
  pageCount: number
  onPageChange: (page: number) => void
  labels?: PaginationLabels
  className?: string
}

const DEFAULT_LABELS = {
  nav: 'Pagination',
  previous: 'Previous page',
  next: 'Next page',
  pageOf: (page: number, pageCount: number) => `Page ${page} of ${pageCount}`,
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, labels, className, ...props },
  ref,
) {
  if (!Number.isFinite(pageCount) || pageCount <= 1) return null
  const safePage = Math.min(Math.max(1, Math.trunc(page)), pageCount)
  const previousLabel = labels?.previous ?? DEFAULT_LABELS.previous
  const nextLabel = labels?.next ?? DEFAULT_LABELS.next
  const pageOf = labels?.pageOf ?? DEFAULT_LABELS.pageOf
  const buttonClass =
    'inline-flex min-h-9 min-w-9 items-center justify-center rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] px-2 text-[var(--as-fg)] transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-50'

  return (
    <nav
      ref={ref}
      aria-label={labels?.nav ?? DEFAULT_LABELS.nav}
      data-as="pagination"
      className={cn('flex items-center justify-between gap-2', className)}
      {...props}
    >
      <button
        type="button"
        className={buttonClass}
        aria-label={previousLabel}
        disabled={safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      <span className="text-xs font-medium tabular-nums text-[var(--as-muted-fg)]">
        {pageOf(safePage, pageCount)}
      </span>
      <button
        type="button"
        className={buttonClass}
        aria-label={nextLabel}
        disabled={safePage >= pageCount}
        onClick={() => onPageChange(safePage + 1)}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
})
