import * as React from 'react'
import {
  Archive,
  Copy,
  History,
  Lock,
  LockOpen,
  Plus,
  Star,
  Trash2,
  Upload,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react'

import { cn } from '../../lib/utils'
import {
  matchesPersonaQuery,
  personaActionRules,
  personaMatchesTags,
  safePersonaHref,
  uniquePersonaTags,
} from '../../lib/persona'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { EmptyState } from '../empty-state/EmptyState'
import { ErrorBanner } from '../error-banner/ErrorBanner'
import { PersonaTagChip, type PersonaTag } from '../persona-fields'
import {
  PersonaAvatar,
  PersonaScopeBadge,
  type PersonaItem,
  type PersonaScope,
  type PersonaTagFilterMode,
} from '../persona-switcher'
import { SearchInput } from '../search-input/SearchInput'
import { Skeleton } from '../skeleton/Skeleton'

export type PersonaCardStatusTone = 'neutral' | 'success' | 'warning'
export type PersonaCardActionId =
  | 'open'
  | 'default'
  | 'duplicate'
  | 'delete'
  | 'archive'
  | 'publish'
  | 'lock'
  | 'unlock'
  | 'history'

export interface PersonaCardItem extends PersonaItem {
  imported?: boolean
  statusLabel?: string
  statusTone?: PersonaCardStatusTone
  meta?: string
  actionsDisabled?: boolean
  busyAction?: PersonaCardActionId | string | null
}

export interface PersonaCardGridLabels {
  gridLabel: string
  loading: string
  empty: string
  emptyDescription: string
  noResults: string
  noResultsDescription: string
  create: string
  retry: string
  clearFilters: string
  clearSearch: string
  searchLabel: string
  searchPlaceholder: string
  filterByTags: string
  tagsCount: (count: number) => string
  tagChipLabel: (tag: PersonaTag) => string
  showAllTags: (count: number) => string
  showFewerTags: string
  actionsNamed: (name: string) => string
  editNamed: (name: string) => string
  openNamed: (name: string) => string
  viewNamed: (name: string) => string
  duplicateNamed: (name: string) => string
  defaultNamed: (name: string) => string
  deleteNamed: (name: string) => string
  archiveNamed: (name: string) => string
  publishNamed: (name: string) => string
  lockNamed: (name: string) => string
  unlockNamed: (name: string) => string
  historyNamed: (name: string) => string
  scopeLabel: (scope: PersonaScope) => string
  defaultBadge: string
  importedBadge: string
  archivedBadge: string
  unavailableBadge: string
  managedByOrg: string
  rowLocked: string
  replyLanguage: (language: string) => string
  secondaryOverflow: (count: number) => string
}

export interface PersonaCardGridIcons {
  empty?: LucideIcon
  create?: LucideIcon
  duplicate?: LucideIcon
  setDefault?: LucideIcon
  delete?: LucideIcon
  archive?: LucideIcon
  publish?: LucideIcon
  lock?: LucideIcon
  unlock?: LucideIcon
  history?: LucideIcon
}

const defaultScopeLabels: Record<PersonaScope, string> = {
  user: 'Yours',
  organization: 'Organization',
  system: 'System',
  builtin: 'Built-in',
}

const defaultLabels: PersonaCardGridLabels = {
  gridLabel: 'Personas',
  loading: 'Loading personas…',
  empty: 'No personas yet',
  emptyDescription: 'Create a persona to shape how the assistant replies.',
  noResults: 'No personas match your filters.',
  noResultsDescription: 'Clear or change the search and tag filters.',
  create: 'New persona',
  retry: 'Retry',
  clearFilters: 'Clear filters',
  clearSearch: 'Clear',
  searchLabel: 'Search personas',
  searchPlaceholder: 'Search personas',
  filterByTags: 'Filter by tags',
  tagsCount: (count) => (count === 1 ? '1 tag' : `${count} tags`),
  tagChipLabel: (tag) => tag.label,
  showAllTags: (count) => `Show all ${count} tags`,
  showFewerTags: 'Show fewer tags',
  actionsNamed: (name) => `Actions for ${name}`,
  editNamed: (name) => `Edit ${name}`,
  openNamed: (name) => `Open ${name}`,
  viewNamed: (name) => `View ${name}`,
  duplicateNamed: (name) => `Duplicate ${name}`,
  defaultNamed: (name) => `Make ${name} the default`,
  deleteNamed: (name) => `Delete ${name}`,
  archiveNamed: (name) => `Archive ${name}`,
  publishNamed: (name) => `Publish ${name}`,
  lockNamed: (name) => `Lock ${name}`,
  unlockNamed: (name) => `Unlock ${name}`,
  historyNamed: (name) => `Version history for ${name}`,
  scopeLabel: (scope) => defaultScopeLabels[scope],
  defaultBadge: 'Default',
  importedBadge: 'Imported',
  archivedBadge: 'Archived',
  unavailableBadge: 'Not available',
  managedByOrg: 'Managed by your organization',
  rowLocked: 'Read-only',
  replyLanguage: (language) => `Replies in ${language}`,
  secondaryOverflow: (count) => `${count} more markers`,
}

const statusBadgeVariant: Record<
  PersonaCardStatusTone,
  'secondary' | 'success' | 'warning'
> = {
  neutral: 'secondary',
  success: 'success',
  warning: 'warning',
}

export interface PersonaCardProps
  extends Omit<React.ComponentProps<'article'>, 'children'> {
  persona: PersonaCardItem
  onOpen: (persona: PersonaCardItem) => void
  hrefFor?: (persona: PersonaCardItem) => string | undefined
  busyAction?: PersonaCardActionId | string | null
  onDuplicate?: (persona: PersonaCardItem) => void
  onSetDefault?: (persona: PersonaCardItem) => void
  onDelete?: (persona: PersonaCardItem) => void
  onArchive?: (persona: PersonaCardItem) => void
  onPublish?: (persona: PersonaCardItem) => void
  onLock?: (persona: PersonaCardItem) => void
  onUnlock?: (persona: PersonaCardItem) => void
  onVersionHistory?: (persona: PersonaCardItem) => void
  renderActions?: (persona: PersonaCardItem) => React.ReactNode
  labels?: Partial<PersonaCardGridLabels>
  icons?: PersonaCardGridIcons
}

export const PersonaCard = React.forwardRef<HTMLElement, PersonaCardProps>(
  function PersonaCard(
    {
      persona,
      onOpen,
      hrefFor,
      busyAction: busyActionProp,
      onDuplicate,
      onSetDefault,
      onDelete,
      onArchive,
      onPublish,
      onLock,
      onUnlock,
      onVersionHistory,
      renderActions,
      labels: labelsProp,
      icons,
      className,
      ...props
    },
    ref,
  ) {
    const labels = { ...defaultLabels, ...labelsProp }
    const actionsDisabled = persona.actionsDisabled === true
    const busyAction = busyActionProp ?? persona.busyAction ?? null
    const rules = personaActionRules({
      ...persona,
      hasSetDefault: Boolean(onSetDefault),
      hasDuplicate: Boolean(onDuplicate),
      hasDelete: Boolean(onDelete),
      hasArchive: Boolean(onArchive),
      hasPublish: Boolean(onPublish),
      hasLock: Boolean(onLock),
      hasUnlock: Boolean(onUnlock),
      hasVersionHistory: Boolean(onVersionHistory),
    })
    const openLabel = labelsProp?.openNamed
      ? labels.openNamed(persona.name)
      : labelsProp?.viewNamed
        ? labels.viewNamed(persona.name)
        : labels.editNamed(persona.name)
    const safeHref = safePersonaHref(hrefFor?.(persona))
    const tags = persona.tags ?? []
    const metaItems = [
      persona.replyLanguage ? labels.replyLanguage(persona.replyLanguage) : null,
      persona.unavailableReason ?? null,
      persona.meta ?? null,
    ].filter((item): item is string => Boolean(item))
    const DuplicateIcon = icons?.duplicate ?? Copy
    const StarIcon = icons?.setDefault ?? Star
    const DeleteIcon = icons?.delete ?? Trash2
    const ArchiveIcon = icons?.archive ?? Archive
    const PublishIcon = icons?.publish ?? Upload
    const LockIcon = icons?.lock ?? Lock
    const UnlockIcon = icons?.unlock ?? LockOpen
    const HistoryIcon = icons?.history ?? History
    const uid = React.useId()
    const bodyId = `${uid}-body`
    const stateId = `${uid}-state`
    const showManaged = Boolean(persona.defaultLocked && persona.isDefault)
    const primaryState = persona.statusLabel ? (
      <Badge
        variant={statusBadgeVariant[persona.statusTone ?? 'neutral']}
        data-persona-status={persona.statusTone ?? 'neutral'}
      >
        {persona.statusLabel}
      </Badge>
    ) : persona.isDefault ? (
      <Badge variant="secondary">{labels.defaultBadge}</Badge>
    ) : null
    const secondaryMarkers = [
      persona.statusLabel && persona.isDefault
        ? { key: 'default', label: labels.defaultBadge, variant: 'outline' as const }
        : null,
      persona.imported
        ? { key: 'imported', label: labels.importedBadge, variant: 'outline' as const }
        : null,
      persona.archived
        ? { key: 'archived', label: labels.archivedBadge, variant: 'outline' as const }
        : null,
      persona.unavailable
        ? { key: 'unavailable', label: labels.unavailableBadge, variant: 'warning' as const }
        : null,
      showManaged
        ? { key: 'managed', label: labels.managedByOrg, variant: 'outline' as const }
        : null,
    ].filter(
      (
        entry,
      ): entry is {
        key: string
        label: string
        variant: 'outline' | 'warning'
      } => entry !== null,
    )
    const visibleSecondary = secondaryMarkers.slice(0, 2)
    const overflowSecondary = secondaryMarkers.slice(2)
    const stateText = [
      persona.description ?? null,
      persona.statusLabel ?? null,
      persona.isDefault ? labels.defaultBadge : null,
      persona.imported ? labels.importedBadge : null,
      persona.archived ? labels.archivedBadge : null,
      persona.unavailable ? labels.unavailableBadge : null,
      persona.unavailableReason ?? null,
      showManaged ? labels.managedByOrg : null,
      persona.rowLocked ? labels.rowLocked : null,
      ...tags.map((tag) => tag.label),
      persona.replyLanguage ? labels.replyLanguage(persona.replyLanguage) : null,
    ]
      .filter(Boolean)
      .join('. ')
    const hasActionButtons =
      rules.setDefault ||
      rules.duplicate ||
      rules.delete ||
      rules.archive ||
      rules.publish ||
      rules.lock ||
      rules.unlock ||
      rules.history
    const extraActions = renderActions?.(persona)
    const hasActions = hasActionButtons || Boolean(extraActions)
    const bodyClassName =
      'flex min-w-0 flex-1 cursor-pointer flex-col gap-2 rounded-[var(--as-radius-lg)] p-3 text-start outline-none transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-60 aria-[busy=true]:opacity-60 motion-reduce:transition-none'
    const bodyContent = (
      <>
        <span className="flex min-w-0 items-start gap-2.5">
          <PersonaAvatar
            persona={persona}
            size="md"
            className="size-10 text-sm [&_svg]:size-5"
          />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <bdi className="min-w-0 truncate text-sm font-semibold text-[var(--as-fg)]">
              {persona.name}
            </bdi>
            <span
              data-as="persona-card-badges"
              className="flex min-w-0 flex-wrap items-center gap-1"
            >
              <PersonaScopeBadge
                scope={persona.scope}
                label={labels.scopeLabel(persona.scope)}
              />
              {primaryState}
            </span>
            {visibleSecondary.length > 0 ? (
              <span
                data-as="persona-card-secondary"
                className="flex min-w-0 flex-wrap items-center gap-1"
              >
                {visibleSecondary.map((marker) => (
                  <Badge key={marker.key} variant={marker.variant}>
                    {marker.label}
                  </Badge>
                ))}
                {overflowSecondary.length > 0 ? (
                  <Badge
                    variant="outline"
                    title={overflowSecondary.map((marker) => marker.label).join(', ')}
                  >
                    +{overflowSecondary.length}
                    <span className="sr-only">
                      {' '}
                      {overflowSecondary.map((marker) => marker.label).join(', ')}
                    </span>
                  </Badge>
                ) : null}
              </span>
            ) : null}
          </span>
        </span>
        {persona.description ? (
          <span className="line-clamp-2 min-w-0 break-words text-xs text-[var(--as-muted-fg)]">
            {persona.description}
          </span>
        ) : null}
        {tags.length > 0 ? (
          <span
            data-as="persona-card-tags"
            className="flex min-w-0 flex-wrap items-center gap-1"
          >
            {tags.map((tag, index) => (
              <PersonaTagChip key={`${tag.label}-${index}`} tag={tag} />
            ))}
          </span>
        ) : null}
        {metaItems.length > 0 ? (
          <span
            data-as="persona-card-meta"
            className="flex min-w-0 flex-wrap items-center gap-x-2 text-[11px] text-[var(--as-muted-fg)]"
          >
            {metaItems.map((item, index) => (
              <span key={index} className="min-w-0 break-words">
                {item}
              </span>
            ))}
          </span>
        ) : null}
        {stateText ? (
          <span id={stateId} className="sr-only">
            {stateText}
          </span>
        ) : null}
      </>
    )

    const isOpenBusy = busyAction === 'open'

    return (
      <article
        ref={ref}
        data-as="persona-card"
        data-persona-id={persona.id}
        className={cn(
          'flex min-w-0 flex-col overflow-hidden rounded-[var(--as-radius-lg)] border border-[var(--as-border)] bg-[var(--as-surface)] text-[var(--as-fg)] transition-colors hover:border-[var(--as-fg)]/20 hover:shadow-[var(--as-shadow-1)] motion-reduce:transition-none',
          className,
        )}
        {...props}
      >
        {safeHref ? (
          <a
            id={bodyId}
            data-as="persona-card-open"
            href={safeHref}
            aria-label={openLabel}
            title={openLabel}
            aria-describedby={stateText ? stateId : undefined}
            aria-busy={isOpenBusy || undefined}
            onClick={(event) => {
              if (isOpenBusy) {
                event.preventDefault()
                return
              }
              onOpen(persona)
            }}
            className={bodyClassName}
          >
            {bodyContent}
          </a>
        ) : (
          <button
            id={bodyId}
            type="button"
            data-as="persona-card-open"
            aria-label={openLabel}
            title={openLabel}
            aria-describedby={stateText ? stateId : undefined}
            aria-busy={isOpenBusy || undefined}
            disabled={isOpenBusy}
            onClick={() => onOpen(persona)}
            className={bodyClassName}
          >
            {bodyContent}
          </button>
        )}
        {hasActions ? (
          <div
            data-as="persona-card-actions"
            role="group"
            aria-label={labels.actionsNamed(persona.name)}
            className="flex flex-wrap items-center gap-1 border-t border-[var(--as-border)] px-2 py-1.5"
          >
            {rules.setDefault ? (
              <CardAction
                action="default"
                icon={StarIcon}
                label={labels.defaultNamed(persona.name)}
                busy={busyAction === 'default'}
                disabled={actionsDisabled}
                onClick={() => onSetDefault?.(persona)}
              />
            ) : null}
            {rules.duplicate ? (
              <CardAction
                action="duplicate"
                icon={DuplicateIcon}
                label={labels.duplicateNamed(persona.name)}
                busy={busyAction === 'duplicate'}
                disabled={actionsDisabled}
                onClick={() => onDuplicate?.(persona)}
              />
            ) : null}
            {rules.archive ? (
              <CardAction
                action="archive"
                icon={ArchiveIcon}
                label={labels.archiveNamed(persona.name)}
                busy={busyAction === 'archive'}
                disabled={actionsDisabled}
                onClick={() => onArchive?.(persona)}
              />
            ) : null}
            {rules.publish ? (
              <CardAction
                action="publish"
                icon={PublishIcon}
                label={labels.publishNamed(persona.name)}
                busy={busyAction === 'publish'}
                disabled={actionsDisabled}
                onClick={() => onPublish?.(persona)}
              />
            ) : null}
            {rules.lock ? (
              <CardAction
                action="lock"
                icon={LockIcon}
                label={labels.lockNamed(persona.name)}
                busy={busyAction === 'lock'}
                disabled={actionsDisabled}
                onClick={() => onLock?.(persona)}
              />
            ) : null}
            {rules.unlock ? (
              <CardAction
                action="unlock"
                icon={UnlockIcon}
                label={labels.unlockNamed(persona.name)}
                busy={busyAction === 'unlock'}
                disabled={actionsDisabled}
                onClick={() => onUnlock?.(persona)}
              />
            ) : null}
            {rules.history ? (
              <CardAction
                action="history"
                icon={HistoryIcon}
                label={labels.historyNamed(persona.name)}
                busy={busyAction === 'history'}
                disabled={actionsDisabled}
                onClick={() => onVersionHistory?.(persona)}
              />
            ) : null}
            {extraActions}
            {rules.delete ? (
              <CardAction
                action="delete"
                icon={DeleteIcon}
                label={labels.deleteNamed(persona.name)}
                busy={busyAction === 'delete'}
                disabled={actionsDisabled}
                danger
                onClick={() => onDelete?.(persona)}
              />
            ) : null}
          </div>
        ) : null}
      </article>
    )
  },
)

function CardAction({
  action,
  icon: Icon,
  label,
  busy,
  disabled,
  danger,
  onClick,
}: {
  action: PersonaCardActionId
  icon: LucideIcon
  label: string
  busy: boolean
  disabled: boolean
  danger?: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      data-action={action}
      className={cn(
        'size-8 rounded-[var(--as-radius-sm)] max-sm:size-11',
        danger &&
          'text-[var(--as-danger)] hover:bg-[color-mix(in_srgb,var(--as-danger)_10%,transparent)] focus-visible:outline-[var(--as-danger)]',
      )}
      aria-label={label}
      title={label}
      loading={busy}
      disabled={disabled}
      onClick={onClick}
    >
      {busy ? null : <Icon aria-hidden="true" />}
    </Button>
  )
}

export interface PersonaCardGridProps
  extends Omit<React.ComponentProps<'div'>, 'children'> {
  personas: PersonaCardItem[]
  onOpen: (persona: PersonaCardItem) => void
  hrefFor?: (persona: PersonaCardItem) => string | undefined
  onCreate?: () => void
  onRetry?: () => void
  onDuplicate?: (persona: PersonaCardItem) => void
  onSetDefault?: (persona: PersonaCardItem) => void
  onDelete?: (persona: PersonaCardItem) => void
  onArchive?: (persona: PersonaCardItem) => void
  onPublish?: (persona: PersonaCardItem) => void
  onLock?: (persona: PersonaCardItem) => void
  onUnlock?: (persona: PersonaCardItem) => void
  onVersionHistory?: (persona: PersonaCardItem) => void
  renderActions?: (persona: PersonaCardItem) => React.ReactNode
  busyAction?: PersonaCardActionId | string | null | ((persona: PersonaCardItem) => string | null)
  loading?: boolean
  error?: string | null
  emptyLabel?: string
  noResultsLabel?: string
  noResultsDescription?: string
  toolbar?: React.ReactNode
  footer?: React.ReactNode
  searchable?: boolean
  searchValue?: string
  defaultSearchValue?: string
  onSearchChange?: (value: string) => void
  enableTagFilter?: boolean
  selectedTags?: string[]
  onSelectedTagsChange?: (labels: string[]) => void
  tagFilterMode?: PersonaTagFilterMode
  labels?: Partial<PersonaCardGridLabels>
  icons?: PersonaCardGridIcons
}

export const PersonaCardGrid = React.forwardRef<HTMLDivElement, PersonaCardGridProps>(
  function PersonaCardGrid(
    {
      personas,
      onOpen,
      hrefFor,
      onCreate,
      onRetry,
      onDuplicate,
      onSetDefault,
      onDelete,
      onArchive,
      onPublish,
      onLock,
      onUnlock,
      onVersionHistory,
      renderActions,
      busyAction,
      loading = false,
      error = null,
      emptyLabel,
      noResultsLabel,
      noResultsDescription,
      toolbar,
      footer,
      searchable = false,
      searchValue,
      defaultSearchValue = '',
      onSearchChange,
      enableTagFilter = false,
      selectedTags,
      onSelectedTagsChange,
      tagFilterMode = 'any',
      labels: labelsProp,
      icons: iconsProp,
      className,
      style,
      ...props
    },
    ref,
  ) {
    const labels = React.useMemo(
      () => ({ ...defaultLabels, ...labelsProp }),
      [labelsProp],
    )
    const icons = iconsProp ?? {}
    const EmptyIcon = icons.empty ?? UserRound
    const CreateIcon = icons.create ?? Plus
    const [internalSearch, setInternalSearch] = React.useState(defaultSearchValue)
    const [internalTags, setInternalTags] = React.useState<string[]>([])
    const [showAllTags, setShowAllTags] = React.useState(false)
    const search = searchValue ?? internalSearch
    const activeTags = selectedTags ?? internalTags
    const term = search.trim().toLowerCase()
    const selectedLower = React.useMemo(
      () => activeTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
      [activeTags],
    )
    const tagOptions = React.useMemo(() => uniquePersonaTags(personas), [personas])
    const visibleTagOptions = showAllTags ? tagOptions : tagOptions.slice(0, 6)
    const hiddenTagCount = tagOptions.length - visibleTagOptions.length
    const showTagFilter = enableTagFilter && tagOptions.length > 0
    const showFilters = searchable || showTagFilter
    const hasFilters = term.length > 0 || activeTags.length > 0
    const setSearch = (next: string) => {
      if (searchValue === undefined) setInternalSearch(next)
      onSearchChange?.(next)
    }
    const setTags = (next: string[]) => {
      if (selectedTags === undefined) setInternalTags(next)
      onSelectedTagsChange?.(next)
    }
    const toggleTag = (tag: PersonaTag) => {
      const key = tag.label.trim().toLowerCase()
      if (selectedLower.includes(key)) {
        setTags(activeTags.filter((label) => label.trim().toLowerCase() !== key))
      } else {
        setTags([...activeTags, tag.label])
      }
    }
    const clearFilters = () => {
      setSearch('')
      setTags([])
    }
    const filtered = React.useMemo(
      () =>
        hasFilters
          ? personas.filter(
              (persona) =>
                (matchesPersonaQuery(persona, term) ||
                  labels
                    .scopeLabel(persona.scope)
                    .toLowerCase()
                    .includes(term)) &&
                personaMatchesTags(persona, selectedLower, tagFilterMode),
            )
          : personas,
      [personas, hasFilters, term, labels, selectedLower, tagFilterMode],
    )
    const isEmpty = personas.length === 0
    const isNoResults = !isEmpty && hasFilters && filtered.length === 0
    const showError = Boolean(error)
    const showLoading = loading && !showError
    const state = showError
      ? 'error'
      : showLoading
        ? 'loading'
        : isEmpty
          ? 'empty'
          : isNoResults
            ? 'no-results'
            : 'ready'
    const resolveBusyAction = (persona: PersonaCardItem) =>
      typeof busyAction === 'function' ? busyAction(persona) : busyAction

    return (
      <div
        ref={ref}
        data-as="persona-card-grid"
        data-state={state}
        role="group"
        aria-label={labels.gridLabel}
        aria-busy={showLoading || undefined}
        style={{ ...style, '--as-persona-card-min': '240px' } as React.CSSProperties}
        className={cn('grid min-w-0 gap-3', className)}
        {...props}
      >
        {showFilters || toolbar ? (
          <div
            data-as="persona-card-toolbar"
            className="col-span-full flex min-w-0 flex-col gap-2"
          >
            {showFilters ? (
              <div data-as="persona-card-filters" className="flex min-w-0 flex-col gap-2">
                {searchable ? (
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder={labels.searchPlaceholder}
                    ariaLabel={labels.searchLabel}
                    clearLabel={labels.clearSearch}
                  />
                ) : null}
                {showTagFilter ? (
                  <div
                    data-as="persona-card-tag-filter"
                    role="group"
                    aria-label={labels.filterByTags}
                    className="flex min-w-0 flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--as-muted-fg)]">
                        {labels.filterByTags}
                      </span>
                      <span className="flex items-center gap-1">
                        {activeTags.length > 0 ? (
                          <>
                            <span className="text-[11px] text-[var(--as-muted-fg)]">
                              {labels.tagsCount(activeTags.length)}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-6 px-1.5 text-[10px] max-sm:min-h-11"
                              onClick={() => setTags([])}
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
                    <div className="flex max-h-24 flex-wrap items-center gap-1 overflow-y-auto">
                      {visibleTagOptions.map((tag) => {
                        const selected = selectedLower.includes(tag.label.toLowerCase())
                        return (
                          <button
                            key={tag.label.toLowerCase()}
                            type="button"
                            data-persona-card-tag-filter-option
                            data-tag={tag.label}
                            aria-pressed={selected}
                            aria-label={labels.tagChipLabel(tag)}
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
                {hasFilters ? (
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs max-sm:min-h-11"
                      onClick={clearFilters}
                    >
                      <X aria-hidden="true" />
                      {labels.clearFilters}
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}
            {toolbar}
          </div>
        ) : null}
        {error ? (
          <ErrorBanner
            className="col-span-full"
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
        {showLoading ? (
          <>
            <span className="sr-only">{labels.loading}</span>
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                data-as="persona-card-skeleton"
                aria-hidden="true"
                className="flex min-w-0 flex-col gap-2 rounded-[var(--as-radius-lg)] border border-[var(--as-border)] bg-[var(--as-surface)] p-3"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <Skeleton className="size-10 shrink-0 rounded-full" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </>
        ) : showError && isEmpty ? null : isEmpty ? (
          <EmptyState
            className="col-span-full"
            icon={EmptyIcon}
            title={emptyLabel ?? labels.empty}
            description={labels.emptyDescription}
            action={
              onCreate ? (
                <Button type="button" size="sm" className="max-sm:min-h-11" onClick={onCreate}>
                  <CreateIcon aria-hidden="true" />
                  {labels.create}
                </Button>
              ) : undefined
            }
          />
        ) : isNoResults ? (
          <EmptyState
            className="col-span-full"
            role="status"
            icon={EmptyIcon}
            title={noResultsLabel ?? labels.noResults}
            description={noResultsDescription ?? labels.noResultsDescription}
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="max-sm:min-h-11"
                onClick={clearFilters}
              >
                {labels.clearFilters}
              </Button>
            }
          />
        ) : (
          filtered.map((persona) => (
            <PersonaCard
              key={persona.id}
              className="min-w-0"
              persona={persona}
              onOpen={onOpen}
              hrefFor={hrefFor}
              busyAction={resolveBusyAction(persona)}
              onDuplicate={onDuplicate}
              onSetDefault={onSetDefault}
              onDelete={onDelete}
              onArchive={onArchive}
              onPublish={onPublish}
              onLock={onLock}
              onUnlock={onUnlock}
              onVersionHistory={onVersionHistory}
              renderActions={renderActions}
              labels={labelsProp}
              icons={icons}
            />
          ))
        )}
        {footer ? (
          <div data-as="persona-card-footer" className="col-span-full min-w-0">
            {footer}
          </div>
        ) : null}
      </div>
    )
  },
)
