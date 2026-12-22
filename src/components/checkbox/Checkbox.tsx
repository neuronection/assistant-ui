import * as React from 'react'
import { cn } from '../../lib/utils'

export interface CheckboxProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  label?: React.ReactNode
  hint?: React.ReactNode
  error?: string
  containerClassName?: string
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className, label, hint, error, id: idProp, containerClassName, ...props },
  ref,
) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const control = (
    <input
      ref={ref}
      id={id}
      type="checkbox"
      data-as="checkbox"
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      className={cn(
        'size-4 shrink-0 rounded-sm border border-[var(--as-border)] accent-[var(--as-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50',
        error && 'border-[var(--as-danger)]',
        className,
      )}
      {...props}
    />
  )
  if (!label && !hint && !error) return control
  return (
    <div className={cn('flex w-full flex-col gap-1', containerClassName)}>
      <div className="flex items-start gap-2">
        {control}
        {label ? (
          <label htmlFor={id} className="text-sm font-medium leading-5 text-[var(--as-fg)]">
            {label}
          </label>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${id}-hint`} className="pl-6 text-xs text-[var(--as-muted-fg)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="pl-6 text-xs font-medium text-[var(--as-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
})
