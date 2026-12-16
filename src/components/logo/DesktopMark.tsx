import * as React from 'react'
import { cn } from '../../lib/utils'
import { DESKTOP_MARK_PNG } from './artwork'
import { type LogoProps } from './Logo'

// Approved brand-kit matte PNG (desktop-assistant/logos/square-512.png, 128×128).
export const DesktopMark = React.forwardRef<SVGSVGElement, LogoProps>(function DesktopMark(
  { size = 32, theme = 'light', title, className, width, height, ...props },
  ref,
) {
  return (
    <svg
      ref={ref}
      data-as="logo"
      data-as-logo="desktop"
      data-as-theme={theme}
      viewBox="0 0 128 128"
      width={width ?? size}
      height={height ?? size}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={cn('block shrink-0', className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <image href={DESKTOP_MARK_PNG} x={0} y={0} width={128} height={128} />
    </svg>
  )
})
