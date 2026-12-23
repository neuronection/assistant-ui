import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface SelectProps extends React.ComponentProps<'select'> {
  label?: React.ReactNode
  hint?: React.ReactNode
  error?: string
  containerClassName?: string
}

const SelectBase = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, label, hint, error, id: idProp, containerClassName, children, ...props },
  ref,
) {
  const autoId = React.useId()
  const id = idProp ?? (label || hint || error ? autoId : undefined)
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const select = (
    <div className="relative">
      <select
        ref={ref}
        id={id}
        data-as="select"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'flex h-9 w-full appearance-none rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] px-3 py-1 pr-9 text-sm text-[var(--as-fg)] transition-colors focus-visible:border-[var(--as-focus-ring)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-[var(--as-danger)] focus-visible:border-[var(--as-danger)] focus-visible:ring-[var(--as-danger)]',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--as-muted-fg)]"
      />
    </div>
  )
  if (!label && !hint && !error) return select
  return (
    <div className={cn('flex w-full flex-col gap-1.5', containerClassName)}>
      {label ? (
        <label htmlFor={id} className="text-sm font-medium leading-none text-[var(--as-fg)]">
          {label}
        </label>
      ) : null}
      {select}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs text-[var(--as-muted-fg)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-[var(--as-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
})

export const Select = SelectBase
