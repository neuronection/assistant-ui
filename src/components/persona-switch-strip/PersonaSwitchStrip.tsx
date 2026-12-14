import * as React from 'react'
import { AlertTriangle, Archive, Check, Loader2, Undo2, X } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Button } from '../button/Button'

export type PersonaSwitchStripState =
  | 'pending'
  | 'queued'
  | 'undo'
  | 'stop-and-switch'
  | 'blocked'
  | 'archived'
  | 'error'

export interface PersonaSwitchStripLabels {
  pending: (pendingName: string, activeName?: string) => string
  queued: (pendingName: string, activeName?: string) => string
  undo: (pendingName: string, activeName?: string) => string
  stopAndSwitch: (pendingName: string, activeName?: string) => string
  blocked: (pendingName: string, activeName?: string) => string
  archived: (pendingName: string, activeName?: string) => string
  error: (pendingName: string, activeName?: string) => string
  undoAction: string
  stopAndSwitchAction: string
  retryAction: string
  dismissAction: string
}

const defaultLabels: PersonaSwitchStripLabels = {
  pending: (pendingName, activeName) =>
    activeName
      ? `Switching to ${pendingName} from ${activeName}. Applies from your next message.`
      : `Switching to ${pendingName}. Applies from your next message.`,
  queued: (pendingName, activeName) =>
    activeName
      ? `Queued switch to ${pendingName} from ${activeName}.`
      : `Queued switch to ${pendingName}.`,
  undo: (pendingName, activeName) =>
    activeName
      ? `Switched from ${activeName} to ${pendingName}.`
      : `Switched to ${pendingName}.`,
  stopAndSwitch: (pendingName, activeName) =>
    activeName
      ? `Switching from ${activeName} to ${pendingName} while a reply is running.`
      : `Switching to ${pendingName} while a reply is running.`,
  blocked: (pendingName) => `Cannot switch to ${pendingName}.`,
  archived: (pendingName) => `Previous persona ${pendingName} was archived.`,
  error: (pendingName) => `Could not switch to ${pendingName}.`,
  undoAction: 'Undo',
  stopAndSwitchAction: 'Stop and switch',
  retryAction: 'Retry',
  dismissAction: 'Dismiss',
}

export interface PersonaSwitchStripProps
  extends Omit<React.ComponentProps<'div'>, 'children'> {
  state: PersonaSwitchStripState
  pendingName?: string
  activeName?: string
  reason?: string
  onUndo?: () => void
  onStopAndSwitch?: () => void
  onRetry?: () => void
  onDismiss?: () => void
  busy?: boolean
  labels?: Partial<PersonaSwitchStripLabels>
}

export const PersonaSwitchStrip = React.forwardRef<
  HTMLDivElement,
  PersonaSwitchStripProps
>(function PersonaSwitchStrip(
  {
    state,
    pendingName,
    activeName,
    reason,
    onUndo,
    onStopAndSwitch,
    onRetry,
    onDismiss,
    busy = false,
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
  const pending = pendingName?.trim() || ''
  const active = activeName?.trim() || undefined
  const messageKey = state === 'stop-and-switch' ? 'stopAndSwitch' : state
  const baseMessage = labels[messageKey](pending, active)
  const message = reason ? `${baseMessage} ${reason}` : baseMessage
  const isAlert = state === 'blocked' || state === 'error'
  const role = isAlert ? 'alert' : 'status'
  const toneClass =
    state === 'error'
      ? 'border-[var(--as-danger)] bg-[color-mix(in_srgb,var(--as-danger)_8%,var(--as-surface))]'
      : state === 'blocked'
        ? 'border-[var(--as-warning)] bg-[color-mix(in_srgb,var(--as-warning)_12%,var(--as-surface))]'
        : state === 'archived'
          ? 'border-[var(--as-border)] bg-[var(--as-secondary)]'
          : state === 'undo'
            ? 'border-[var(--as-success)] bg-[color-mix(in_srgb,var(--as-success)_8%,var(--as-surface))]'
            : 'border-[var(--as-warning)] bg-[var(--as-surface)]'
  const Icon =
    state === 'error' || state === 'blocked'
      ? AlertTriangle
      : state === 'archived'
        ? Archive
        : state === 'undo'
          ? Check
          : state === 'pending' || state === 'queued' || state === 'stop-and-switch'
            ? Loader2
            : Undo2
  const spin =
    state === 'pending' || state === 'queued' || state === 'stop-and-switch'
  const showUndo =
    Boolean(onUndo) &&
    (state === 'pending' || state === 'queued' || state === 'undo')
  const showStop =
    Boolean(onStopAndSwitch) &&
    (state === 'pending' ||
      state === 'queued' ||
      state === 'stop-and-switch')
  const showRetry =
    Boolean(onRetry) && (state === 'blocked' || state === 'error')

  return (
    <div
      ref={ref}
      data-as="persona-switch-strip"
      data-state={state}
      role={role}
      aria-live={isAlert ? 'assertive' : 'polite'}
      aria-busy={busy || undefined}
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-2 rounded-[var(--as-radius)] border px-3 py-2 text-sm text-[var(--as-fg)] transition-colors motion-reduce:transition-none',
        toneClass,
        className,
      )}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'size-4 shrink-0',
          state === 'error'
            ? 'text-[var(--as-danger)]'
            : state === 'blocked' || spin
              ? 'text-[var(--as-warning)]'
              : state === 'undo'
                ? 'text-[var(--as-success)]'
                : 'text-[var(--as-muted-fg)]',
          spin && 'animate-spin motion-reduce:animate-none',
        )}
      />
      <p className="min-w-0 flex-1 break-words">
        <bdi>{message}</bdi>
      </p>
      <span className="flex shrink-0 flex-wrap items-center gap-1">
        {showUndo ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="max-sm:min-h-11"
            disabled={busy}
            onClick={onUndo}
          >
            <Undo2 aria-hidden="true" />
            {labels.undoAction}
          </Button>
        ) : null}
        {showStop ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="max-sm:min-h-11"
            disabled={busy}
            onClick={onStopAndSwitch}
          >
            {labels.stopAndSwitchAction}
          </Button>
        ) : null}
        {showRetry ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="max-sm:min-h-11"
            disabled={busy}
            onClick={onRetry}
          >
            {labels.retryAction}
          </Button>
        ) : null}
        {onDismiss ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-8 rounded-[var(--as-radius-sm)] max-sm:size-11"
            aria-label={labels.dismissAction}
            title={labels.dismissAction}
            disabled={busy}
            onClick={onDismiss}
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </span>
    </div>
  )
})
