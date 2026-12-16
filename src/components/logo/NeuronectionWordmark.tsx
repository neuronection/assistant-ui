import * as React from 'react'
import { cn } from '../../lib/utils'
import {
  NEURONECTION_WORDMARK_DARK_PNG,
  NEURONECTION_WORDMARK_LIGHT_PNG,
} from './artwork'
import { useLogoId, type LogoProps } from './Logo'

export interface NeuronectionWordmarkProps extends LogoProps {
  mono?: boolean
}

// Approved brand-kit matte PNGs (neuronection/logos/neuronection-wordmark.png
// and neuronection-wordmark-dark.png, 616×73).
const WIDTH = 616
const HEIGHT = 73
const RATIO = WIDTH / HEIGHT
const ALPHA_MASK_PROPS: React.SVGProps<SVGMaskElement> & { 'mask-type': 'alpha' } = {
  'mask-type': 'alpha',
}

export const NeuronectionWordmark = React.forwardRef<SVGSVGElement, NeuronectionWordmarkProps>(function NeuronectionWordmark(
  { size = 20, mono = false, theme = 'light', title, className, width, height, ...props },
  ref,
) {
  const maskId = useLogoId()
  const h = height ?? size
  const w = width ?? (typeof h === 'number' ? h : parseFloat(String(h)) || 20) * RATIO
  const src = theme === 'dark' ? NEURONECTION_WORDMARK_DARK_PNG : NEURONECTION_WORDMARK_LIGHT_PNG
  return (
    <svg
      ref={ref}
      data-as="logo"
      data-as-logo="neuronection-wordmark"
      data-as-theme={theme}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={w}
      height={h}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={cn('block shrink-0', className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {mono ? (
        <>
          <defs>
            <mask
              id={maskId}
              {...ALPHA_MASK_PROPS}
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={WIDTH}
              height={HEIGHT}
            >
              <image
                href={NEURONECTION_WORDMARK_LIGHT_PNG}
                x={0}
                y={0}
                width={WIDTH}
                height={HEIGHT}
              />
            </mask>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="currentColor" mask={`url(#${maskId})`} />
        </>
      ) : (
        <image href={src} x={0} y={0} width={WIDTH} height={HEIGHT} />
      )}
    </svg>
  )
})
