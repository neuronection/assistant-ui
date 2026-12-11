import * as React from 'react'
import { Braces } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Textarea } from '../textarea/Textarea'

export interface TemplateVariable {
  key: string
  label?: string
  description?: string
  group?: string
}

export interface TemplatePromptFieldLabels {
  label: string
  placeholder: string
  hint: string
  variablesLabel: string
  variablesHint: string
  insertVariable: (key: string) => string
  byteCount: (bytes: number, max: number) => string
  softWarning: (max: number) => string
  overLimit: (max: number) => string
  tooManySubstitutions: (max: number) => string
  unsupportedSyntax: string
  invalidEncoding: string
  unknownTokens: (tokens: string[]) => string
  preview: string
  emptyVariables: string
}

export interface TemplatePromptFieldProps {
  value: string
  onChange: (value: string) => void
  variables?: TemplateVariable[]
  maxLength?: number
  softMax?: number
  label?: string
  hint?: string
  error?: string
  preview?: React.ReactNode
  disabled?: boolean
  name?: string
  rows?: number
  id?: string
  labels?: Partial<TemplatePromptFieldLabels>
  className?: string
}

const defaultLabels: TemplatePromptFieldLabels = {
  label: 'Instructions',
  placeholder: 'Describe how the assistant should behave…',
  hint: 'Plain text. Variables resolve at send time; HTML and scripts are shown as text, never run.',
  variablesLabel: 'Variables',
  variablesHint: 'Insert a runtime value at the caret.',
  insertVariable: (key) => `Insert {{${key}}}`,
  byteCount: (bytes, max) => `${bytes} / ${max} bytes`,
  softWarning: (max) => `This is longer than the recommended ${max} bytes.`,
  overLimit: (max) => `The limit is ${max} bytes.`,
  tooManySubstitutions: (max) => `At most ${max} variable substitutions are allowed.`,
  unsupportedSyntax:
    'Unsupported or unclosed template syntax. Use only {{variable}} placeholders.',
  invalidEncoding:
    'The text contains an unpaired surrogate and cannot be encoded as UTF-8.',
  unknownTokens: (tokens) =>
    `Unknown variable${tokens.length === 1 ? '' : 's'}: ${tokens.join(', ')}`,
  preview: 'Preview',
  emptyVariables: 'No variables are available.',
}

const MAX_SUBSTITUTIONS = 100
const TOKEN_PATTERN =
  /\{\{[ \t\n\r\f\v]*([A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*)[ \t\n\r\f\v]*\}\}/g
const UNSUPPORTED_MARKERS = ['{{', '{%', '{#']
const encoder = new TextEncoder()

function hasLoneSurrogate(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index)
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1)
      if (index + 1 >= value.length || next < 0xdc00 || next > 0xdfff) {
        return true
      }
      index += 1
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return true
    }
  }
  return false
}

function containsUnsupportedMarker(fragment: string): boolean {
  return UNSUPPORTED_MARKERS.some((marker) => fragment.includes(marker))
}

function hasUnsupportedSyntax(
  value: string,
  matches: RegExpMatchArray[],
): boolean {
  let last = 0
  for (const match of matches) {
    const start = match.index ?? 0
    if (containsUnsupportedMarker(value.slice(last, start))) return true
    last = start + match[0].length
  }
  return containsUnsupportedMarker(value.slice(last))
}

function analyzeTemplate(value: string, variables: TemplateVariable[]) {
  const allowed = new Set(variables.map((variable) => variable.key))
  const matches = Array.from(value.matchAll(TOKEN_PATTERN))
  const unknown = new Set<string>()
  for (const match of matches) {
    const name = match[1] ?? ''
    if (!allowed.has(name)) unknown.add(name)
  }
  return {
    bytes: encoder.encode(value).length,
    substitutions: matches.length,
    unknown: [...unknown].sort(),
    unsupported: hasUnsupportedSyntax(value, matches),
    invalidEncoding: hasLoneSurrogate(value),
  }
}

export const TemplatePromptField = React.forwardRef<
  HTMLTextAreaElement,
  TemplatePromptFieldProps
>(function TemplatePromptField(
  {
    value,
    onChange,
    variables = [],
    maxLength = 8192,
    softMax = 4000,
    label,
    hint,
    error,
    preview,
    disabled = false,
    name,
    rows = 8,
    id: idProp,
    labels: labelsProp,
    className,
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultLabels, ...labelsProp }),
    [labelsProp],
  )
  const autoId = React.useId()
  const id = idProp ?? autoId
  const hintId = `${id}-hint`
  const counterId = `${id}-counter`
  const errorId = `${id}-error`
  const validationId = `${id}-validation`
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const selectionRef = React.useRef<{ start: number; end: number }>({
    start: value.length,
    end: value.length,
  })
  const pendingCaret = React.useRef<number | null>(null)

  React.useImperativeHandle(
    ref,
    () => textareaRef.current as HTMLTextAreaElement,
  )

  const analysis = React.useMemo(
    () => analyzeTemplate(value, variables),
    [value, variables],
  )
  const overLimit = analysis.bytes > maxLength
  const tooMany = analysis.substitutions > MAX_SUBSTITUTIONS
  const softWarning = softMax > 0 && analysis.bytes > softMax && !overLimit
  const validationMessages = [
    analysis.invalidEncoding ? labels.invalidEncoding : null,
    overLimit ? labels.overLimit(maxLength) : null,
    tooMany ? labels.tooManySubstitutions(MAX_SUBSTITUTIONS) : null,
    analysis.unknown.length > 0 ? labels.unknownTokens(analysis.unknown) : null,
    analysis.unsupported ? labels.unsupportedSyntax : null,
  ].filter((message): message is string => Boolean(message))
  const invalid = Boolean(error) || validationMessages.length > 0
  const hintText = hint ?? labels.hint

  const describedBy =
    [
      hintText ? hintId : null,
      counterId,
      validationMessages.length > 0 ? validationId : null,
      error ? errorId : null,
    ]
      .filter(Boolean)
      .join(' ') || undefined

  React.useEffect(() => {
    const caret = pendingCaret.current
    if (caret === null) return
    pendingCaret.current = null
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.focus()
    textarea.setSelectionRange(caret, caret)
  })

  const saveSelection = (event: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = event.currentTarget
    selectionRef.current = {
      start: target.selectionStart ?? value.length,
      end: target.selectionEnd ?? value.length,
    }
  }

  const insertVariable = (key: string) => {
    const token = `{{${key}}}`
    const start = Math.min(selectionRef.current.start, value.length)
    const end = Math.min(
      Math.max(selectionRef.current.end, start),
      value.length,
    )
    const next = `${value.slice(0, start)}${token}${value.slice(end)}`
    const caret = start + token.length
    pendingCaret.current = caret
    selectionRef.current = { start: caret, end: caret }
    onChange(next)
  }

  return (
    <div
      data-as="template-prompt-field"
      className={cn('flex w-full flex-col gap-1.5', className)}
    >
      <label
        htmlFor={id}
        className="text-sm font-medium leading-none text-[var(--as-fg)]"
      >
        {label ?? labels.label}
      </label>

      <Textarea
        ref={textareaRef}
        id={id}
        name={name}
        rows={rows}
        value={value}
        disabled={disabled}
        maxLength={maxLength}
        placeholder={labels.placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          saveSelection(event)
          onChange(event.target.value)
        }}
        onSelect={saveSelection}
        onClick={saveSelection}
        onKeyUp={saveSelection}
        className="min-h-40 font-mono text-[13px]"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        {hintText ? (
          <p id={hintId} className="text-xs text-[var(--as-muted-fg)]">
            {hintText}
          </p>
        ) : null}
        <span
          id={counterId}
          aria-live="polite"
          className={cn(
            'text-xs tabular-nums text-[var(--as-muted-fg)]',
            overLimit && 'font-medium text-[var(--as-danger)]',
          )}
        >
          {labels.byteCount(analysis.bytes, maxLength)}
        </span>
      </div>

      {softWarning ? (
        <p role="status" className="text-xs text-[var(--as-warning)]">
          {labels.softWarning(softMax)}
        </p>
      ) : null}
      {validationMessages.length > 0 ? (
        <div
          id={validationId}
          role="alert"
          className="space-y-0.5 text-xs font-medium text-[var(--as-danger)]"
        >
          {validationMessages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--as-danger)]"
        >
          {error}
        </p>
      ) : null}

      <div
        data-as="template-prompt-field-variables"
        className="space-y-1.5"
        role="group"
        aria-label={labels.variablesLabel}
      >
        <div className="flex items-center gap-1 text-xs font-medium text-[var(--as-fg)]">
          <Braces aria-hidden="true" className="size-3.5 text-[var(--as-muted-fg)]" />
          {labels.variablesLabel}
        </div>
        <p className="text-xs text-[var(--as-muted-fg)]">
          {variables.length > 0 ? labels.variablesHint : labels.emptyVariables}
        </p>
        {variables.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {variables.map((variable) => (
              <button
                key={variable.key}
                type="button"
                data-as="template-prompt-variable"
                aria-label={labels.insertVariable(variable.key)}
                title={variable.description ?? `{{${variable.key}}}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => insertVariable(variable.key)}
                disabled={disabled}
                className="cursor-pointer rounded-full border border-[var(--as-border)] bg-[var(--as-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--as-fg)] transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {variable.label ?? variable.key}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {preview != null ? (
        <div
          data-as="template-prompt-field-preview"
          role="region"
          aria-label={labels.preview}
          className="space-y-1.5 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] p-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--as-muted-fg)]">
            {labels.preview}
          </p>
          <div className="text-sm text-[var(--as-fg)]">{preview}</div>
        </div>
      ) : null}
    </div>
  )
})
