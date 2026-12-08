import * as React from 'react'
import type { LucideIcon } from 'lucide-react'

import { Combobox, type ComboboxOption } from '../combobox'
import { cn } from '../../lib/utils'

/** One language row in the compact auth header picker. */
export interface AuthShellLanguage {
  id: string
  /** Native name; pass a symbol-free label when using `flag`/`badge`. */
  label: string
  flag?: string
  badge?: string
  description?: string
  ariaLabel?: string
}

export interface AuthShellLink {
  href: string
  label: string
  external?: boolean
  icon?: LucideIcon
}

export interface AuthShellProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  children: React.ReactNode
  /** Brand mark (a library `CareerMark`/`StudyMark`/`HealthMark` or an icon). */
  logo?: React.ReactNode
  appName?: string
  tagline?: string
  /** “Back to the main site” link in the header. */
  homeHref?: string
  homeLabel?: string
  /** Compact language picker; omit the whole control by omitting these. */
  languages?: AuthShellLanguage[]
  language?: string
  onLanguageChange?: (id: string) => void
  languageLabel?: string
  languageSearchLabel?: string
  languageSearchPlaceholder?: string
  languageEmptyLabel?: string
  /** Footer links (Docs, Privacy, GitHub, …). */
  links?: AuthShellLink[]
  version?: string
  footerNote?: React.ReactNode
  copyright?: React.ReactNode
  /** Accessible name of the header navigation group. */
  navigationLabel?: string
  contentClassName?: string
}

function languageOptions(languages: AuthShellLanguage[]): ComboboxOption[] {
  return languages.map((language) => {
    const symbol = language.badge ?? language.flag
    return {
      value: language.id,
      label: symbol ? `${symbol} ${language.label}` : language.label,
      ...(language.description ? { description: language.description } : {}),
      ...(language.ariaLabel ? { ariaLabel: language.ariaLabel } : {}),
    }
  })
}

function linkRel(external: boolean | undefined): string | undefined {
  return external ? 'noreferrer' : undefined
}

/**
 * Presentational chrome for login/register/setup surfaces: compact brand
 * header, interface-language picker, a home link, centered content and a
 * footer with links/version. No full app navigation before authentication.
 */
export const AuthShell = React.forwardRef<HTMLDivElement, AuthShellProps>(
  function AuthShell(
    {
      children,
      logo,
      appName,
      tagline,
      homeHref,
      homeLabel = 'Home',
      languages,
      language,
      onLanguageChange,
      languageLabel = 'Interface language',
      languageSearchLabel,
      languageSearchPlaceholder,
      languageEmptyLabel,
      links,
      version,
      footerNote,
      copyright,
      navigationLabel = 'Account and help',
      className,
      contentClassName,
      ...props
    },
    ref,
  ) {
    const options = languages && languages.length > 0 ? languageOptions(languages) : []
    const showLanguage =
      options.length > 0 && language !== undefined && onLanguageChange !== undefined
    const hasHeaderControls = showLanguage || Boolean(homeHref)
    const hasFooter = Boolean(links?.length || version || footerNote || copyright)

    return (
      <div
        ref={ref}
        data-as="auth-shell"
        className={cn(
          'flex min-h-screen flex-col bg-[var(--as-bg)] text-[var(--as-fg)]',
          className,
        )}
        {...props}
      >
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {logo ? (
              <span aria-hidden className="flex size-10 shrink-0 items-center justify-center">
                {logo}
              </span>
            ) : null}
            {appName || tagline ? (
              <div className="min-w-0">
                {appName ? (
                  <p className="truncate text-sm font-semibold text-[var(--as-fg)]">{appName}</p>
                ) : null}
                {tagline ? (
                  <p className="truncate text-xs text-[var(--as-muted-fg)]">{tagline}</p>
                ) : null}
              </div>
            ) : null}
          </div>

          {hasHeaderControls ? (
            <nav aria-label={navigationLabel} className="flex flex-wrap items-center gap-2">
              {showLanguage ? (
                <div className="w-40 sm:w-48">
                  <Combobox
                    hideLabel
                    label={languageLabel}
                    options={options}
                    value={language}
                    onChange={onLanguageChange}
                    searchLabel={languageSearchLabel ?? languageLabel}
                    searchPlaceholder={languageSearchPlaceholder}
                    emptyLabel={languageEmptyLabel}
                  />
                </div>
              ) : null}
              {homeHref ? (
                <a
                  href={homeHref}
                  rel={linkRel(true)}
                  className="rounded-[var(--as-radius-sm)] px-2 py-1.5 text-sm font-medium text-[var(--as-muted-fg)] underline-offset-4 transition-colors hover:text-[var(--as-fg)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
                >
                  {homeLabel}
                </a>
              ) : null}
            </nav>
          ) : null}
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8">
          <div className={cn('w-full max-w-md', contentClassName)}>{children}</div>
        </main>

        {hasFooter ? (
          <footer className="flex flex-col items-center gap-1 px-4 pb-6 pt-2 text-center sm:px-6">
            {links && links.length > 0 ? (
              <nav
                aria-label={navigationLabel}
                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
              >
                {links.map((link) => {
                  const Icon = link.icon
                  return (
                    <a
                      key={`${link.href}-${link.label}`}
                      href={link.href}
                      rel={linkRel(link.external)}
                      className="inline-flex items-center gap-1 text-xs text-[var(--as-muted-fg)] underline-offset-4 transition-colors hover:text-[var(--as-fg)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
                    >
                      {Icon ? <Icon aria-hidden className="size-3.5" /> : null}
                      {link.label}
                    </a>
                  )
                })}
              </nav>
            ) : null}
            {version || footerNote ? (
              <p className="text-[11px] text-[var(--as-muted-fg)]">
                {version ? `v${version}` : null}
                {version && footerNote ? ' · ' : null}
                {footerNote}
              </p>
            ) : null}
            {copyright ? (
              <p className="text-[11px] text-[var(--as-muted-fg)]">{copyright}</p>
            ) : null}
          </footer>
        ) : null}
      </div>
    )
  },
)
