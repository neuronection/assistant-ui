import * as React from 'react'
import { cn } from '../../lib/utils'
import { useLogoId, type LogoProps } from './Logo'

// Approved brand-kit vector (health-assistant/web/favicon.svg).
const Art = ({ uid }: { uid: string }) => (
  <>
    <rect x="3" y="4" width="26" height="19" rx="4" fill="#3a7cd7" />
    <rect x="18" y="2" width="10" height="9" rx="2" fill="#3a7cd7" />
    <rect x="5" y="5.5" width="22" height="10" rx="1.25" fill="#fff1d2" />
    <rect x="2" y="7" width="28" height="22" rx="5" fill="#142e50" />
    <defs>
    <linearGradient id={`${uid}-spectrum`}>
    <stop offset="0.0" stopColor="#34d399" />
    <stop offset="0.3333333333333333" stopColor="#4fc6ff" />
    <stop offset="0.6666666666666666" stopColor="#608bff" />
    <stop offset="1.0" stopColor="#a37aff" />
    </linearGradient>
    </defs>
    <path fill="none" stroke={`url(#${uid}-spectrum)`} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" d="M5 20.083H11L12.5 21.927L15 10.25L17 25L18.6 20.083H20L22.5 17.01L25 20.083H27" />
  </>
)

export const HealthMark = React.forwardRef<SVGSVGElement, LogoProps>(function HealthMark(
  { size = 32, theme = 'light', title, className, width, height, ...props },
  ref,
) {
  const uid = useLogoId()
  return (
    <svg
      ref={ref}
      data-as="logo"
      data-as-logo="health"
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
      <Art uid={uid} />
    </svg>
  )
})
