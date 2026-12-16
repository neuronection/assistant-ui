import * as React from 'react'
import { cn } from '../../lib/utils'
import { type LogoProps } from './Logo'

// Approved brand-kit vector (desktop-assistant/web/favicon.svg).
const Art = () => (
  <>
    <path fill="#29497c" d="M3 5H29L31 9V28Q31 31 28 31H11Q8 31 8 28V18H3Q1 18 1 16Z" />
    <path fill="#507fbe" d="M3 4Q3 1 6 1H26Q29 1 29 4V24Q29 27 26 27H13Q10 27 10 24V15H5Q3 15 3 13Z" />
    <rect x="3.5" y="2.5" width="25" height="11" rx="3" fill="#162745" stroke="#90d5fe" />
    <g fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path stroke="#78ead8" d="M7 6L9 8L7 10" />
    <path stroke="#ffbf9d" d="M12 7V9M15 5V11M18 6V10" />
    <path stroke="#cef5ef" strokeWidth="1.5" d="M21 8h.1M23.5 8h.1M26 8h.1" />
    <path stroke="#eef8ff" strokeWidth="1.9" d="M23 18V21H16M18.5 18.5L16 21L18.5 23.5" />
    </g>
  </>
)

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
      viewBox="0 0 32 32"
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
      <Art />
    </svg>
  )
})
