import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { searchScore } from '../../lib/fuzzy'
import { Spinner } from '../spinner/Spinner'
import { ScrollEdgeFades, useScrollFade } from '../../lib/scrollFade'

export interface ComboboxOption {
  value: string
  label: string
  description?: string
  group?: string
  badge?: string
  /** Trailing secondary text, e.g. an effective price or origin. */
  meta?: string
  /** Accessible name for the row (and, once selected, the single-select
   * trigger). Use when `label` starts with a decorative flag/badge so AT
   * does not announce the symbol; absent keeps the visible text. */
  ariaLabel?: string
  disabled?: boolean
  preview?: React.ReactNode
  triggerPreview?: React.ReactNode
}

function defaultFilter(options: ComboboxOption[], term: string): ComboboxOption[] {
  const needle = term.trim()
  if (!needle) {
    return options
  }
  const scored = options.flatMap((option) => {
    let best: number | null = null
    for (const target of [option.label, option.value, option.description ?? '']) {
      const score = searchScore(needle, target)
      if (score !== null && (best === null || score > best)) {
        best = score
      }
    }
    return best === null ? [] : [{ option, score: best as number }]
  })
  scored.sort(
    (a, b) => b.score - a.score || a.option.label.localeCompare(b.option.label),
  )
  return scored.map((entry) => entry.option)
}

/** The option appended when `allowCreate` is on and the search term does
 * not exactly match an existing option. `value` is the raw trimmed term. */
function createOption(
  options: ComboboxOption[],
  term: string,
  createLabel?: (term: string) => string,
): ComboboxOption | null {
  const trimmed = term.trim()
  if (!trimmed) return null
  const needle = trimmed.toLowerCase()
  const exists = options.some(
    (option) =>
      option.value.toLowerCase() === needle ||
      option.label.toLowerCase() === needle,
  )
  if (exists) return null
  return {
    value: trimmed,
    label: createLabel ? createLabel(trimmed) : `Add "${trimmed}"`,
  }
}

interface ComboboxListProps {
  id: string
  options: ComboboxOption[]
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  selected: (value: string) => boolean
  onPick: (option: ComboboxOption) => void
  emptyLabel?: string
  loading?: boolean
  loadingLabel?: string
  listClassName?: string
  layout?: 'list' | 'grid'
  gridColumns?: number
}

function ComboboxList({
  id,
  options,
  activeIndex,
  onActiveIndexChange,
  selected,
  onPick,
  emptyLabel = 'No matches',
  loading = false,
  loadingLabel = 'Loading…',
  listClassName,
  layout = 'list',
  gridColumns = 2,
}: ComboboxListProps) {
  const grid = layout === 'grid'
  const columns = Math.max(1, gridColumns)
  const { ref: scrollRef, edges, onScroll } = useScrollFade<HTMLDivElement>()
  const rows: React.ReactNode[] = []
  let currentGroup: string | undefined
  options.forEach((option, index) => {
    if (option.group !== undefined && option.group !== currentGroup) {
      currentGroup = option.group
      rows.push(
        <div
          key={`group-${option.group}-${index}`}
          role="presentation"
          style={grid ? { gridColumn: '1 / -1' } : undefined}
          className="px-2 pb-0.5 pt-2 text-xs font-medium tracking-wide text-[var(--as-muted-fg)] uppercase"
        >
          {option.group}
        </div>,
      )
    }
    const isSelected = selected(option.value)
    const isActive = index === activeIndex
    const preview = option.preview ? (
      <span
        aria-hidden="true"
        data-as="combobox-option-preview"
        className={cn(
          'flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--as-radius-sm)] bg-[var(--as-secondary)] [&_img]:h-full [&_img]:w-full [&_img]:object-contain',
          grid ? 'h-14 w-full' : 'size-6',
        )}
      >
        {option.preview}
      </span>
    ) : null
    const check = isSelected ? (
      <Check className="size-4 shrink-0 text-[var(--as-primary)]" aria-hidden />
    ) : null
    rows.push(
      <div
        key={`${option.value}-${index}`}
        id={`${id}-opt-${index}`}
        role="option"
        aria-label={option.ariaLabel}
        aria-selected={isSelected}
        aria-disabled={option.disabled || undefined}
        data-state={isSelected ? 'checked' : 'unchecked'}
        data-active={isActive || undefined}
        tabIndex={-1}
        className={cn(
          'flex cursor-pointer gap-2 text-sm text-[var(--as-fg)] outline-none',
          grid
            ? 'min-w-0 flex-col items-stretch rounded-[calc(var(--as-radius-sm)-2px)] border border-[var(--as-border)] bg-[var(--as-surface)] p-2'
            : 'items-center justify-between rounded-[calc(var(--as-radius-sm)-2px)] px-2 py-1.5',
          isActive && (grid ? 'border-[var(--as-focus-ring)] bg-[var(--as-secondary)]' : 'bg-[var(--as-secondary)]'),
          grid && isSelected && 'border-[var(--as-primary)]',
          option.disabled && 'pointer-events-none opacity-50',
        )}
        onMouseMove={() => onActiveIndexChange(index)}
        onClick={() => !option.disabled && onPick(option)}
      >
        {grid ? (
          <>
            {preview}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex min-w-0 items-start justify-between gap-1.5">
                <span className="min-w-0 flex-1 truncate text-left font-medium">{option.label}</span>
                {check}
              </span>
              {option.description ? (
                <span className="line-clamp-2 text-left text-xs leading-snug text-[var(--as-muted-fg)]">
                  {option.description}
                </span>
              ) : null}
              {option.badge || option.meta ? (
                <span className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1">
                  {option.badge ? (
                    <span className="shrink-0 rounded-full bg-[var(--as-secondary)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--as-secondary-fg)]">
                      {option.badge}
                    </span>
                  ) : null}
                  {option.meta ? (
                    <span className="text-xs text-[var(--as-muted-fg)]">{option.meta}</span>
                  ) : null}
                </span>
              ) : null}
            </span>
          </>
        ) : (
          <>
            <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
              {preview}
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{option.label}</span>
                {option.description ? (
                  <span className="truncate text-xs text-[var(--as-muted-fg)]">
                    {option.description}
                  </span>
                ) : null}
              </span>
              {option.badge ? (
                <span className="shrink-0 rounded-full bg-[var(--as-secondary)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--as-secondary-fg)]">
                  {option.badge}
                </span>
              ) : null}
              {option.meta ? (
                <span className="shrink-0 text-xs text-[var(--as-muted-fg)]">
                  {option.meta}
                </span>
              ) : null}
            </span>
            {check}
          </>
        )}
      </div>,
    )
  })
  return (
    <div className="relative min-h-0">
      <div
        ref={scrollRef}
        onScroll={onScroll}
        id={id}
        role="listbox"
        aria-activedescendant={activeIndex >= 0 ? `${id}-opt-${activeIndex}` : undefined}
        tabIndex={-1}
        style={grid ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
        className={cn(
          'overflow-y-auto p-1 outline-none',
          grid ? 'grid max-h-[min(60vh,30rem)] gap-1' : 'max-h-60',
          listClassName,
        )}
      >
        {loading ? (
          <div className="flex items-center gap-2 px-2 py-3 text-sm text-[var(--as-muted-fg)]">
            <Spinner />
            {loadingLabel}
          </div>
        ) : options.length === 0 ? (
          <div className="px-2 py-3 text-center text-sm text-[var(--as-muted-fg)]">
            {emptyLabel}
          </div>
        ) : (
          rows
        )}
      </div>
      <ScrollEdgeFades edges={edges} />
    </div>
  )
}

interface ComboboxPanelProps {
  listId: string
  options: ComboboxOption[]
  activeIndex: number
  setActiveIndex: (index: number) => void
  selected: (value: string) => boolean
  onPick: (option: ComboboxOption) => void
  search: string
  setSearch: (term: string) => void
  onOpenChange: (open: boolean) => void
  searchPlaceholder: string
  searchLabel?: string
  panelLabel: string
  emptyLabel?: string
  loading?: boolean
  loadingLabel?: string
  multi?: boolean
  panelClassName?: string
  layout?: 'list' | 'grid'
  gridColumns?: number
  hideSearch?: boolean
}

const ComboboxPanel = React.forwardRef<HTMLDivElement, ComboboxPanelProps>(
  function ComboboxPanel(props, ref) {
  const {
    listId,
    options,
    activeIndex,
    setActiveIndex,
    selected,
    onPick,
    search,
    setSearch,
    onOpenChange,
    searchPlaceholder,
    searchLabel = 'Search options',
    panelLabel,
    emptyLabel,
    loading,
    loadingLabel,
    multi,
    panelClassName,
    layout = 'list',
    gridColumns = 2,
    hideSearch = false,
  } = props

  const grid = layout === 'grid'
  const columns = Math.max(1, gridColumns)

  const nextEnabled = React.useCallback(
    (from: number, delta: 1 | -1) => {
      for (let step = 1; step <= options.length; step++) {
        const index =
          delta === 1
            ? (from + step) % Math.max(options.length, 1)
            : (from - step + options.length * 2) % Math.max(options.length, 1)
        if (index < options.length && !options[index]?.disabled) {
          return index
        }
      }
      return from
    },
    [options],
  )

  const moveEnabled = React.useCallback(
    (from: number, delta: number) => {
      if (options.length === 0) {
        return from
      }
      if (from < 0) {
        if (delta >= 0) {
          return options.findIndex((option) => !option.disabled)
        }
        for (let index = options.length - 1; index >= 0; index--) {
          if (!options[index]?.disabled) {
            return index
          }
        }
        return from
      }
      let index = from + delta
      while (index >= 0 && index < options.length) {
        if (!options[index]?.disabled) {
          return index
        }
        index += delta > 0 ? 1 : -1
      }
      return from
    },
    [options],
  )

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(grid ? moveEnabled(activeIndex, columns) : nextEnabled(activeIndex, 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(grid ? moveEnabled(activeIndex, -columns) : nextEnabled(activeIndex, -1))
    } else if (grid && event.key === 'ArrowRight') {
      event.preventDefault()
      setActiveIndex(moveEnabled(activeIndex, 1))
    } else if (grid && event.key === 'ArrowLeft') {
      event.preventDefault()
      setActiveIndex(moveEnabled(activeIndex, -1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(options.findIndex((option) => !option.disabled))
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = [...options].reverse().find((option) => !option.disabled)
      if (last) {
        setActiveIndex(options.lastIndexOf(last))
      }
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const option = options[activeIndex]
      if (option && !option.disabled) {
        onPick(option)
      }
    } else if (event.key === 'Tab') {
      onOpenChange(false)
    }
  }

  return (
    <PopoverPrimitive.Content
      ref={ref}
      align="start"
      collisionPadding={8}
      aria-label={panelLabel}
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        const panel = event.currentTarget as HTMLElement | null
        if (!hideSearch) {
          const input = panel?.querySelector('input')
          if (input instanceof HTMLInputElement) {
            input.focus()
            return
          }
        }
        const listbox = panel?.querySelector('[role="listbox"]')
        if (listbox instanceof HTMLElement) {
          listbox.focus()
        } else {
          panel?.focus()
        }
      }}
      onKeyDown={onKeyDown}
      tabIndex={-1}
      className={cn(
        'as-anim-pop pointer-events-auto z-[var(--as-z-popover)] overflow-hidden rounded-[var(--as-radius-lg)] border border-[var(--as-border)] bg-[var(--as-surface-raised)] text-[var(--as-fg)] shadow-[var(--as-shadow-3)] focus-visible:outline-none',
        grid
          ? 'w-[var(--radix-popover-trigger-width)] min-w-72 max-w-[min(36rem,calc(100vw-1rem))]'
          : 'w-[var(--radix-popover-trigger-width)] min-w-48',
        panelClassName,
      )}
      data-as="combobox-panel"
    >
      {!hideSearch ? (
        <div className="flex items-center gap-2 border-b border-[var(--as-border)] p-2">
          <Search className="size-4 shrink-0 text-[var(--as-muted-fg)]" aria-hidden />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
            aria-label={searchLabel}
            placeholder={searchPlaceholder}
            className="h-7 w-full bg-transparent text-sm outline-none placeholder:text-[var(--as-muted-fg)]"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setActiveIndex(options.findIndex((option) => !option.disabled))
            }}
          />
        </div>
      ) : null}
      <ComboboxList
        id={listId}
        options={options}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
        selected={selected}
        onPick={onPick}
        emptyLabel={emptyLabel}
        loading={loading}
        loadingLabel={loadingLabel}
        layout={layout}
        gridColumns={columns}
      />
      {multi ? (
        <div className="sr-only" role="status">
          {options.length} options
        </div>
      ) : null}
    </PopoverPrimitive.Content>
  )
})

export interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  searchLabel?: string
  emptyLabel?: string
  loadingLabel?: string
  loading?: boolean
  disabled?: boolean
  clearable?: boolean
  clearLabel?: string
  /** Offer an "Add …" row for search terms that match no option. */
  allowCreate?: boolean
  /** Custom label for the create row; receives the trimmed term. */
  createLabel?: (term: string) => string
  onSearchChange?: (term: string) => void
  onOpenChange?: (open: boolean) => void
  label?: string
  /** Keep the accessible name from `label` but do not render it visibly. */
  hideLabel?: boolean
  error?: string
  id?: string
  className?: string
  panelClassName?: string
  layout?: 'list' | 'grid'
  gridColumns?: number
  hideSearch?: boolean
}

export const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox(
  {
    options,
    value,
    onChange,
    placeholder = 'Select an option…',
    searchPlaceholder = 'Search…',
    searchLabel,
    emptyLabel,
    loadingLabel,
    loading = false,
    disabled = false,
    clearable = false,
    clearLabel = 'Clear',
    allowCreate = false,
    createLabel,
    onSearchChange,
    onOpenChange,
    label,
    hideLabel = false,
    error,
    id: idProp,
    className,
    panelClassName,
    layout = 'list',
    gridColumns = 2,
    hideSearch = false,
  },
  ref,
) {
  const autoId = React.useId()
  const id = idProp ?? (label || error ? autoId : undefined)
  const listId = `${autoId}-list`
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [activeIndex, setActiveIndex] = React.useState(-1)

  const filtered = onSearchChange ? options : defaultFilter(options, search)
  const created = allowCreate ? createOption(options, search, createLabel) : null
  const panelOptions = created ? [...filtered, created] : filtered
  const selectedOption = options.find((option) => option.value === value)
  const triggerLabel =
    selectedOption?.ariaLabel ??
    (typeof label === 'string' ? label : placeholder)

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    onOpenChange?.(next)
    if (next) {
      setActiveIndex(options.findIndex((option) => !option.disabled))
    } else {
      setSearch('')
      setActiveIndex(-1)
    }
  }

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      {label && !hideLabel ? (
        <label htmlFor={id} className="text-sm font-medium leading-none text-[var(--as-fg)]">
          {label}
        </label>
      ) : null}
      <PopoverPrimitive.Root modal open={open} onOpenChange={handleOpenChange}>
        <span className="relative inline-flex w-full">
          <PopoverPrimitive.Trigger asChild>
            <button
              ref={ref}
              type="button"
              id={id}
              data-as="combobox"
              role="combobox"
              aria-label={triggerLabel}
              aria-haspopup="listbox"
              aria-controls={open ? listId : undefined}
              aria-invalid={error ? true : undefined}
              disabled={disabled}
              onKeyDown={(event) => {
                if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                  event.preventDefault()
                  handleOpenChange(true)
                }
              }}
              className={cn(
                'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] px-3 py-2 text-sm text-[var(--as-fg)] transition-colors hover:border-[var(--as-fg)]/30 focus-visible:border-[var(--as-focus-ring)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11 motion-reduce:transition-none',
                error && 'border-[var(--as-danger)]',
                clearable && selectedOption && 'pr-14',
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
                {selectedOption ? (
                  <>
                    {selectedOption.triggerPreview || selectedOption.preview ? (
                      <span
                        aria-hidden="true"
                        data-as="combobox-trigger-preview"
                        className="flex h-7 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[var(--as-radius-sm)] bg-[var(--as-secondary)] [&_img]:h-full [&_img]:w-full [&_img]:object-contain"
                      >
                        {selectedOption.triggerPreview ?? selectedOption.preview}
                      </span>
                    ) : null}
                    <span className="truncate font-medium">{selectedOption.label}</span>
                  </>
                ) : (
                  <span className="text-[var(--as-muted-fg)]">{placeholder}</span>
                )}
              </span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-4 shrink-0 text-[var(--as-muted-fg)] transition-transform',
                  open && 'rotate-180',
                )}
              />
            </button>
          </PopoverPrimitive.Trigger>
          {clearable && selectedOption ? (
            <button
              type="button"
              aria-label={clearLabel}
              className="absolute right-7 top-1/2 inline-flex [translate:0_-50%] cursor-pointer items-center justify-center rounded-[var(--as-radius-sm)] p-0.5 text-[var(--as-muted-fg)] hover:text-[var(--as-fg)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)] max-sm:min-h-11 max-sm:min-w-11"
              onClick={(event) => {
                event.stopPropagation()
                onChange('')
              }}
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </span>
        <PopoverPrimitive.Portal>
          {open ? (
            <ComboboxPanel
              listId={listId}
              options={panelOptions}
              activeIndex={activeIndex}
              setActiveIndex={setActiveIndex}
              selected={(optionValue) => optionValue === value}
              onPick={(option) => {
                onChange(option.value)
                handleOpenChange(false)
              }}
              search={search}
              setSearch={(term) => {
                setSearch(term)
                onSearchChange?.(term)
              }}
              onOpenChange={handleOpenChange}
              searchPlaceholder={searchPlaceholder}
              searchLabel={searchLabel}
              panelLabel={typeof label === 'string' ? label : placeholder || 'Options'}
              emptyLabel={emptyLabel}
              loading={loading}
              loadingLabel={loadingLabel}
              panelClassName={panelClassName}
              layout={layout}
              gridColumns={gridColumns}
              hideSearch={hideSearch}
            />
          ) : null}
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
})

export interface ComboboxMultiProps {
  options: ComboboxOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  searchLabel?: string
  emptyLabel?: string
  loadingLabel?: string
  loading?: boolean
  disabled?: boolean
  maxTriggerLabels?: number
  /** Offer an "Add …" row for search terms that match no option. */
  allowCreate?: boolean
  /** Custom label for the create row; receives the trimmed term. */
  createLabel?: (term: string) => string
  onSearchChange?: (term: string) => void
  onOpenChange?: (open: boolean) => void
  label?: string
  hideLabel?: boolean
  error?: string
  id?: string
  className?: string
  panelClassName?: string
  layout?: 'list' | 'grid'
  gridColumns?: number
  hideSearch?: boolean
}

export const ComboboxMulti = React.forwardRef<HTMLButtonElement, ComboboxMultiProps>(
  function ComboboxMulti(
    {
      options,
      value,
      onChange,
      placeholder = 'Select options…',
      searchPlaceholder = 'Search…',
      searchLabel,
      emptyLabel,
      loadingLabel,
      loading = false,
      disabled = false,
      maxTriggerLabels = 3,
      allowCreate = false,
      createLabel,
      onSearchChange,
      onOpenChange,
      label,
      hideLabel = false,
      error,
      id: idProp,
      className,
      panelClassName,
      layout = 'list',
      gridColumns = 2,
      hideSearch = false,
    },
    ref,
  ) {
    const autoId = React.useId()
    const id = idProp ?? (label || error ? autoId : undefined)
    const listId = `${autoId}-list`
    const [open, setOpen] = React.useState(false)
    const [search, setSearch] = React.useState('')
    const [activeIndex, setActiveIndex] = React.useState(-1)

    const filtered = onSearchChange ? options : defaultFilter(options, search)
    const created = allowCreate ? createOption(options, search, createLabel) : null
    const panelOptions = created ? [...filtered, created] : filtered
    const selectedOptions = options.filter((option) => value.includes(option.value))
    const triggerLabel =
      selectedOptions.length === 0
        ? placeholder
        : selectedOptions.length > maxTriggerLabels
          ? `${selectedOptions.length} selected`
          : selectedOptions.map((option) => option.label).join(', ')

    const handleOpenChange = (next: boolean) => {
      setOpen(next)
      onOpenChange?.(next)
      if (next) {
        setActiveIndex(options.findIndex((option) => !option.disabled))
      } else {
        setSearch('')
        setActiveIndex(-1)
      }
    }

    const toggle = (optionValue: string) => {
      onChange(
        value.includes(optionValue)
          ? value.filter((entry) => entry !== optionValue)
          : [...value, optionValue],
      )
    }

    return (
      <div className={cn('flex w-full flex-col gap-1.5', className)}>
        {label && !hideLabel ? (
          <label htmlFor={id} className="text-sm font-medium leading-none text-[var(--as-fg)]">
            {label}
          </label>
        ) : null}
        <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
          <PopoverPrimitive.Trigger asChild>
            <button
              ref={ref}
              type="button"
              id={id}
              data-as="combobox-multi"
              role="combobox"
              aria-label={typeof label === 'string' ? label : placeholder}
              aria-haspopup="listbox"
              aria-controls={open ? listId : undefined}
              aria-invalid={error ? true : undefined}
              disabled={disabled}
              onKeyDown={(event) => {
                if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                  event.preventDefault()
                  handleOpenChange(true)
                }
              }}
              className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] px-3 py-2 text-sm text-[var(--as-fg)] transition-colors hover:border-[var(--as-fg)]/30 focus-visible:border-[var(--as-focus-ring)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="min-w-0 flex-1 truncate text-left">
                {selectedOptions.length === 0 ? (
                  <span className="text-[var(--as-muted-fg)]">{placeholder}</span>
                ) : (
                  triggerLabel
                )}
              </span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-4 shrink-0 text-[var(--as-muted-fg)] transition-transform',
                  open && 'rotate-180',
                )}
              />
            </button>
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            {open ? (
              <ComboboxPanel
                listId={listId}
                options={panelOptions}
                activeIndex={activeIndex}
                setActiveIndex={setActiveIndex}
                selected={(optionValue) => value.includes(optionValue)}
                onPick={(option) => toggle(option.value)}
                search={search}
                setSearch={(term) => {
                  setSearch(term)
                  onSearchChange?.(term)
                }}
                onOpenChange={handleOpenChange}
                searchPlaceholder={searchPlaceholder}
                searchLabel={searchLabel}
                panelLabel={typeof label === 'string' ? label : placeholder || 'Options'}
                emptyLabel={emptyLabel}
                loading={loading}
                loadingLabel={loadingLabel}
                multi
                panelClassName={panelClassName}
                layout={layout}
                gridColumns={gridColumns}
                hideSearch={hideSearch}
              />
            ) : null}
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
            {error}
          </p>
        ) : null}
      </div>
    )
  },
)
