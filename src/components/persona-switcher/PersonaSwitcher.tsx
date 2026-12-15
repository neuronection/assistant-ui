import * as React from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Filter,
  Info,
  Lock,
  Search,
  Settings2,
  Star,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

import { cn } from '../../lib/utils'
import {
  matchesPersonaQuery,
  personaActionRules,
  personaIsSelectable,
  personaMatchesTags,
  resolvePersonaAvatarSrc,
  uniquePersonaTags,
} from '../../lib/persona'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { EmptyState } from '../empty-state/EmptyState'
import { ErrorBanner } from '../error-banner/ErrorBanner'
import { PersonaTagChip, type PersonaAccent, type PersonaTag } from '../persona-fields'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/Popover'
import { SearchInput } from '../search-input/SearchInput'
import { Skeleton } from '../skeleton/Skeleton'

export type { PersonaAccent }

export type PersonaScope = 'user' | 'organization' | 'system' | 'builtin'
export type PersonaTagFilterMode = 'any' | 'all'

export interface PersonaItem {
  id: string
  name: string
  description?: string
  scope: PersonaScope
  icon?: LucideIcon
  accent?: PersonaAccent
  avatarUrl?: string
  avatarAssetId?: string
  avatarThumbUrl?: string
  tags?: PersonaTag[]
  isDefault?: boolean
  defaultLocked?: boolean
  rowLocked?: boolean
  copyable?: boolean
  locked?: boolean
  archived?: boolean
  unavailable?: boolean
  unavailableReason?: string
  replyLanguage?: string
  toolsSummary?: string
}

export interface PersonaSwitcherLabels {
  trigger: (name: string) => string
  triggerEmpty: string
  pendingTrigger: (name: string) => string
  pendingNote: (name: string) => string
  panelTitle: string
  panelDescription: string
  infoButton: string
  searchLabel: string
  searchButton: string
  searchPlaceholder: string
  empty: string
  emptyQuery: (query: string) => string
  clearSearch: string
  loading: string
  retry: string
  currentBadge: string
  defaultBadge: string
  pendingBadge: string
  archivedBadge: string
  unavailableBadge: string
  managedByOrg: string
  rowLocked: string
  makeDefault: (name: string) => string
  duplicate: (name: string) => string
  manage: string
  create: string
  back: string
  replyLanguage: (language: string) => string
  scopeLabel: (scope: PersonaScope) => string
  rowLabel: (name: string, scope: string) => string
  searchToNarrow: string
  filterByTags: string
  clearFilters: string
  noMatchForTags: (tags: string[]) => string
  tagChipLabel: (tag: PersonaTag) => string
  removeTag: (tag: PersonaTag) => string
  tagsCount: (count: number) => string
  showAllTags: (count: number) => string
  showFewerTags: string
}

export interface PersonaSwitcherIcons {
  trigger?: LucideIcon
  empty?: LucideIcon
  manage?: LucideIcon
  create?: LucideIcon
  duplicate?: LucideIcon
  setDefault?: LucideIcon
  back?: LucideIcon
  check?: LucideIcon
  info?: LucideIcon
}

export interface PersonaTriggerProps
  extends Omit<React.ComponentProps<'button'>, 'children'> {
  persona: PersonaItem | null
  pendingPersona?: PersonaItem | null
  size?: 'sm' | 'md'
  labels?: Partial<PersonaSwitcherLabels>
  icons?: PersonaSwitcherIcons
}

export interface PersonaSwitcherProps {
  personas: PersonaItem[]
  currentId: string | null
  pendingId?: string | null
  onSelect: (persona: PersonaItem) => void
  onSetDefault?: (persona: PersonaItem) => void
  onManage?: () => void
  /** @deprecated No longer rendered in the picker; creation lives behind Manage. Retained for compatibility. */
  onCreate?: () => void
  /** @deprecated No longer rendered in the picker rows; Duplicate lives in the Manage personas page/list. Retained for compatibility. */
  onDuplicate?: (persona: PersonaItem) => void
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  variant?: 'popover' | 'inline'
  size?: 'sm' | 'md'
  disabled?: boolean
  disabledReason?: string
  returnFocusRef?: React.RefObject<HTMLElement | null>
  tagFilterMode?: PersonaTagFilterMode
  enableTagFilter?: boolean
  selectedTags?: string[]
  onSelectedTagsChange?: (labels: string[]) => void
  searchCollapsible?: boolean
  searchInitiallyOpen?: boolean
  labels?: Partial<PersonaSwitcherLabels>
  icons?: PersonaSwitcherIcons
  className?: string
}

export interface PersonaPickerScreenProps {
  personas: PersonaItem[]
  currentId: string | null
  pendingId?: string | null
  onSelect: (persona: PersonaItem) => void
  onSetDefault?: (persona: PersonaItem) => void
  onManage?: () => void
  /** @deprecated No longer rendered in the picker; creation lives behind Manage. Retained for compatibility. */
  onCreate?: () => void
  /** @deprecated No longer rendered in the picker rows; Duplicate lives in the Manage personas page/list. Retained for compatibility. */
  onDuplicate?: (persona: PersonaItem) => void
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  onClose?: () => void
  autoFocusSearch?: boolean
  tagFilterMode?: PersonaTagFilterMode
  enableTagFilter?: boolean
  selectedTags?: string[]
  onSelectedTagsChange?: (labels: string[]) => void
  searchCollapsible?: boolean
  searchInitiallyOpen?: boolean
  labels?: Partial<PersonaSwitcherLabels>
  icons?: PersonaSwitcherIcons
  className?: string
}

const defaultScopeLabels: Record<PersonaScope, string> = {
  user: 'Yours',
  organization: 'Organization',
  system: 'System',
  builtin: 'Built-in',
}

const defaultLabels: PersonaSwitcherLabels = {
  trigger: (name) => `Persona: ${name}. Change persona`,
  triggerEmpty: 'Choose a persona',
  pendingTrigger: (name) =>
    `Persona: ${name}. Change persona — Pending, applies from your next message`,
  pendingNote: (name) => `Pending: ${name} — applies from your next message`,
  panelTitle: 'Choose a persona',
  panelDescription:
    'A persona changes how the assistant replies here. It only uses tools you already have.',
  infoButton: 'About personas',
  searchLabel: 'Search personas',
  searchButton: 'Search personas',
  searchPlaceholder: 'Search personas',
  empty: 'No personas available',
  emptyQuery: (query) => `No personas match “${query}”`,
  clearSearch: 'Clear',
  loading: 'Loading personas…',
  retry: 'Retry',
  currentBadge: 'Current',
  defaultBadge: 'Default',
  pendingBadge: 'Pending',
  archivedBadge: 'Archived',
  unavailableBadge: 'Not available',
  managedByOrg: 'Managed by your organization',
  rowLocked: 'Read-only',
  makeDefault: (name) => `Make ${name} the default`,
  duplicate: (name) => `Duplicate ${name}`,
  manage: 'Manage personas',
  create: 'New persona',
  back: 'Back',
  replyLanguage: (language) => `Replies in ${language}`,
  scopeLabel: (scope) => defaultScopeLabels[scope],
  rowLabel: (name, scope) => `${name} — ${scope}`,
  searchToNarrow: 'Search to narrow the list.',
  filterByTags: 'Filter by tags',
  clearFilters: 'Clear filters',
  noMatchForTags: (tags) => `No personas match the selected tags: ${tags.join(', ')}`,
  tagChipLabel: (tag) => tag.label,
  removeTag: (tag) => `Remove ${tag.label}`,
  tagsCount: (count) => (count === 1 ? '1 tag' : `${count} tags`),
  showAllTags: (count) => `Show all ${count} tags`,
  showFewerTags: 'Show fewer tags',
}

export const PersonaScopeBadge = React.forwardRef<
  HTMLSpanElement,
  {
    scope: PersonaScope
    label?: string
    className?: string
  }
>(function PersonaScopeBadge({ scope, label, className }, ref) {
  return (
    <Badge
      ref={ref}
      data-as="persona-scope-badge"
      data-scope={scope}
      variant={scope === 'user' ? 'secondary' : 'outline'}
      className={cn('shrink-0', className)}
    >
      {label ?? defaultScopeLabels[scope]}
    </Badge>
  )
})

const accentStyles: Record<PersonaAccent, React.CSSProperties> = {
  primary: {
    backgroundColor: 'color-mix(in srgb, var(--as-primary) 14%, transparent)',
    color: 'var(--as-primary)',
  },
  ai: {
    backgroundColor: 'color-mix(in srgb, var(--as-ai) 14%, transparent)',
    color: 'var(--as-ai)',
  },
  success: {
    backgroundColor: 'color-mix(in srgb, var(--as-success) 14%, transparent)',
    color: 'var(--as-success)',
  },
  warning: {
    backgroundColor: 'color-mix(in srgb, var(--as-warning) 18%, transparent)',
    color: 'var(--as-warning)',
  },
  neutral: {
    backgroundColor: 'var(--as-secondary)',
    color: 'var(--as-muted-fg)',
  },
}

export const PersonaAvatar = React.forwardRef<
  HTMLSpanElement,
  {
    persona: Pick<
      PersonaItem,
      'name' | 'icon' | 'accent' | 'avatarUrl' | 'avatarAssetId' | 'avatarThumbUrl'
    >
    size?: 'sm' | 'md'
    className?: string
  }
>(function PersonaAvatar({ persona, size = 'md', className }, ref) {
  const Icon = persona.icon
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const letter = (persona.name.trim()[0] ?? '?').toUpperCase()
  const safeAvatarUrl = resolvePersonaAvatarSrc(persona, { thumb: true })
  const showImage = Boolean(safeAvatarUrl && failedSrc !== safeAvatarUrl)
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-as="persona-avatar"
      data-has-image={showImage || undefined}
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ring-1 ring-[var(--as-border)]',
        size === 'md' ? 'size-6 text-[11px]' : 'size-5 text-[10px]',
        className,
      )}
      style={accentStyles[persona.accent ?? 'neutral']}
    >
      {showImage ? (
        <img
          src={safeAvatarUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="size-full object-cover"
          onError={() => setFailedSrc(safeAvatarUrl ?? null)}
        />
      ) : Icon ? (
        <Icon className={size === 'md' ? 'size-3.5' : 'size-3'} />
      ) : (
        letter
      )}
    </span>
  )
})

export const PersonaTrigger = React.forwardRef<HTMLButtonElement, PersonaTriggerProps>(
  function PersonaTrigger(
    {
      persona,
      pendingPersona = null,
      size = 'md',
      labels: labelsProp,
      icons,
      className,
      title: titleProp,
      ...props
    },
    ref,
  ) {
    const labels = { ...defaultLabels, ...labelsProp }
    const TriggerIcon = icons?.trigger ?? UserRound
    const displayPersona = pendingPersona ?? persona
    const pendingLabel = pendingPersona
      ? labels.pendingNote(pendingPersona.name)
      : null
    const accessibleName = displayPersona
      ? pendingPersona
        ? labels.pendingTrigger(displayPersona.name)
        : labels.trigger(displayPersona.name)
      : labels.triggerEmpty
    const expanded =
      props['aria-expanded'] === true ||
      props['aria-expanded'] === 'true' ||
      (props as Record<string, unknown>)['data-state'] === 'open'
    const title = [pendingLabel, titleProp].filter(Boolean).join(' ') || undefined

    return (
      <button
        ref={ref}
        type="button"
        data-as="persona-trigger"
        data-expanded={expanded || undefined}
        aria-label={accessibleName}
        title={title}
        className={cn(
          'flex min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded-full p-0.5 pe-2 text-start transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-50 max-sm:min-h-11 motion-reduce:transition-none',
          className,
        )}
        {...props}
      >
        {displayPersona ? (
          <PersonaAvatar persona={displayPersona} size={size === 'md' ? 'md' : 'sm'} />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              'flex shrink-0 items-center justify-center rounded-full bg-[var(--as-secondary)] ring-1 ring-[var(--as-border)]',
              size === 'md' ? 'size-6' : 'size-5',
            )}
          >
            <TriggerIcon
              className={cn(
                'text-[var(--as-muted-fg)]',
                size === 'md' ? 'size-3.5' : 'size-3',
              )}
            />
          </span>
        )}
        <bdi
          className={cn(
            'inline-block truncate text-sm font-medium text-[var(--as-fg)]',
            size === 'md' ? 'max-w-48' : 'max-w-40',
          )}
        >
          {displayPersona ? displayPersona.name : labels.triggerEmpty}
        </bdi>
        {pendingPersona ? (
          <Badge variant="warning" title={pendingLabel ?? undefined}>
            {labels.pendingBadge}
          </Badge>
        ) : null}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-3.5 shrink-0 text-[var(--as-muted-fg)] transition-transform duration-150 motion-reduce:transition-none',
            expanded && 'rotate-180',
          )}
        />
      </button>
    )
  },
)



const scopeOrder: PersonaScope[] = ['user', 'organization', 'system', 'builtin']

function sortPersonas(personas: PersonaItem[]): PersonaItem[] {
  return [...personas].sort((a, b) => {
    const scopeDelta =
      scopeOrder.indexOf(a.scope) - scopeOrder.indexOf(b.scope)
    if (scopeDelta !== 0) return scopeDelta
    const defaultDelta = Number(b.isDefault ?? false) - Number(a.isDefault ?? false)
    if (defaultDelta !== 0) return defaultDelta
    return a.name.localeCompare(b.name)
  })
}

type PersonaGroups = Array<[PersonaScope, PersonaItem[]]>

function groupPersonas(personas: PersonaItem[]): PersonaGroups {
  const groups = new Map<PersonaScope, PersonaItem[]>()
  for (const persona of personas) {
    const list = groups.get(persona.scope) ?? []
    list.push(persona)
    groups.set(persona.scope, list)
  }
  return [...groups.entries()]
}

interface PersonaPickerBodyProps {
  personas: PersonaItem[]
  currentId: string | null
  pendingId?: string | null
  onSelect: (persona: PersonaItem) => void
  onSetDefault?: (persona: PersonaItem) => void
  onManage?: () => void
  loading: boolean
  error: string | null
  onRetry?: () => void
  onClose?: () => void
  showBack: boolean
  trapFocus?: boolean
  tagFilterMode?: PersonaTagFilterMode
  enableTagFilter?: boolean
  selectedTags?: string[]
  onSelectedTagsChange?: (labels: string[]) => void
  searchCollapsible?: boolean
  searchInitiallyOpen?: boolean
  autoFocus?: boolean
  labels: PersonaSwitcherLabels
  icons: PersonaSwitcherIcons
  searchRef: React.RefObject<HTMLInputElement | null>
}

function PersonaPickerBody({
  personas,
  currentId,
  pendingId = null,
  onSelect,
  onSetDefault,
  onManage,
  loading,
  error,
  onRetry,
  onClose,
  showBack,
  trapFocus = false,
  tagFilterMode = 'any',
  enableTagFilter = true,
  selectedTags,
  onSelectedTagsChange,
  searchCollapsible = true,
  searchInitiallyOpen = false,
  autoFocus = false,
  labels,
  icons,
  searchRef,
}: PersonaPickerBodyProps) {
  const uid = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const currentRowRef = React.useRef<HTMLButtonElement>(null)
  const searchToggleRef = React.useRef<HTMLButtonElement>(null)
  const openFocusRef = React.useRef(false)
  const [search, setSearch] = React.useState('')
  const [infoOpen, setInfoOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(
    () => !searchCollapsible || searchInitiallyOpen,
  )
  const initialSearchOpenRef = React.useRef(searchOpen)
  const [internalSelectedTags, setInternalSelectedTags] = React.useState<string[]>([])
  const [showAllTags, setShowAllTags] = React.useState(false)
  const searchId = `${uid}-persona-search`
  const infoId = `${uid}-persona-info`

  React.useEffect(() => {
    if (!autoFocus) return
    if (initialSearchOpenRef.current) {
      searchRef.current?.focus()
    } else {
      searchToggleRef.current?.focus()
    }
  }, [autoFocus, searchRef])

  React.useEffect(() => {
    if (!searchOpen || !openFocusRef.current) return
    openFocusRef.current = false
    searchRef.current?.focus()
  }, [searchOpen, searchRef])

  const closeSearch = () => {
    setSearchOpen(false)
    setSearch('')
    searchToggleRef.current?.focus()
  }

  const toggleSearch = () => {
    if (searchOpen) {
      closeSearch()
    } else {
      openFocusRef.current = true
      setSearchOpen(true)
    }
  }

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    if (search.length > 0) {
      setSearch('')
    } else {
      closeSearch()
    }
  }

  const focusSearchOrToggle = () => {
    if (searchOpen) {
      searchRef.current?.focus()
    } else {
      searchToggleRef.current?.focus()
    }
  }

  const activeSelectedTags = selectedTags ?? internalSelectedTags
  const selectedLower = React.useMemo(
    () => activeSelectedTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    [activeSelectedTags],
  )
  const tagOptions = React.useMemo(() => uniquePersonaTags(personas), [personas])
  const showTagFilter = enableTagFilter && tagOptions.length > 0
  const visibleTagOptions = showAllTags ? tagOptions : tagOptions.slice(0, 6)
  const hiddenTagCount = tagOptions.length - visibleTagOptions.length

  const commitSelectedTags = (next: string[]) => {
    if (selectedTags === undefined) setInternalSelectedTags(next)
    onSelectedTagsChange?.(next)
  }

  const toggleTag = (tag: PersonaTag) => {
    const key = tag.label.trim().toLowerCase()
    if (selectedLower.includes(key)) {
      commitSelectedTags(
        activeSelectedTags.filter((label) => label.trim().toLowerCase() !== key),
      )
    } else {
      commitSelectedTags([...activeSelectedTags, tag.label])
    }
  }

  const clearTagFilters = () => commitSelectedTags([])

  const term = search.trim().toLowerCase()
  const matching = React.useMemo(
    () =>
      sortPersonas(
        personas.filter(
          (persona) =>
            matchesPersonaQuery(persona, term) &&
            personaMatchesTags(persona, selectedLower, tagFilterMode),
        ),
      ),
    [personas, term, selectedLower, tagFilterMode],
  )
  const visible = React.useMemo(() => matching.slice(0, 50), [matching])
  const groups = React.useMemo(() => groupPersonas(visible), [visible])

  React.useEffect(() => {
    currentRowRef.current?.scrollIntoView({ block: 'nearest' })
  }, [currentId, visible.length, term, selectedLower])

  const focusableRows = React.useCallback(() => {
    const root = rootRef.current
    if (!root) return []
    return Array.from(
      root.querySelectorAll<HTMLButtonElement>('[data-persona-row]:not(:disabled)'),
    )
  }, [])

  const selectFirst = React.useCallback(() => {
    const first = visible.find(personaIsSelectable)
    if (first) onSelect(first)
  }, [onSelect, visible])

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && infoOpen) {
      event.preventDefault()
      event.stopPropagation()
      setInfoOpen(false)
      return
    }
    if (event.key === 'Escape' && onClose) {
      event.preventDefault()
      onClose()
      return
    }
    if (trapFocus && event.key === 'Tab') {
      const root = rootRef.current
      if (root) {
        const focusable = Array.from(
          root.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        )
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (first && last) {
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
      }
    }
    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return
    }
    const rows = focusableRows()
    if (rows.length === 0) return
    const active = document.activeElement as HTMLButtonElement | null
    const index = active ? rows.indexOf(active) : -1
    let next = -1
    if (event.key === 'ArrowDown') next = index < 0 ? 0 : Math.min(index + 1, rows.length - 1)
    if (event.key === 'ArrowUp') next = index < 0 ? rows.length - 1 : Math.max(index - 1, 0)
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = rows.length - 1
    if (next >= 0) {
      event.preventDefault()
      rows[next]?.focus()
    }
  }

  const emptyQuery = term.length > 0
  const emptyTags = activeSelectedTags.length > 0
  const emptyMessage = emptyTags
    ? labels.noMatchForTags(activeSelectedTags)
    : emptyQuery
      ? labels.emptyQuery(search.trim())
      : labels.empty

  return (
    <div
      ref={rootRef}
      data-as="persona-picker"
      className="flex min-h-0 flex-1 flex-col"
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center gap-2 border-b border-[var(--as-border)] p-2">
        {showBack ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-8 shrink-0 rounded-[var(--as-radius-sm)] max-sm:size-11"
            aria-label={labels.back}
            title={labels.back}
            onClick={onClose}
          >
            {icons.back ? (
              <icons.back aria-hidden="true" />
            ) : (
              <ChevronLeft aria-hidden="true" />
            )}
          </Button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-[var(--as-fg)]">{labels.panelTitle}</h2>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          data-as="persona-info-toggle"
          data-active={infoOpen || undefined}
          className="size-8 shrink-0 rounded-[var(--as-radius-sm)] aria-[expanded=true]:bg-[var(--as-secondary)] max-sm:size-11"
          aria-label={labels.infoButton}
          title={labels.infoButton}
          aria-expanded={infoOpen}
          aria-controls={infoOpen ? infoId : undefined}
          onClick={() => setInfoOpen((value) => !value)}
        >
          {icons.info ? (
            <icons.info aria-hidden="true" />
          ) : (
            <Info aria-hidden="true" />
          )}
        </Button>
        {searchCollapsible ? (
          <Button
            ref={searchToggleRef}
            type="button"
            size="icon"
            variant="ghost"
            data-as="persona-search-toggle"
            data-active={searchOpen || undefined}
            className="size-8 shrink-0 rounded-[var(--as-radius-sm)] aria-[expanded=true]:bg-[var(--as-secondary)] max-sm:size-11"
            aria-label={labels.searchButton}
            title={labels.searchButton}
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? searchId : undefined}
            onClick={toggleSearch}
          >
            <Search aria-hidden="true" />
          </Button>
        ) : null}
        {onManage ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            data-as="persona-manage-button"
            className="size-8 shrink-0 rounded-[var(--as-radius-sm)] max-sm:size-11"
            aria-label={labels.manage}
            title={labels.manage}
            onClick={onManage}
          >
            {icons.manage ? (
              <icons.manage aria-hidden="true" />
            ) : (
              <Settings2 aria-hidden="true" />
            )}
          </Button>
        ) : null}
      </div>

      {infoOpen ? (
        <div
          id={infoId}
          role="note"
          data-as="persona-info"
          className="border-b border-[var(--as-border)] px-3 py-2 text-xs text-[var(--as-muted-fg)]"
        >
          {labels.panelDescription}
        </div>
      ) : null}

      {searchOpen ? (
        <div id={searchId} className="p-2" onKeyDown={onSearchKeyDown}>
          <SearchInput
            // React 19 types include null in RefObject; React 18 does not.
            ref={searchRef as React.RefObject<HTMLInputElement>}
            value={search}
            onChange={setSearch}
            onSubmit={selectFirst}
            placeholder={labels.searchPlaceholder}
            ariaLabel={labels.searchLabel}
            clearLabel={labels.clearSearch}
          />
        </div>
      ) : null}

      {showTagFilter ? (
        <div
          data-as="persona-tag-filter"
          role="group"
          aria-label={labels.filterByTags}
          className="flex flex-col gap-1.5 px-2 pb-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--as-muted-fg)]">
              {labels.filterByTags}
            </span>
            <span className="flex items-center gap-1">
              {activeSelectedTags.length > 0 ? (
                <>
                  <span className="text-[11px] text-[var(--as-muted-fg)]">
                    {labels.tagsCount(activeSelectedTags.length)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-6 px-1.5 text-[10px] max-sm:min-h-11"
                    onClick={clearTagFilters}
                  >
                    {labels.clearFilters}
                  </Button>
                </>
              ) : null}
              {tagOptions.length > 6 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-expanded={showAllTags}
                  className="h-6 px-1.5 text-[10px] max-sm:min-h-11"
                  onClick={() => setShowAllTags((value) => !value)}
                >
                  {showAllTags
                    ? labels.showFewerTags
                    : labels.showAllTags(tagOptions.length)}
                </Button>
              ) : null}
            </span>
          </div>
          <div
            data-as="persona-tag-filter-options"
            className="flex max-h-24 flex-wrap items-center gap-1 overflow-y-auto"
          >
            {visibleTagOptions.map((tag) => {
              const selected = selectedLower.includes(tag.label.toLowerCase())
              return (
                <button
                  key={tag.label.toLowerCase()}
                  type="button"
                  data-persona-tag-filter-option
                  data-tag={tag.label}
                  aria-pressed={selected}
                  aria-label={labels.tagChipLabel(tag)}
                  title={selected ? labels.removeTag(tag) : undefined}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    'inline-flex cursor-pointer items-center rounded-full border px-0.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)] max-sm:min-h-11 motion-reduce:transition-none',
                    selected
                      ? 'border-[var(--as-primary)] bg-[color-mix(in_srgb,var(--as-primary)_12%,transparent)] text-[var(--as-fg)]'
                      : 'border-[var(--as-border)] bg-[var(--as-surface)] text-[var(--as-muted-fg)] hover:bg-[var(--as-secondary)]',
                  )}
                >
                  <PersonaTagChip
                    tag={tag}
                    className="border-0 bg-transparent px-1 text-inherit"
                  />
                </button>
              )
            })}
            {hiddenTagCount > 0 ? (
              <span className="text-[11px] text-[var(--as-muted-fg)]">
                +{hiddenTagCount}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="px-2 pb-2">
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
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5">
        {loading ? (
          <div
            data-as="persona-picker-loading"
            aria-busy="true"
            className="space-y-1.5 p-1"
          >
            <span className="sr-only">{labels.loading}</span>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : matching.length === 0 ? (
          <EmptyState
            role={emptyTags ? 'status' : undefined}
            icon={
              emptyQuery
                ? Search
                : emptyTags
                  ? Filter
                  : (icons.empty ?? UserRound)
            }
            title={emptyMessage}
            action={
              emptyQuery ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="max-sm:min-h-11"
                  onClick={() => {
                    setSearch('')
                    searchRef.current?.focus()
                  }}
                >
                  {labels.clearSearch}
                </Button>
              ) : emptyTags ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="max-sm:min-h-11"
                  onClick={() => {
                    clearTagFilters()
                    focusSearchOrToggle()
                  }}
                >
                  {labels.clearFilters}
                </Button>
              ) : undefined
            }
            compact
          />
        ) : (
          <div className="space-y-2">
            {groups.map(([scope, items]) => (
              <section
                key={scope}
                data-as="persona-tree-group"
                aria-label={labels.scopeLabel(scope)}
                className="space-y-0.5"
              >
                <p className="px-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--as-muted-fg)]">
                  {labels.scopeLabel(scope)}
                </p>
                <ul className="space-y-0.5">
                  {items.map((persona) => {
                    const scopeText = labels.scopeLabel(persona.scope)
                    const isCurrent = persona.id === currentId
                    const isPending = persona.id === pendingId
                    const selectable = personaIsSelectable(persona)
                    const descriptionId = `${uid}-description-${persona.id}`
                    const metaId = `${uid}-meta-${persona.id}`
                    const tagsId = `${uid}-tags-${persona.id}`
                    const stateId = `${uid}-state-${persona.id}`
                    const hasTags = Boolean(persona.tags && persona.tags.length > 0)
                    const showManaged = Boolean(persona.defaultLocked && persona.isDefault)
                    const stateText = [
                      isCurrent ? labels.currentBadge : null,
                      persona.isDefault ? labels.defaultBadge : null,
                      isPending ? labels.pendingBadge : null,
                      persona.archived ? labels.archivedBadge : null,
                      persona.unavailable ? labels.unavailableBadge : null,
                      persona.unavailableReason ?? null,
                      showManaged ? labels.managedByOrg : null,
                      persona.rowLocked ? labels.rowLocked : null,
                    ]
                      .filter(Boolean)
                      .join('. ')
                    const describedBy =
                      [
                        persona.description ? descriptionId : null,
                        stateText ? stateId : null,
                        persona.replyLanguage || persona.toolsSummary || persona.unavailableReason
                          ? metaId
                          : null,
                        hasTags ? tagsId : null,
                      ]
                        .filter(Boolean)
                        .join(' ') || undefined
                    const rules = personaActionRules({
                      ...persona,
                      hasSetDefault: Boolean(onSetDefault),
                      hasDuplicate: false,
                    })
                    return (
                      <li
                        key={persona.id}
                        data-as="persona-row"
                        className="flex items-start gap-1 rounded-[var(--as-radius-sm)] px-0.5 py-0.5 hover:bg-[var(--as-secondary)]"
                      >
                        <button
                          ref={isCurrent ? currentRowRef : undefined}
                          type="button"
                          data-persona-row
                          data-persona-id={persona.id}
                          aria-label={labels.rowLabel(persona.name, scopeText)}
                          aria-current={isCurrent ? 'true' : undefined}
                          aria-describedby={describedBy}
                          disabled={!selectable}
                          onClick={() => onSelect(persona)}
                          className="flex min-w-0 flex-1 cursor-pointer items-start gap-2 rounded-[var(--as-radius-sm)] px-1.5 py-1.5 text-start outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60 aria-[current=true]:bg-[color-mix(in_srgb,var(--as-ai)_8%,transparent)] max-sm:min-h-11 motion-reduce:transition-none"
                        >
                          <PersonaAvatar persona={persona} className="mt-0.5" />
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex flex-wrap items-center gap-1">
                              <bdi className="min-w-0 truncate text-sm font-medium text-[var(--as-fg)]">
                                {persona.name}
                              </bdi>
                              <PersonaScopeBadge scope={persona.scope} label={scopeText} />
                              {isCurrent ? (
                                <Badge variant="ai">
                                  <Check aria-hidden="true" className="size-3" />
                                  {labels.currentBadge}
                                </Badge>
                              ) : null}
                              {persona.isDefault ? (
                                <Badge variant="secondary">{labels.defaultBadge}</Badge>
                              ) : null}
                              {isPending ? (
                                <Badge variant="warning">{labels.pendingBadge}</Badge>
                              ) : null}
                              {persona.archived ? (
                                <Badge variant="outline">{labels.archivedBadge}</Badge>
                              ) : null}
                              {persona.unavailable ? (
                                <Badge variant="warning">{labels.unavailableBadge}</Badge>
                              ) : null}
                              {showManaged ? (
                                <Badge variant="outline">{labels.managedByOrg}</Badge>
                              ) : null}
                              {persona.rowLocked ? (
                                <span className="inline-flex items-center gap-0.5 text-[10px] text-[var(--as-muted-fg)]">
                                  <Lock aria-hidden="true" className="size-3" />
                                  <span className="sr-only">{labels.rowLocked}</span>
                                </span>
                              ) : null}
                              {stateText ? (
                                <span id={stateId} className="sr-only">
                                  {stateText}
                                </span>
                              ) : null}
                            </span>
                            {persona.description ? (
                              <span
                                id={descriptionId}
                                className="line-clamp-1 text-xs text-[var(--as-muted-fg)]"
                              >
                                {persona.description}
                              </span>
                            ) : null}
                            {persona.replyLanguage ||
                            persona.toolsSummary ||
                            persona.unavailableReason ? (
                              <span
                                id={metaId}
                                className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--as-muted-fg)]"
                              >
                                {persona.replyLanguage ? (
                                  <span>{labels.replyLanguage(persona.replyLanguage)}</span>
                                ) : null}
                                {persona.toolsSummary ? (
                                  <span>{persona.toolsSummary}</span>
                                ) : null}
                                {persona.unavailableReason ? (
                                  <span>{persona.unavailableReason}</span>
                                ) : null}
                              </span>
                            ) : null}
                            {hasTags && persona.tags ? (
                              <span
                                id={tagsId}
                                className="flex flex-wrap items-center gap-1"
                              >
                                {persona.tags.map((tag, tagIndex) => (
                                  <PersonaTagChip
                                    key={`${tag.label}-${tagIndex}`}
                                    tag={tag}
                                  />
                                ))}
                              </span>
                            ) : null}
                          </span>
                        </button>
                        <span className="flex shrink-0 items-center gap-0.5 pt-1">
                          {rules.setDefault ? (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-7 rounded-[var(--as-radius-sm)] max-sm:size-11"
                              aria-label={labels.makeDefault(persona.name)}
                              title={labels.makeDefault(persona.name)}
                              onClick={() => onSetDefault?.(persona)}
                            >
                              {icons.setDefault ? (
                                <icons.setDefault aria-hidden="true" />
                              ) : (
                                <Star aria-hidden="true" />
                              )}
                            </Button>
                          ) : null}

                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
            {matching.length > visible.length ? (
              <p className="px-1.5 pb-1 text-[11px] text-[var(--as-muted-fg)]">
                {labels.searchToNarrow}
              </p>
            ) : null}
          </div>
        )}
      </div>


    </div>
  )
}

export const PersonaPickerScreen = React.forwardRef<
  HTMLElement,
  PersonaPickerScreenProps
>(function PersonaPickerScreen(
  {
    personas,
    currentId,
    pendingId = null,
    onSelect,
    onSetDefault,
    onManage,
    loading = false,
    error = null,
    onRetry,
    onClose,
    autoFocusSearch = true,
    tagFilterMode = 'any',
    enableTagFilter = true,
    selectedTags,
    onSelectedTagsChange,
    searchCollapsible = true,
    searchInitiallyOpen = false,
    labels: labelsProp,
    icons: iconsProp,
    className,
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultLabels, ...labelsProp }),
    [labelsProp],
  )
  const icons = iconsProp ?? {}
  const searchRef = React.useRef<HTMLInputElement>(null)

  return (
    <section
      ref={ref}
      data-as="persona-picker-screen"
      role="region"
      aria-label={labels.panelTitle}
      className={cn(
        'flex max-h-[min(78vh,560px)] min-h-0 flex-col overflow-hidden rounded-[var(--as-radius-lg)] border border-[var(--as-border)] bg-[var(--as-surface-raised)] text-[var(--as-fg)] shadow-[var(--as-shadow-3)]',
        className,
      )}
    >
      <PersonaPickerBody
        personas={personas}
        currentId={currentId}
        pendingId={pendingId}
        onSelect={onSelect}
        onSetDefault={onSetDefault}
        onManage={onManage}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onClose={onClose}
        showBack={Boolean(onClose)}
        tagFilterMode={tagFilterMode}
        enableTagFilter={enableTagFilter}
        selectedTags={selectedTags}
        onSelectedTagsChange={onSelectedTagsChange}
        searchCollapsible={searchCollapsible}
        searchInitiallyOpen={searchInitiallyOpen}
        autoFocus={autoFocusSearch}
        labels={labels}
        icons={icons}
        searchRef={searchRef}
      />
    </section>
  )
})

export const PersonaSwitcher = React.forwardRef<HTMLDivElement, PersonaSwitcherProps>(
  function PersonaSwitcher(
    {
      personas,
      currentId,
      pendingId = null,
      onSelect,
      onSetDefault,
      onManage,
        loading = false,
      error = null,
      onRetry,
      variant = 'popover',
      size = 'md',
      disabled = false,
      disabledReason,
      returnFocusRef,
      tagFilterMode = 'any',
      enableTagFilter = true,
      selectedTags,
      onSelectedTagsChange,
      searchCollapsible = true,
      searchInitiallyOpen = false,
      labels: labelsProp,
      icons: iconsProp,
      className,
    },
    ref,
  ) {
    const labels = React.useMemo(
      () => ({ ...defaultLabels, ...labelsProp }),
      [labelsProp],
    )
    const icons = iconsProp ?? {}
    const uid = React.useId()
    const [open, setOpen] = React.useState(false)
    const triggerRef = React.useRef<HTMLButtonElement>(null)
    const searchRef = React.useRef<HTMLInputElement>(null)

    const current =
      personas.find((persona) => persona.id === currentId) ??
      (currentId === null ? (personas[0] ?? null) : null)
    const pending = pendingId
      ? (personas.find((persona) => persona.id === pendingId) ?? null)
      : null

    const closeAndRestore = () => {
      setOpen(false)
      ;(returnFocusRef?.current ?? triggerRef.current)?.focus()
    }

    const handleSelect = (persona: PersonaItem) => {
      setOpen(false)
      onSelect(persona)
      if (variant === 'inline') {
        ;(returnFocusRef?.current ?? triggerRef.current)?.focus()
      }
    }

    if (variant === 'inline') {
      const regionId = `${uid}-persona-region`
      return (
        <div
          ref={ref}
          data-as="persona-switcher"
          data-variant="inline"
          className={cn('flex min-w-0 flex-col gap-2', className)}
        >
          <PersonaTrigger
            ref={triggerRef}
            persona={current}
            pendingPersona={pending}
            size={size}
            labels={labels}
            icons={icons}
            aria-expanded={open}
            aria-controls={open ? regionId : undefined}
            disabled={disabled}
            title={disabledReason}
            onClick={() => setOpen((value) => !value)}
          />
          {open ? (
            <div id={regionId}>
              <PersonaPickerScreen
                personas={personas}
                currentId={currentId}
                pendingId={pendingId}
                onSelect={handleSelect}
                onSetDefault={onSetDefault}
                onManage={onManage}
                        loading={loading}
                error={error}
                onRetry={onRetry}
                onClose={closeAndRestore}
                tagFilterMode={tagFilterMode}
                enableTagFilter={enableTagFilter}
                selectedTags={selectedTags}
                onSelectedTagsChange={onSelectedTagsChange}
                searchCollapsible={searchCollapsible}
                searchInitiallyOpen={searchInitiallyOpen}
                labels={labels}
                icons={icons}
              />
            </div>
          ) : null}
        </div>
      )
    }

    return (
      <div
        ref={ref}
        data-as="persona-switcher"
        data-variant="popover"
        className={cn('inline-block min-w-0', className)}
      >
        <Popover
          modal
          open={open}
          onOpenChange={(next) => {
            if (disabled) return
            setOpen(next)
          }}
        >
          <PopoverTrigger asChild>
            <PersonaTrigger
              ref={triggerRef}
              persona={current}
              pendingPersona={pending}
              size={size}
              labels={labels}
              icons={icons}
              aria-haspopup="dialog"
              aria-expanded={open}
              disabled={disabled}
              title={disabledReason}
            />
          </PopoverTrigger>
          {open ? (
            <PopoverContent
              role="dialog"
              aria-modal="true"
              aria-label={labels.panelTitle}
              align="start"
              collisionPadding={8}
              onOpenAutoFocus={(event) => {
                event.preventDefault()
                // Focus synchronously so nested modal scopes (e.g. a chat
                // drawer) do not pull focus back to the trigger before the
                // body's autoFocus effect runs.
                const content = event.currentTarget as unknown as HTMLElement | null
                const target =
                  content?.querySelector<HTMLElement>('[data-as="persona-search-toggle"]') ??
                  content?.querySelector<HTMLElement>('input')
                target?.focus()
              }}
              onEscapeKeyDown={(event) => {
                const active = document.activeElement
                if (
                  searchRef.current &&
                  active instanceof HTMLElement &&
                  searchRef.current
                    .closest('[data-as="search-input"]')
                    ?.contains(active)
                ) {
                  event.preventDefault()
                }
              }}
              className="flex max-h-[min(78vh,560px)] w-[min(22.5rem,calc(100vw_-_2rem))] flex-col overflow-hidden p-0 shadow-[var(--as-shadow-pop)]"
            >
              <PersonaPickerBody
                personas={personas}
                currentId={currentId}
                pendingId={pendingId}
                onSelect={handleSelect}
                onSetDefault={onSetDefault}
                        onManage={onManage}
                loading={loading}
                error={error}
                onRetry={onRetry}
                showBack={false}
                trapFocus
                tagFilterMode={tagFilterMode}
                enableTagFilter={enableTagFilter}
                selectedTags={selectedTags}
                onSelectedTagsChange={onSelectedTagsChange}
                searchCollapsible={searchCollapsible}
                searchInitiallyOpen={searchInitiallyOpen}
                autoFocus
                labels={labels}
                icons={icons}
                searchRef={searchRef}
              />
            </PopoverContent>
          ) : null}
        </Popover>
      </div>
    )
  },
)
