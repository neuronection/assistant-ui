import * as React from 'react'
import { cn } from '../../lib/utils'

export interface ScrollRegionProps extends React.ComponentProps<'div'> {
  /** Accessible name for the focusable scrollable region. */
  label: string
  /** Optional max height (number → px, string passes through). */
  maxHeight?: number | string
  /** Hide the visual scrollbar while keeping wheel/keyboard scroll. */
  hideScrollbar?: boolean
}

/**
 * Focusable, named scroll container. Keyboard users can tab into an
 * overflowing region and scroll it with arrows/PageUp/PageDown; the region
 * role + aria-label give screen readers an addressable landmark.
 */
export const ScrollRegion = React.forwardRef<HTMLDivElement, ScrollRegionProps>(
  function ScrollRegion(
    { label, maxHeight, hideScrollbar = false, className, style, children, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role="region"
        tabIndex={0}
        aria-label={label}
        data-as="scroll-region"
        style={{
          ...style,
          maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
        }}
        className={cn(
          'relative overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]',
          hideScrollbar && '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    )
  },
)
