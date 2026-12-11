import * as React from 'react'
import { AlertTriangle, type LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from '../button/Button'
import { Input } from '../input/Input'
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../modal/Modal'

export interface ConfirmationModalTypedEcho {
  /** Instruction and accessible label for the confirmation field. */
  label: string
  /** Exact server-echo value the draft must match before Confirm enables. */
  expected: string
  inputLabel?: string
  placeholder?: string
  hint?: string
  /** Shown once the field has been touched with a non-matching value. */
  mismatchLabel?: string
}

export interface ConfirmationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  busy?: boolean
  onConfirm: (typedEcho?: string) => void
  icon?: LucideIcon
  size?: 'sm' | 'md' | 'lg' | 'xl'
  closeLabel?: string
  typedEcho?: ConfirmationModalTypedEcho
}

export function ConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  icon: Icon = AlertTriangle,
  size = 'sm',
  closeLabel = 'Close',
  typedEcho,
}: ConfirmationModalProps) {
  const [draft, setDraft] = React.useState('')
  const [touched, setTouched] = React.useState(false)
  const expected = typedEcho?.expected

  React.useEffect(() => {
    setDraft('')
    setTouched(false)
  }, [open, expected])

  const matches = !typedEcho || draft === typedEcho.expected
  const mismatch = Boolean(typedEcho) && touched && draft.length > 0 && !matches

  const confirm = () => {
    if (typedEcho && !matches) {
      setTouched(true)
      return
    }
    onConfirm(typedEcho ? draft : undefined)
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size={size} closeLabel={closeLabel} aria-describedby={undefined}>
        <ModalHeader>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'rounded-[var(--as-radius)] p-2',
                destructive
                  ? 'bg-[var(--as-danger)]/10 text-[var(--as-danger)]'
                  : 'bg-[var(--as-secondary)] text-[var(--as-fg)]',
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <ModalTitle>{title}</ModalTitle>
          </div>
          {description ? <ModalDescription>{description}</ModalDescription> : null}
        </ModalHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            confirm()
          }}
        >
          {typedEcho ? (
            <div data-as="confirmation-modal-typed-echo" className="px-6 pb-4">
              {typedEcho.inputLabel ? (
                <p className="mb-2 text-sm text-[var(--as-muted-fg)]">
                  {typedEcho.label}
                </p>
              ) : null}
              <Input
                label={typedEcho.inputLabel ?? typedEcho.label}
                hint={typedEcho.hint}
                error={
                  mismatch
                    ? (typedEcho.mismatchLabel ?? 'The text does not match.')
                    : undefined
                }
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={() => setTouched(true)}
                placeholder={typedEcho.placeholder}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                disabled={busy}
              />
            </div>
          ) : null}
          <div className="flex flex-col-reverse gap-2 p-6 pt-0 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={destructive ? 'destructive' : 'default'}
              disabled={busy || (Boolean(typedEcho) && !matches)}
              loading={busy}
            >
              {confirmLabel}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  )
}
