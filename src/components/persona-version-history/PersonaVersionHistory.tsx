import * as React from 'react'
import { History, RotateCcw } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { EmptyState } from '../empty-state/EmptyState'
import { FormModal } from '../form-modal/FormModal'
import { Textarea } from '../textarea/Textarea'

export interface PersonaVersion {
  id: string
  version: string | number
  createdAt: string
  published?: boolean
  current?: boolean
  contentHash?: string
  note?: string
}

export interface PersonaVersionHistoryLabels {
  title: string
  empty: string
  versionLabel: (version: string | number) => string
  publishedBadge: string
  currentBadge: string
  compare: string
  compareNamed: (version: string | number) => string
  restore: string
  restoreNamed: (version: string | number) => string
  restoring: string
  diffLabel: string
  diffEmpty: string
}

const defaultLabels: PersonaVersionHistoryLabels = {
  title: 'Version history',
  empty: 'No versions yet.',
  versionLabel: (version) => `Version ${version}`,
  publishedBadge: 'Published',
  currentBadge: 'Current',
  compare: 'Compare',
  compareNamed: (version) => `Compare version ${version}`,
  restore: 'Restore',
  restoreNamed: (version) => `Restore version ${version}`,
  restoring: 'Restoring…',
  diffLabel: 'Version diff',
  diffEmpty: 'Select a version to compare.',
}

export interface PersonaVersionHistoryProps
  extends Omit<React.ComponentProps<'section'>, 'children'> {
  versions: PersonaVersion[]
  selectedVersionId?: string | null
  onCompare?: (version: PersonaVersion) => void
  diffSlot?: React.ReactNode
  onRestore?: (version: PersonaVersion) => void
  restoringVersion?: string | null
  disabled?: boolean
  labels?: Partial<PersonaVersionHistoryLabels>
}

export const PersonaVersionHistory = React.forwardRef<
  HTMLElement,
  PersonaVersionHistoryProps
>(function PersonaVersionHistory(
  {
    versions,
    selectedVersionId = null,
    onCompare,
    diffSlot,
    onRestore,
    restoringVersion = null,
    disabled = false,
    labels: labelsProp,
    className,
    ...props
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultLabels, ...labelsProp }),
    [labelsProp],
  )
  const uid = React.useId()
  const titleId = `${uid}-title`
  const busy = Boolean(restoringVersion)

  return (
    <section
      ref={ref}
      data-as="persona-version-history"
      aria-labelledby={titleId}
      aria-busy={busy || undefined}
      className={cn('flex min-w-0 flex-col gap-4', className)}
      {...props}
    >
      <div className="flex items-center gap-2">
        <History aria-hidden="true" className="size-4 text-[var(--as-muted-fg)]" />
        <h3 id={titleId} className="text-sm font-semibold text-[var(--as-fg)]">
          {labels.title}
        </h3>
      </div>
      {versions.length === 0 ? (
        <p className="text-sm text-[var(--as-muted-fg)]">{labels.empty}</p>
      ) : (
        <ul className="flex min-w-0 flex-col gap-2">
          {versions.map((version) => {
            const selected = version.id === selectedVersionId
            const restoring = restoringVersion === version.id
            const labelledVersion = labels.versionLabel(version.version)
            return (
              <li
                key={version.id}
                data-as="persona-version-row"
                data-version-id={version.id}
                data-selected={selected || undefined}
                className={cn(
                  'flex min-w-0 flex-wrap items-center gap-2 rounded-[var(--as-radius)] border px-3 py-2 transition-colors motion-reduce:transition-none',
                  selected
                    ? 'border-[var(--as-primary)] bg-[color-mix(in_srgb,var(--as-primary)_8%,var(--as-surface))]'
                    : 'border-[var(--as-border)] bg-[var(--as-surface)]',
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-medium text-[var(--as-fg)]">
                      {labelledVersion}
                    </span>
                    {version.current ? (
                      <Badge variant="ai">{labels.currentBadge}</Badge>
                    ) : null}
                    {version.published ? (
                      <Badge variant="success">{labels.publishedBadge}</Badge>
                    ) : null}
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-[var(--as-muted-fg)]">
                    <time dateTime={version.createdAt}>{version.createdAt}</time>
                    {version.contentHash ? (
                      <code
                        dir="ltr"
                        className="min-w-0 truncate font-mono text-[11px]"
                      >
                        {version.contentHash}
                      </code>
                    ) : null}
                    {version.note ? (
                      <span className="min-w-0 break-words">{version.note}</span>
                    ) : null}
                  </span>
                </span>
                <span className="flex shrink-0 flex-wrap items-center gap-1">
                  {onCompare ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="max-sm:min-h-11"
                      aria-label={labels.compareNamed(version.version)}
                      disabled={disabled || busy}
                      onClick={() => onCompare(version)}
                    >
                      {labels.compare}
                    </Button>
                  ) : null}
                  {onRestore ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="max-sm:min-h-11"
                      aria-label={labels.restoreNamed(version.version)}
                      loading={restoring}
                      disabled={disabled || busy}
                      onClick={() => onRestore(version)}
                    >
                      {restoring ? null : <RotateCcw aria-hidden="true" />}
                      {restoring ? labels.restoring : labels.restore}
                    </Button>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <div
        data-as="persona-version-diff"
        role="region"
        aria-label={labels.diffLabel}
        className="min-w-0"
      >
        {diffSlot ?? (
          <EmptyState
            compact
            title={labels.diffEmpty}
            description=""
          />
        )}
      </div>
    </section>
  )
})

export interface PersonaPublishDialogLabels {
  title: string
  description: string
  changeNoteLabel: string
  changeNotePlaceholder: string
  changeNoteRequired: string
  dirtyNotice: (reason?: string) => string
  diffLabel: string
  diffEmpty: string
  publish: string
  cancel: string
  close: string
}

const defaultPublishLabels: PersonaPublishDialogLabels = {
  title: 'Publish changes',
  description: 'Publish a new version of this persona.',
  changeNoteLabel: 'Change note',
  changeNotePlaceholder: 'Describe what changed in this version.',
  changeNoteRequired: 'Enter a change note before publishing.',
  dirtyNotice: (reason) =>
    reason
      ? `Publishing is blocked: ${reason}`
      : 'Publishing is blocked until outstanding changes are resolved.',
  diffLabel: 'Changes',
  diffEmpty: 'No changes to preview.',
  publish: 'Publish',
  cancel: 'Cancel',
  close: 'Close',
}

export interface PersonaPublishDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  diff?: React.ReactNode
  changeNote: string
  onChangeNote: (value: string) => void
  noteRequired?: boolean
  dirty?: boolean
  dirtyReason?: string
  submitDisabled?: boolean
  submitting?: boolean
  error?: string | null
  labels?: Partial<PersonaPublishDialogLabels>
  onSubmit?: () => void
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function PersonaPublishDialog({
  open,
  onOpenChange,
  diff,
  changeNote,
  onChangeNote,
  noteRequired = false,
  dirty = false,
  dirtyReason,
  submitDisabled = false,
  submitting = false,
  error = null,
  labels: labelsProp,
  onSubmit,
  size = 'lg',
}: PersonaPublishDialogProps) {
  const labels = React.useMemo(
    () => ({ ...defaultPublishLabels, ...labelsProp }),
    [labelsProp],
  )
  const noteMissing = noteRequired && changeNote.trim().length === 0
  const blocked = submitDisabled || noteMissing || dirty || submitting

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={labels.title}
      description={labels.description}
      size={size}
      submitLabel={labels.publish}
      cancelLabel={labels.cancel}
      closeLabel={labels.close}
      submitting={submitting}
      submitDisabled={blocked}
      onSubmit={onSubmit ?? (() => {})}
    >
      <div className="flex flex-col gap-4">
        {error ? (
          <p
            role="alert"
            data-as="persona-publish-error"
            className="rounded-[var(--as-radius)] border border-[var(--as-danger)] bg-[color-mix(in_srgb,var(--as-danger)_8%,var(--as-surface))] px-3 py-2 text-xs font-medium text-[var(--as-danger)]"
          >
            {error}
          </p>
        ) : null}
        {dirty ? (
          <p
            role="status"
            data-as="persona-publish-dirty"
            className="rounded-[var(--as-radius)] border border-[var(--as-warning)] bg-[color-mix(in_srgb,var(--as-warning)_12%,var(--as-surface))] px-3 py-2 text-xs text-[var(--as-fg)]"
          >
            {labels.dirtyNotice(dirtyReason)}
          </p>
        ) : null}
        <div
          data-as="persona-publish-diff"
          role="region"
          aria-label={labels.diffLabel}
          className="min-w-0"
        >
          {diff ?? (
            <p className="text-xs text-[var(--as-muted-fg)]">{labels.diffEmpty}</p>
          )}
        </div>
        <Textarea
          label={labels.changeNoteLabel}
          value={changeNote}
          placeholder={labels.changeNotePlaceholder}
          disabled={submitting}
          error={noteMissing ? labels.changeNoteRequired : undefined}
          onChange={(event) => onChangeNote(event.target.value)}
        />
      </div>
    </FormModal>
  )
}
