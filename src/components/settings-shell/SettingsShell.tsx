import * as React from 'react'
import { ArrowLeft, type LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface SettingsNavItem {
  id: string
  label: string
  description?: string
  icon?: LucideIcon
  /** Optional trailing node (status dot, count, badge) at the row edge. */
  trailing?: React.ReactNode
  /** Visual group label rendered before the first item carrying it
   * (SidebarNav's `section` idiom). Hidden in the narrow chip-row mode;
   * apps keep nav items in contiguous section runs. */
  section?: string
}

export interface SettingsShellBack {
  label: string
  onBack: () => void
  icon?: LucideIcon
}

export interface SettingsShellProps {
  nav: SettingsNavItem[]
  active: string
  onNavigate: (id: string) => void
  header?: { icon?: LucideIcon; title: string }
  back?: SettingsShellBack
  children: React.ReactNode
  className?: string
  navClassName?: string
  /** Accessible name of the settings navigation (app-localized). */
  navAriaLabel?: string
  /** Test hook: data-testid for the `<nav>` element. */
  navTestId?: string
}

/**
 * Two-pane settings shell whose responsive columns key off the shell's OWN
 * width (container query) instead of the viewport: beside a docked side
 * panel the page column can be narrow on a wide screen, so viewport media
 * queries laid a 4-column grid into ~350px and truncated the rail. Below
 * 48rem of shell width the rail collapses to a wrapping chip row; at or
 * above it, the classic 1+3 rail grid renders. Layout lives in component
 * CSS ([data-as] hooks in tokens.css) because apps load their compiled
 * utilities after this stylesheet — any property the CSS mode rules own
 * must not also appear as a utility class on the same element.
 */
export const SettingsShell = React.forwardRef<HTMLDivElement, SettingsShellProps>(
  function SettingsShell(
    {
      nav,
      active,
      onNavigate,
      header,
      back,
      children,
      className,
      navClassName,
      navAriaLabel = 'Settings sections',
      navTestId,
    },
    ref,
  ) {
    const HeaderIcon = header?.icon
    const BackIcon = back?.icon ?? ArrowLeft
    return (
      <div
        ref={ref}
        data-as="settings-shell"
        className={className}
      >
        <div data-as="settings-shell-body">
          <nav
            data-as="settings-shell-nav"
            aria-label={navAriaLabel}
            data-testid={navTestId}
          >
            <div
              data-as="settings-shell-navbox"
              className={cn('lg:sticky lg:top-24', navClassName)}
            >
              {back ? (
                <button
                  type="button"
                  data-as="settings-shell-back"
                  onClick={back.onBack}
                  className="mb-2 inline-flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--as-radius)] px-3 py-2 text-start text-sm font-medium text-[var(--as-fg)] transition-colors hover:bg-[var(--as-secondary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)] max-sm:min-h-11 motion-reduce:transition-none"
                >
                  <BackIcon
                    data-as="settings-shell-backicon"
                    className="size-4 shrink-0"
                    aria-hidden
                  />
                  <span className="min-w-0 truncate">{back.label}</span>
                </button>
              ) : null}
              {header ? (
                <div data-as="settings-shell-navheader">
                  {HeaderIcon ? (
                    <HeaderIcon
                      className="size-5 shrink-0 text-[var(--as-primary)]"
                      aria-hidden
                    />
                  ) : null}
                  <span className="truncate text-sm font-bold text-[var(--as-fg)]">
                    {header.title}
                  </span>
                </div>
              ) : null}
              {nav.map(({ id, label, description, icon: Icon, trailing, section }, index) => {
                const isActive = id === active
                const sectionLabel =
                  section !== undefined &&
                  nav.findIndex((item) => item.section === section) === index
                    ? section
                    : null
                return (
                  <React.Fragment key={id}>
                    {sectionLabel ? (
                      <div data-as="settings-shell-navsection" role="presentation">
                        {sectionLabel}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      data-as="settings-shell-navitem"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => onNavigate(id)}
                      className={cn(
                        'cursor-pointer px-3 py-2.5 text-start text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--as-focus-ring)]',
                        isActive
                          ? 'bg-[color-mix(in_srgb,var(--as-primary)_12%,transparent)] font-bold text-[var(--as-primary)]'
                          : 'font-medium text-[var(--as-fg)] hover:bg-[var(--as-muted)]',
                      )}
                    >
                      {Icon ? (
                        <Icon
                          data-as="settings-shell-navicon"
                          className="size-4 shrink-0"
                          aria-hidden
                        />
                      ) : null}
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate">{label}</span>
                        {description ? (
                          <span
                            data-as="settings-shell-navdesc"
                            className="text-[11px] font-normal text-[var(--as-muted-fg)]"
                          >
                            {description}
                          </span>
                        ) : null}
                      </span>
                      {trailing ? (
                        <span data-as="settings-shell-navtrailing" className="flex items-center self-center">
                          {trailing}
                        </span>
                      ) : null}
                    </button>
                  </React.Fragment>
                )
              })}
            </div>
          </nav>
          <div data-as="settings-shell-content">{children}</div>
        </div>
      </div>
    )
  },
)
