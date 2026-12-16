import * as React from 'react'
import { cn } from '../../lib/utils'
import {
  NEURONECTION_MARK_DARK_PNG,
  NEURONECTION_MARK_LIGHT_PNG,
} from './artwork'
import { type LogoProps } from './Logo'

// Approved brand-kit matte PNGs (neuronection/logos/neuronection.png and
// neuronection-dark.png, 128×118).
const WIDTH = 128
const HEIGHT = 118

export const NeuronectionMark = React.forwardRef<SVGSVGElement, LogoProps>(function NeuronectionMark(
  { size = 32, theme = 'light', title, className, width, height, ...props },
  ref,
) {
  const src = theme === 'dark' ? NEURONECTION_MARK_DARK_PNG : NEURONECTION_MARK_LIGHT_PNG
  return (
    <svg
      ref={ref}
      data-as="logo"
      data-as-logo="neuronection"
      data-as-theme={theme}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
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
      <image href={src} x={0} y={0} width={WIDTH} height={HEIGHT} />
    </svg>
  )
})
