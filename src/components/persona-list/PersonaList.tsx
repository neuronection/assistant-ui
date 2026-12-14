import * as React from 'react'
import {
  Copy,
  Plus,
  Star,
  Trash2,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

import { cn } from '../../lib/utils'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { EmptyState } from '../empty-state/EmptyState'
import { ErrorBanner } from '../error-banner/ErrorBanner'
import { PersonaTagChip } from '../persona-fields'
import {
  PersonaAvatar,
  PersonaScopeBadge,
  type PersonaItem,
  type PersonaScope,
} from '../persona-switcher'
import { Skeleton } from '../skeleton/Skeleton'

export type PersonaCardStatusTone = 'neutral' | 'success' | 'warning'

export interface PersonaCardItem extends PersonaItem {
  imported?: boolean
  statusLabel?: string
  statusTone?: PersonaCardStatusTone
  meta?: string
  actionsDisabled?: boolean
}

export interface PersonaCardGridLabels {
  gridLabel: string
  loading: string
  empty: string
  emptyDescription: string
  create: string
  retry: string
  actionsNamed: (name: string) => string
  editNamed: (name: string) => string
  duplicateNamed: (name: string) => string
  defaultNamed: (name: string) => string
  deleteNamed: (name: string) => string
  scopeLabel: (scope: PersonaScope) => string
  defaultBadge: string
  importedBadge: string
  archivedBadge: string
  unavailableBadge: string
  managedByOrg: string
  replyLanguage: (language: string) => string
}

export interface PersonaCardGridIcons {
  empty?: LucideIcon
  create?: LucideIcon
  duplicate?: LucideIcon
  setDefault?: LucideIcon
  delete?: LucideIcon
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
  create: 'New persona',
  retry: 'Retry',
  actionsNamed: (name) => `Actions for ${name}`,
  editNamed: (name) => `Edit ${name}`,
  duplicateNamed: (name) => `Duplicate ${name}`,
  defaultNamed: (name) => `Make ${name} the default`,
  deleteNamed: (name) => `Delete ${name}`,
  scopeLabel: (scope) => defaultScopeLabels[scope],
  defaultBadge: 'Default',
  importedBadge: 'Imported',
  archivedBadge: 'Archived',
  unavailableBadge: 'Not available',
  managedByOrg: 'Managed by your organization',
  replyLanguage: (language) => `Replies in ${language}`,
}

const gridStyle: React.CSSProperties = {
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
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
  onDuplicate?: (persona: PersonaCardItem) => void
  onSetDefault?: (persona: PersonaCardItem) => void
  onDelete?: (persona: PersonaCardItem) => void
  labels?: Partial<PersonaCardGridLabels>
  icons?: PersonaCardGridIcons
}

export const PersonaCard = React.forwardRef<HTMLElement, PersonaCardProps>(
  function PersonaCard(
    {
      persona,
      onOpen,
      onDuplicate,
      onSetDefault,
      onDelete,
      labels: labelsProp,
      icons,
      className,
      ...props
    },
    ref,
  ) {
    const labels = { ...defaultLabels, ...labelsProp }
    const disabled = persona.actionsDisabled === true
    const showDefault =
      Boolean(onSetDefault) &&
      persona.isDefault !== true &&
      persona.defaultLocked !== true
    const showDuplicate =
      Boolean(onDuplicate) &&
      persona.copyable !== false &&
      (persona.rowLocked !== true || persona.copyable === true)
    const showDelete = Boolean(onDelete) && persona.rowLocked !== true
    const hasActions = showDefault || showDuplicate || showDelete
    const tags = persona.tags ?? []
    const metaItems = [
      persona.replyLanguage ? labels.replyLanguage(persona.replyLanguage) : null,
      persona.meta ?? null,
    ].filter((item): item is string => Boolean(item))
    const DuplicateIcon = icons?.duplicate ?? Copy
    const StarIcon = icons?.setDefault ?? Star
    const DeleteIcon = icons?.delete ?? Trash2

    return (
      <article
        ref={ref}
        data-as="persona-card"
        data-persona-id={persona.id}
        className={cn(
          'flex min-w-0 flex-col overflow-hidden rounded-[var(--as-radius-lg)] border border-[var(--as-border)] bg-[var(--as-surface)] text-[var(--as-fg)]',
          className,
        )}
        {...props}
      >
        <button
          type="button"
          data-as="persona-card-open"
          aria-label={labels.editNamed(persona.name)}
          title={labels.editNamed(persona.name)}
          disabled={disabled}
          onClick={() => onOpen(persona)}
          className="flex min-w-0 flex-1 cursor-pointer flex-col gap-2 rounded-[var(--as-radius-lg)] p-3 text-start outline-none transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-60"
        >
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
              <span className="flex min-w-0 flex-wrap items-center gap-1">
                <PersonaScopeBadge
                  scope={persona.scope}
                  label={labels.scopeLabel(persona.scope)}
                />
                {persona.statusLabel ? (
                  <Badge
                    variant={
                      statusBadgeVariant[persona.statusTone ?? 'neutral']
                    }
                    data-persona-status={persona.statusTone ?? 'neutral'}
                  >
                    {persona.statusLabel}
                  </Badge>
                ) : null}
                {persona.isDefault ? (
                  <Badge variant="secondary">{labels.defaultBadge}</Badge>
                ) : null}
                {persona.imported ? (
                  <Badge variant="outline">{labels.importedBadge}</Badge>
                ) : null}
                {persona.archived ? (
                  <Badge variant="outline">{labels.archivedBadge}</Badge>
                ) : null}
                {persona.unavailable ? (
                  <Badge variant="danger">{labels.unavailableBadge}</Badge>
                ) : null}
                {persona.defaultLocked && persona.isDefault ? (
                  <Badge variant="outline">{labels.managedByOrg}</Badge>
                ) : null}
              </span>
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
        </button>
        {hasActions ? (
          <div
            data-as="persona-card-actions"
            role="group"
            aria-label={labels.actionsNamed(persona.name)}
            className="flex flex-wrap items-center gap-1 border-t border-[var(--as-border)] px-2 py-1.5"
          >
            {showDefault ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                data-action="default"
                className="size-8 rounded-[var(--as-radius-sm)]"
                aria-label={labels.defaultNamed(persona.name)}
                title={labels.defaultNamed(persona.name)}
                disabled={disabled}
                onClick={() => onSetDefault?.(persona)}
              >
                <StarIcon aria-hidden="true" />
              </Button>
            ) : null}
            {showDuplicate ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                data-action="duplicate"
                className="size-8 rounded-[var(--as-radius-sm)]"
                aria-label={labels.duplicateNamed(persona.name)}
                title={labels.duplicateNamed(persona.name)}
                disabled={disabled}
                onClick={() => onDuplicate?.(persona)}
              >
                <DuplicateIcon aria-hidden="true" />
              </Button>
            ) : null}
            {showDelete ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                data-action="delete"
                className="size-8 rounded-[var(--as-radius-sm)]"
                aria-label={labels.deleteNamed(persona.name)}
                title={labels.deleteNamed(persona.name)}
                disabled={disabled}
                onClick={() => onDelete?.(persona)}
              >
                <DeleteIcon aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        ) : null}
      </article>
    )
  },
)

export interface PersonaCardGridProps
  extends Omit<React.ComponentProps<'div'>, 'children'> {
  personas: PersonaCardItem[]
  onOpen: (persona: PersonaCardItem) => void
  onCreate?: () => void
  onRetry?: () => void
  onDuplicate?: (persona: PersonaCardItem) => void
  onSetDefault?: (persona: PersonaCardItem) => void
  onDelete?: (persona: PersonaCardItem) => void
  loading?: boolean
  error?: string | null
  emptyLabel?: string
  labels?: Partial<PersonaCardGridLabels>
  icons?: PersonaCardGridIcons
}

export const PersonaCardGrid = React.forwardRef<HTMLDivElement, PersonaCardGridProps>(
  function PersonaCardGrid(
    {
      personas,
      onOpen,
      onCreate,
      onRetry,
      onDuplicate,
      onSetDefault,
      onDelete,
      loading = false,
      error = null,
      emptyLabel,
      labels: labelsProp,
      icons: iconsProp,
      className,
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
    const isEmpty = personas.length === 0

    return (
      <div
        ref={ref}
        data-as="persona-card-grid"
        data-state={loading ? 'loading' : error ? 'error' : isEmpty ? 'empty' : 'ready'}
        role="group"
        aria-label={labels.gridLabel}
        aria-busy={loading || undefined}
        style={gridStyle}
        className={cn('grid min-w-0 gap-3', className)}
        {...props}
      >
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
        {loading ? (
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
        ) : error && isEmpty ? null : isEmpty ? (
          <EmptyState
            className="col-span-full"
            icon={EmptyIcon}
            title={emptyLabel ?? labels.empty}
            description={labels.emptyDescription}
            action={
              onCreate ? (
                <Button type="button" size="sm" onClick={onCreate}>
                  <CreateIcon aria-hidden="true" />
                  {labels.create}
                </Button>
              ) : undefined
            }
          />
        ) : (
          personas.map((persona) => (
            <PersonaCard
              key={persona.id}
              className="min-w-0"
              persona={persona}
              onOpen={onOpen}
              onDuplicate={onDuplicate}
              onSetDefault={onSetDefault}
              onDelete={onDelete}
              labels={labels}
              icons={icons}
            />
          ))
        )}
      </div>
    )
  },
)
