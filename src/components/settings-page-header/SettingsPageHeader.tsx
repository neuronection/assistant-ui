import * as React from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Badge } from '../badge/Badge'

export interface SettingsPageHeaderProps
  extends Omit<React.ComponentProps<'header'>, 'title'> {
  icon?: LucideIcon
  title: string
  description?: React.ReactNode
  scopeLabel?: React.ReactNode
  status?: React.ReactNode
  actions?: React.ReactNode
}

export const SettingsPageHeader = React.forwardRef<
  HTMLElement,
  SettingsPageHeaderProps
>(function SettingsPageHeader(
  {
    icon: Icon,
    title,
    description,
    scopeLabel,
    status,
    actions,
    className,
    ...props
  },
  ref,
) {
  return (
    <header
      ref={ref}
      data-as="settings-page-header"
      className={cn('flex flex-wrap items-start gap-3', className)}
      {...props}
    >
      {Icon ? (
        <span
          data-as="settings-page-header-icon"
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[var(--as-radius)] bg-[color-mix(in_srgb,var(--as-primary)_12%,var(--as-surface-raised))] text-[var(--as-primary)]"
        >
          <Icon className="size-5" />
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-[var(--as-fg)]">{title}</h1>
          {scopeLabel ? (
            <Badge data-as="settings-page-header-scope" variant="outline">
              {scopeLabel}
            </Badge>
          ) : null}
          {status}
        </div>
        {description ? (
          <p
            data-as="settings-page-header-description"
            className="mt-0.5 max-w-2xl text-sm text-[var(--as-muted-fg)]"
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div
          data-as="settings-page-header-actions"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          {actions}
        </div>
      ) : null}
    </header>
  )
})
