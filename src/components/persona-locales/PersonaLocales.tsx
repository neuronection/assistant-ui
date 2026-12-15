import * as React from 'react'
import { ChevronDown, Sparkles, Trash2 } from 'lucide-react'

import { localeLabel, localeOptions } from '../../lib/languages'
import { cn } from '../../lib/utils'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { Combobox, type ComboboxOption } from '../combobox/Combobox'
import { Input } from '../input/Input'
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from '../menu/Menu'
import {
  PERSONA_LOCALE_DESCRIPTION_MAX,
  PERSONA_LOCALE_LANGUAGE_NOTES_MAX,
  PERSONA_LOCALE_NAME_MAX,
} from '../persona-fields'
import { Textarea } from '../textarea/Textarea'

export type PersonaLocaleSource = 'authored' | 'machine' | 'source'
export type PersonaLocaleStatus = 'published' | 'needs-review' | string

export interface PersonaLocaleRow {
  locale: string
  name?: string
  description?: string
  languageNotes?: string
  source?: PersonaLocaleSource
  status?: PersonaLocaleStatus
  localized?: boolean
  removable?: boolean
}

export interface PersonaLocalesEditorLabels {
  title: string
  localeSwitcherLabel: string
  localeOptionLabel: (endonym: string, code: string, badge?: string) => string
  sourceBadge: string
  authoredBadge: string
  machineBadge: string
  needsReviewBadge: string
  notLocalizedBadge: string
  publishedBadge: string
  sourceLanguageLabel: string
  sourceLanguagePlaceholder: string
  sourceLanguageDisabledHint: string
  nameLabel: string
  descriptionLabel: string
  languageNotesLabel: string
  sourceFallback: (value: string) => string
  nameTooLong: (max: number) => string
  descriptionTooLong: (max: number) => string
  languageNotesTooLong: (max: number) => string
  generate: string
  generating: string
  generateNamed: (locale: string) => string
  addLocaleLabel: string
  addLocalePlaceholder: string
  addLocale: string
  removeLocale: string
  removeNamed: (locale: string) => string
  empty: string
}

const defaultLabels: PersonaLocalesEditorLabels = {
  title: 'Localized versions',
  localeSwitcherLabel: 'Locale',
  localeOptionLabel: (endonym, code, badge) =>
    badge ? `${endonym} (${code}) — ${badge}` : `${endonym} (${code})`,
  sourceBadge: 'Source',
  authoredBadge: 'Authored',
  machineBadge: 'Machine',
  needsReviewBadge: 'Needs review',
  notLocalizedBadge: 'Not localized',
  publishedBadge: 'Published',
  sourceLanguageLabel: 'Source language',
  sourceLanguagePlaceholder: 'Select source language…',
  sourceLanguageDisabledHint:
    'Source language cannot be changed for this persona.',
  nameLabel: 'Name',
  descriptionLabel: 'Description',
  languageNotesLabel: 'Language notes',
  sourceFallback: (value) => `Source: ${value}`,
  nameTooLong: (max) => `Name must be ${max} characters or fewer.`,
  descriptionTooLong: (max) => `Description must be ${max} characters or fewer.`,
  languageNotesTooLong: (max) =>
    `Language notes must be ${max} characters or fewer.`,
  generate: 'Generate with AI',
  generating: 'Generating…',
  generateNamed: (locale) => `Generate ${locale} with AI`,
  addLocaleLabel: 'Add locale',
  addLocalePlaceholder: 'Choose a locale',
  addLocale: 'Add',
  removeLocale: 'Remove locale',
  removeNamed: (locale) => `Remove ${locale}`,
  empty: 'No localized versions yet.',
}

export interface PersonaLocalesEditorProps
  extends Omit<React.ComponentProps<'section'>, 'onChange' | 'children'> {
  locales: PersonaLocaleRow[]
  activeLocale: string
  onActiveLocaleChange: (locale: string) => void
  sourceLocale?: string
  onSourceLocaleChange?: (locale: string) => void
  sourceLocaleOptions?: ComboboxOption[]
  availableLocales?: string[]
  onAddLocale?: (locale: string) => void
  onRemoveLocale?: (locale: string) => void
  onChange: (locale: string, patch: Partial<PersonaLocaleRow>) => void
  generateAction?: (locale: string) => void
  generatingLocale?: string | null
  generationErrors?: Record<string, string>
  generateDisabledReason?: string
  maxLengths?: Partial<{
    name: number
    description: number
    languageNotes: number
  }>
  disabled?: boolean
  readOnly?: boolean
  labels?: Partial<PersonaLocalesEditorLabels>
  error?: string | null
}

type LocaleBadgeTone = 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'ai'

interface LocaleBadgeInfo {
  label: string
  variant: LocaleBadgeTone
}

function localeBadge(
  row: PersonaLocaleRow,
  sourceLocale: string | undefined,
  labels: PersonaLocalesEditorLabels,
): LocaleBadgeInfo | null {
  if (row.locale === sourceLocale || row.source === 'source') {
    return { label: labels.sourceBadge, variant: 'default' }
  }
  if (row.source === 'authored') {
    return { label: labels.authoredBadge, variant: 'success' }
  }
  if (row.source === 'machine') {
    return { label: labels.machineBadge, variant: 'ai' }
  }
  if (row.status === 'needs-review') {
    return { label: labels.needsReviewBadge, variant: 'warning' }
  }
  if (
    row.localized === false ||
    (!row.name && !row.description && !row.languageNotes)
  ) {
    return { label: labels.notLocalizedBadge, variant: 'outline' }
  }
  if (row.status === 'published') {
    return { label: labels.publishedBadge, variant: 'secondary' }
  }
  return null
}

function localeDisplay(code: string): { endonym: string; code: string; english: string } {
  const label = localeLabel(code)
  if (!label) return { endonym: code, code, english: code }
  return { endonym: label.nativeName, code: label.code, english: label.name }
}

export const PersonaLocalesEditor = React.forwardRef<
  HTMLElement,
  PersonaLocalesEditorProps
>(function PersonaLocalesEditor(
  {
    locales,
    activeLocale,
    onActiveLocaleChange,
    sourceLocale,
    onSourceLocaleChange,
    sourceLocaleOptions,
    availableLocales,
    onAddLocale,
    onRemoveLocale,
    onChange,
    generateAction,
    generatingLocale = null,
    generationErrors,
    generateDisabledReason,
    maxLengths,
    disabled = false,
    readOnly = false,
    labels: labelsProp,
    error = null,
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
  const [pendingLocale, setPendingLocale] = React.useState('')
  const maxName = maxLengths?.name ?? PERSONA_LOCALE_NAME_MAX
  const maxDescription = maxLengths?.description ?? PERSONA_LOCALE_DESCRIPTION_MAX
  const maxNotes = maxLengths?.languageNotes ?? PERSONA_LOCALE_LANGUAGE_NOTES_MAX
  const activeRow =
    locales.find((row) => row.locale === activeLocale) ?? locales[0] ?? null
  const sourceRow = sourceLocale
    ? (locales.find((row) => row.locale === sourceLocale) ?? null)
    : null
  const sourceOptions = React.useMemo(
    () => sourceLocaleOptions ?? localeOptions(),
    [sourceLocaleOptions],
  )
  const addableOptions = React.useMemo(() => {
    if (!availableLocales) return []
    const existing = new Set(locales.map((row) => row.locale))
    return localeOptions(availableLocales.filter((code) => !existing.has(code)))
  }, [availableLocales, locales])
  const fieldsDisabled = disabled || readOnly
  const activeDisplay = activeRow ? localeDisplay(activeRow.locale) : null
  const activeBadge = activeRow
    ? localeBadge(activeRow, sourceLocale, labels)
    : null
  const activeOptionLabel = activeDisplay
    ? labels.localeOptionLabel(
        activeDisplay.endonym,
        activeDisplay.code,
        activeBadge?.label,
      )
    : labels.localeSwitcherLabel
  const generatingActive = generatingLocale === activeRow?.locale
  const generatingAny = Boolean(generatingLocale)
  const generateBlocked = Boolean(generateDisabledReason)

  return (
    <section
      ref={ref}
      data-as="persona-locales-editor"
      aria-labelledby={titleId}
      className={cn('flex min-w-0 flex-col gap-4', className)}
      {...props}
    >
      <div className="flex flex-col gap-2">
        <h3 id={titleId} className="text-sm font-semibold text-[var(--as-fg)]">
          {labels.title}
        </h3>
        {locales.length === 0 ? (
          <p className="text-sm text-[var(--as-muted-fg)]">{labels.empty}</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Menu>
              <MenuTrigger asChild>
                <button
                  type="button"
                  data-as="persona-locales-trigger"
                  aria-label={`${labels.localeSwitcherLabel}: ${activeOptionLabel}`}
                  disabled={fieldsDisabled}
                  className="inline-flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] px-3 py-2 text-sm text-[var(--as-fg)] transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-50 max-sm:min-h-11 motion-reduce:transition-none"
                >
                  {activeDisplay ? (
                    <>
                      <bdi className="min-w-0 truncate font-medium">
                        {activeDisplay.endonym}
                      </bdi>
                      <span
                        dir="ltr"
                        className="shrink-0 text-xs text-[var(--as-muted-fg)]"
                      >
                        {activeDisplay.code}
                      </span>
                    </>
                  ) : null}
                  {activeBadge ? (
                    <Badge variant={activeBadge.variant}>{activeBadge.label}</Badge>
                  ) : null}
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
                </button>
              </MenuTrigger>
              <MenuContent align="start" className="min-w-64 max-w-[min(24rem,90vw)]">
                <MenuRadioGroup
                  value={activeRow?.locale ?? ''}
                  onValueChange={onActiveLocaleChange}
                >
                  {locales.map((row) => {
                    const display = localeDisplay(row.locale)
                    const badge = localeBadge(row, sourceLocale, labels)
                    return (
                      <MenuRadioItem
                        key={row.locale}
                        value={row.locale}
                        data-locale={row.locale}
                        aria-label={labels.localeOptionLabel(
                          display.endonym,
                          display.code,
                          badge?.label,
                        )}
                        className="min-w-0"
                      >
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <bdi className="min-w-0 truncate">{display.endonym}</bdi>
                          <span
                            dir="ltr"
                            className="text-xs text-[var(--as-muted-fg)]"
                          >
                            {display.code}
                          </span>
                        </span>
                        {badge ? (
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        ) : null}
                      </MenuRadioItem>
                    )
                  })}
                </MenuRadioGroup>
              </MenuContent>
            </Menu>
            {onRemoveLocale && activeRow && activeRow.removable !== false ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="max-sm:min-h-11"
                aria-label={labels.removeNamed(activeDisplay?.endonym ?? activeRow.locale)}
                disabled={fieldsDisabled}
                onClick={() => onRemoveLocale(activeRow.locale)}
              >
                <Trash2 aria-hidden="true" />
                {labels.removeLocale}
              </Button>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <Combobox
          options={sourceOptions}
          value={sourceLocale ?? ''}
          onChange={(next) => onSourceLocaleChange?.(next)}
          label={labels.sourceLanguageLabel}
          placeholder={labels.sourceLanguagePlaceholder}
          searchLabel={labels.sourceLanguageLabel}
          searchPlaceholder={labels.sourceLanguageLabel}
          disabled={fieldsDisabled || !onSourceLocaleChange}
        />
        {!onSourceLocaleChange ? (
          <p className="text-xs text-[var(--as-muted-fg)]">
            {labels.sourceLanguageDisabledHint}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
          {error}
        </p>
      ) : null}

      {activeRow && activeDisplay ? (
        <div
          data-as="persona-locales-fields"
          data-locale={activeRow.locale}
          className="flex min-w-0 flex-col gap-3"
        >
          <Input
            label={labels.nameLabel}
            value={activeRow.name ?? ''}
            maxLength={maxName}
            disabled={fieldsDisabled}
            placeholder={
              sourceRow?.name && sourceRow.locale !== activeRow.locale
                ? labels.sourceFallback(sourceRow.name)
                : undefined
            }
            error={
              (activeRow.name ?? '').length > maxName
                ? labels.nameTooLong(maxName)
                : undefined
            }
            onChange={(event) =>
              onChange(activeRow.locale, { name: event.target.value })
            }
          />
          <Input
            label={labels.descriptionLabel}
            value={activeRow.description ?? ''}
            maxLength={maxDescription}
            disabled={fieldsDisabled}
            placeholder={
              sourceRow?.description && sourceRow.locale !== activeRow.locale
                ? labels.sourceFallback(sourceRow.description)
                : undefined
            }
            error={
              (activeRow.description ?? '').length > maxDescription
                ? labels.descriptionTooLong(maxDescription)
                : undefined
            }
            onChange={(event) =>
              onChange(activeRow.locale, { description: event.target.value })
            }
          />
          <Textarea
            label={labels.languageNotesLabel}
            value={activeRow.languageNotes ?? ''}
            maxLength={maxNotes}
            disabled={fieldsDisabled}
            placeholder={
              sourceRow?.languageNotes && sourceRow.locale !== activeRow.locale
                ? labels.sourceFallback(sourceRow.languageNotes)
                : undefined
            }
            error={
              (activeRow.languageNotes ?? '').length > maxNotes
                ? labels.languageNotesTooLong(maxNotes)
                : undefined
            }
            onChange={(event) =>
              onChange(activeRow.locale, { languageNotes: event.target.value })
            }
          />
          {generationErrors?.[activeRow.locale] ? (
            <p
              role="alert"
              data-as="persona-locales-generation-error"
              className="text-xs font-medium text-[var(--as-danger)]"
            >
              {generationErrors[activeRow.locale]}
            </p>
          ) : null}
          {generateAction ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="max-sm:min-h-11"
                aria-label={labels.generateNamed(activeDisplay.endonym)}
                loading={generatingActive}
                disabled={
                  fieldsDisabled || generatingAny || generateBlocked
                }
                onClick={() => generateAction(activeRow.locale)}
              >
                {generatingActive ? null : <Sparkles aria-hidden="true" />}
                {generatingActive ? labels.generating : labels.generate}
              </Button>
              {generateDisabledReason ? (
                <span className="text-xs text-[var(--as-muted-fg)]">
                  {generateDisabledReason}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {onAddLocale && availableLocales ? (
        <div
          data-as="persona-locales-add"
          className="flex max-w-lg flex-wrap items-end gap-2"
        >
          {addableOptions.length > 0 ? (
            <>
              <div className="min-w-48 flex-1">
                <Combobox
                  options={addableOptions}
                  value={pendingLocale}
                  onChange={setPendingLocale}
                  label={labels.addLocaleLabel}
                  placeholder={labels.addLocalePlaceholder}
                  searchLabel={labels.addLocaleLabel}
                  searchPlaceholder={labels.addLocalePlaceholder}
                  clearable
                  disabled={fieldsDisabled}
                />
              </div>
              <Button
                type="button"
                size="sm"
                className="max-sm:min-h-11"
                disabled={fieldsDisabled || !pendingLocale}
                onClick={() => {
                  if (!pendingLocale) return
                  onAddLocale(pendingLocale)
                  setPendingLocale('')
                }}
              >
                {labels.addLocale}
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  )
})
