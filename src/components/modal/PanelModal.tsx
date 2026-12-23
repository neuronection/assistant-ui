import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'
import { ModalDescription } from './Modal'

const panelModalVariants = cva('', {
  variants: {
    size: {
      sm: 'sm:max-w-sm',
      md: 'sm:max-w-md',
      lg: 'sm:max-w-lg',
      xl: 'sm:max-w-xl',
      '2xl': 'sm:max-w-2xl',
      '3xl': 'sm:max-w-4xl',
      '4xl': 'sm:max-w-6xl',
    },
  },
  // Panels default to the wider 2xl width (42rem); explicit names match Modal.
  defaultVariants: {
    size: '2xl',
  },
})

export interface PanelModalProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    'title'
  >,
    VariantProps<typeof panelModalVariants> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: React.ReactNode
  description?: React.ReactNode
  headerIcon?: React.ReactNode
  headerActions?: React.ReactNode
  footer?: React.ReactNode
  hideHeader?: boolean
  bodyFill?: boolean
  bodyClassName?: string
  closeLabel?: string
}

/**
 * Dialog panel with a header (icon, title, description, actions, close),
 * scrollable body and optional sticky footer — full-screen on mobile,
 * centered card on desktop. For plain dialogs prefer the `Modal` parts; for
 * compact forms prefer `FormModal`.
 *
 * `bodyFill` makes the body the fill region above the footer so a child flex
 * column (e.g. a form with its own scrolling field area) can own scrolling.
 */
export const PanelModal = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  PanelModalProps
>(function PanelModal(
  {
    open,
    onOpenChange,
    title,
    description,
    headerIcon,
    headerActions,
    footer,
    hideHeader = false,
    bodyFill = false,
    bodyClassName,
    closeLabel = 'Close',
    size,
    className,
    children,
    ...props
  },
  ref,
) {
  const contentProps = description ? props : { 'aria-describedby': undefined, ...props }
  const bodyPadding =
    hideHeader && !bodyFill ? 'px-5 pt-10 pb-5 sm:px-6 sm:pb-6' : 'p-5 sm:p-6'
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-as="modal-overlay"
          className="as-anim-fade fixed inset-0 z-[var(--as-z-modal)] bg-[var(--as-overlay)]"
        />
        <DialogPrimitive.Content
          ref={ref}
          data-as="panel-modal"
          className={cn(
            'as-anim-pop fixed inset-0 z-[var(--as-z-modal)] flex flex-col overflow-y-auto bg-[var(--as-surface-raised)] text-[var(--as-fg)] shadow-[var(--as-shadow-3)] focus:outline-none',
            'sm:inset-0 sm:mx-auto sm:my-auto sm:h-fit sm:max-h-[90vh] sm:w-fit sm:rounded-[var(--as-radius-lg)] sm:border sm:border-[var(--as-border)]',
            panelModalVariants({ size }),
            className,
          )}
          {...contentProps}
        >
          {hideHeader ? (
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="absolute right-3 top-3 z-10 rounded-[var(--as-radius-sm)] bg-[var(--as-surface-raised)] p-1.5 text-[var(--as-muted-fg)] transition-colors hover:bg-[var(--as-secondary)] hover:text-[var(--as-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
            >
              <X aria-hidden="true" className="size-4" />
            </DialogPrimitive.Close>
          ) : (
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--as-border)] px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                {headerIcon}
                <div className="min-w-0">
                  {title ? (
                    <DialogPrimitive.Title className="break-words font-semibold leading-snug text-[var(--as-fg)]">
                      {title}
                    </DialogPrimitive.Title>
                  ) : null}
                  {description ? (
                    <ModalDescription className="line-clamp-2 break-words text-xs">{description}</ModalDescription>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {headerActions}
                <DialogPrimitive.Close
                  aria-label={closeLabel}
                  className="rounded-[var(--as-radius-sm)] p-1.5 text-[var(--as-muted-fg)] transition-colors hover:bg-[var(--as-secondary)] hover:text-[var(--as-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
                >
                  <X aria-hidden="true" className="size-5" />
                </DialogPrimitive.Close>
              </div>
            </div>
          )}
          <div
            data-as="panel-modal-body"
            className={cn(
              // flex-auto (1 1 auto), not flex-1 (1 1 0%): inside the
              // content-sized dialog WebKit collapses a zero flex-basis body
              // to 0px, so only the header/footer rendered in pywebview.
              'min-h-0 flex-auto',
              bodyFill && 'flex flex-col overflow-hidden',
              bodyClassName ?? bodyPadding,
            )}
          >
            {children}
          </div>
          {footer ? (
            <div className="shrink-0 border-t border-[var(--as-border)] px-5 py-4 sm:px-6">
              {footer}
            </div>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
})
