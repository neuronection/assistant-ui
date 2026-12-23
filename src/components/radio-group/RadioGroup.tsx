import * as React from 'react'
import { cn } from '../../lib/utils'

export interface RadioOption {
  value: string
  label: React.ReactNode
  hint?: React.ReactNode
  disabled?: boolean
}

export interface RadioGroupProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'defaultValue'> {
  label?: React.ReactNode
  hint?: React.ReactNode
  error?: string
  name: string
  options: RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: 'vertical' | 'horizontal'
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    label,
    hint,
    error,
    name,
    options,
    value,
    defaultValue,
    onValueChange,
    orientation = 'vertical',
    className,
    id: idProp,
    ...props
  },
  ref,
) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const isControlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue ?? '')
  const current = isControlled ? value : internal
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  const handleChange = (next: string) => {
    if (!isControlled) setInternal(next)
    onValueChange?.(next)
  }

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-labelledby={label ? `${id}-label` : undefined}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      data-as="radio-group"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      {label ? (
        <span id={`${id}-label`} className="text-sm font-medium leading-none text-[var(--as-fg)]">
          {label}
        </span>
      ) : null}
      <div className={cn('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap')}>
        {options.map((option, index) => {
          const optionId = `${id}-opt-${index}`
          const optionHintId = option.hint ? `${optionId}-hint` : undefined
          const checked = current === option.value
          return (
            <div key={option.value} className="flex items-start gap-2">
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                disabled={option.disabled}
                aria-describedby={optionHintId}
                aria-invalid={error ? true : undefined}
                onChange={() => handleChange(option.value)}
                className="mt-0.5 size-4 shrink-0 accent-[var(--as-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
              />
              <div className="flex flex-col">
                <label htmlFor={optionId} className="text-sm font-medium leading-5 text-[var(--as-fg)]">
                  {option.label}
                </label>
                {option.hint ? (
                  <span id={optionHintId} className="text-xs text-[var(--as-muted-fg)]">
                    {option.hint}
                  </span>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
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
