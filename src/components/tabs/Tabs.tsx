import * as React from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface TabItem {
  value: string
  label: React.ReactNode
  icon?: LucideIcon
  disabled?: boolean
  content?: React.ReactNode
}

export interface TabsProps extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  items: TabItem[]
  value: string
  onValueChange: (value: string) => void
  ariaLabel: string
  /** Panel content for the active tab; overrides `TabItem.content`. */
  children?: React.ReactNode
  panelClassName?: string
  idBase?: string
}

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, value, onValueChange, ariaLabel, children, panelClassName, idBase, className, ...props },
  ref,
) {
  const autoId = React.useId()
  const base = idBase ?? `as-tabs-${autoId}`
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const enabledIndexes = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0)
  const activeItem = items.find((item) => item.value === value) ?? items[0]

  const focusTab = (index: number) => {
    tabRefs.current[index]?.focus()
    const item = items[index]
    if (item && !item.disabled) onValueChange(item.value)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (enabledIndexes.length === 0) return
    const pos = enabledIndexes.indexOf(index)
    let nextPos: number
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextPos = (pos + 1 + enabledIndexes.length) % enabledIndexes.length
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextPos = (pos - 1 + enabledIndexes.length) % enabledIndexes.length
    } else if (event.key === 'Home') {
      nextPos = 0
    } else if (event.key === 'End') {
      nextPos = enabledIndexes.length - 1
    } else {
      return
    }
    event.preventDefault()
    focusTab(enabledIndexes[nextPos]!)
  }

  const panelContent =
    children !== undefined ? children : activeItem?.content

  return (
    <div ref={ref} data-as="tabs" className={cn('flex min-w-0 flex-col gap-3', className)} {...props}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-[var(--as-radius)] bg-[var(--as-muted)] p-1"
      >
        {items.map((item, index) => {
          const selected = item.value === activeItem?.value
          const Icon = item.icon
          return (
            <button
              key={item.value}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              id={`${base}-tab-${item.value}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel-${item.value}`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => onValueChange(item.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--as-radius-sm)] px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-50',
                selected
                  ? 'bg-[var(--as-surface-raised)] text-[var(--as-primary-on-tint)] shadow-[var(--as-shadow-1)]'
                  : 'text-[var(--as-muted-fg)] hover:text-[var(--as-fg)]',
              )}
            >
              {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
      {activeItem ? (
        <div
          id={`${base}-panel-${activeItem.value}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${activeItem.value}`}
          tabIndex={0}
          data-as="tabs-panel"
          className={cn('focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]', panelClassName)}
        >
          {panelContent}
        </div>
      ) : null}
    </div>
  )
})
