import * as React from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../button/Button'
import { ErrorBanner } from '../error-banner/ErrorBanner'

export type AdminResourceEditorMode = 'instant' | 'save-bar' | 'card'

export interface AdminResourceEditorLabels {
  save: string
  saving: string
  saved: string
  cancel: string
  retry: string
  unsavedChanges: string
}

export interface AdminResourceEditorProps
  extends Omit<React.ComponentProps<'section'>, 'title'> {
  mode: AdminResourceEditorMode
  title?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  dirty?: boolean
  saving?: boolean
  saved?: boolean
  error?: string | null
  validation?: React.ReactNode
  onSave?: () => void
  onCancel?: () => void
  onRetry?: () => void
  footer?: React.ReactNode
  labels?: Partial<AdminResourceEditorLabels>
  className?: string
}

const defaultLabels: AdminResourceEditorLabels = {
  save: 'Save',
  saving: 'Saving…',
  saved: 'Saved',
  cancel: 'Cancel',
  retry: 'Retry',
  unsavedChanges: 'Unsaved changes',
}

export const AdminResourceEditor = React.forwardRef<
  HTMLElement,
  AdminResourceEditorProps
>(function AdminResourceEditor(
  {
    mode,
    title,
    description,
    children,
    dirty = false,
    saving = false,
    saved = false,
    error = null,
    validation,
    onSave,
    onCancel,
    onRetry,
    footer,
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
  const titleId = title ? `${uid}-title` : undefined
  const status = saving
    ? labels.saving
    : dirty
      ? labels.unsavedChanges
      : saved
        ? labels.saved
        : null
  const useForm = mode !== 'instant'

  const body = (
    <>
      {validation ? (
        <div data-as="admin-resource-editor-validation" className="space-y-2">
          {validation}
        </div>
      ) : null}
      <div data-as="admin-resource-editor-fields" className="space-y-3">
        {children}
      </div>
      {error ? (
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
      ) : null}
    </>
  )

  const actions =
    useForm && (onSave || onCancel || footer) ? (
      <div
        data-as="admin-resource-editor-actions"
        className={cn(
          'flex flex-wrap items-center gap-2 border-t border-[var(--as-border)] pt-3',
          mode === 'card' ? 'mt-3' : 'mt-4',
        )}
      >
        {footer ? <div className="flex flex-wrap items-center gap-2">{footer}</div> : null}
        {status ? (
          <p
            role="status"
            aria-live="polite"
            className="text-xs font-medium text-[var(--as-muted-fg)]"
          >
            {status}
          </p>
        ) : null}
        <div className="ms-auto flex flex-wrap items-center gap-2">
          {onCancel ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onCancel}
              disabled={saving}
            >
              {labels.cancel}
            </Button>
          ) : null}
          {onSave ? (
            <Button
              type="submit"
              size="sm"
              loading={saving}
              disabled={!dirty || saving}
            >
              {labels.save}
            </Button>
          ) : null}
        </div>
      </div>
    ) : null

  const content = useForm ? (
    <form
      data-as="admin-resource-editor-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (!dirty || saving) return
        onSave?.()
      }}
      className="space-y-3"
    >
      {body}
      {actions}
    </form>
  ) : (
    <div className="space-y-3">
      {body}
      {status ? (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-[var(--as-muted-fg)]"
        >
          {status}
        </p>
      ) : null}
    </div>
  )

  return (
    <section
      ref={ref}
      data-as="admin-resource-editor"
      data-mode={mode}
      aria-labelledby={titleId}
      className={cn(
        mode === 'card' &&
          'rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] p-4',
        className,
      )}
      {...props}
    >
      {title || description ? (
        <div
          data-as="admin-resource-editor-header"
          className="mb-3 flex flex-wrap items-start gap-2"
        >
          <div className="min-w-0 flex-1">
            {title ? (
              <h2
                id={titleId}
                className="text-base font-semibold tracking-tight text-[var(--as-fg)]"
              >
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-sm text-[var(--as-muted-fg)]">{description}</p>
            ) : null}
          </div>
        </div>
      ) : null}
      {content}
    </section>
  )
})
