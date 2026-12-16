import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { CareerMark } from '../src/components/logo/CareerMark'
import { DesktopMark } from '../src/components/logo/DesktopMark'
import { HealthMark } from '../src/components/logo/HealthMark'
import { StudyMark } from '../src/components/logo/StudyMark'
import { NeuronectionMark } from '../src/components/logo/NeuronectionMark'
import { NeuronectionWordmark } from '../src/components/logo/NeuronectionWordmark'
import {
  NEURONECTION_MARK_DARK_PNG,
  NEURONECTION_MARK_LIGHT_PNG,
  NEURONECTION_WORDMARK_DARK_PNG,
  NEURONECTION_WORDMARK_LIGHT_PNG,
} from '../src/components/logo/artwork'

const PNG_DATA_URI = /^data:image\/png;base64,iVBOR/

const marks = [
  ['career', CareerMark, '0 0 128 128', 128, 128],
  ['desktop', DesktopMark, '0 0 128 128', 128, 128],
  ['health', HealthMark, '0 0 128 128', 128, 128],
  ['study', StudyMark, '0 0 128 128', 128, 128],
  ['neuronection', NeuronectionMark, '0 0 128 118', 128, 118],
] as const

const productMarks = [
  ['career', CareerMark],
  ['desktop', DesktopMark],
  ['health', HealthMark],
  ['study', StudyMark],
] as const

describe('logo marks', () => {
  it.each(marks)('renders %s mark with data hooks', (logo, Mark) => {
    const { container } = render(<Mark />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('data-as', 'logo')
    expect(svg).toHaveAttribute('data-as-logo', logo)
    expect(svg).toHaveAttribute('data-as-theme', 'light')
  })

  it.each(marks)('%s mark is decorative and not focusable', (logo, Mark) => {
    const { container } = render(<Mark />)
    const svg = container.querySelector('svg') as SVGSVGElement
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
  })

  it.each(marks)('%s mark exposes an accessible name via title', (logo, Mark) => {
    render(<Mark title={`${logo} assistant`} />)
    expect(screen.getByRole('img', { name: `${logo} assistant` })).toBeInTheDocument()
  })

  it.each(marks)('%s mark applies size', (logo, Mark) => {
    const { container } = render(<Mark size={48} />)
    const svg = container.querySelector('svg') as SVGSVGElement
    expect(svg).toHaveAttribute('width', '48')
    expect(svg).toHaveAttribute('height', '48')
  })

  it.each(marks)('%s mark keeps the approved viewBox', (logo, Mark, viewBox) => {
    const { container } = render(<Mark />)
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', viewBox)
  })

  it.each(marks)(
    '%s mark embeds an approved PNG render with no vector artwork',
    (logo, Mark, viewBox, imageWidth, imageHeight) => {
      const { container } = render(<Mark />)
      const svg = container.querySelector('svg') as SVGSVGElement
      expect(svg).toHaveAttribute('viewBox', viewBox)
      expect(svg.querySelectorAll('path')).toHaveLength(0)
      expect(svg.querySelector('[d]')).toBeNull()
      expect(svg.querySelector('[fill]')).toBeNull()
      expect(svg.querySelector('[stroke]')).toBeNull()
      expect(svg.querySelector('defs')).toBeNull()
      expect(svg.querySelector('linearGradient')).toBeNull()
      expect(svg.querySelector('radialGradient')).toBeNull()
      expect(svg.querySelectorAll('[id]')).toHaveLength(0)
      const image = svg.querySelector('image') as SVGImageElement
      expect(image).not.toBeNull()
      expect(image.getAttribute('href')).toMatch(PNG_DATA_URI)
      expect(image).toHaveAttribute('width', String(imageWidth))
      expect(image).toHaveAttribute('height', String(imageHeight))
    },
  )

  it.each(productMarks)('%s mark uses one approved artwork across themes', (logo, Mark) => {
    const light = render(<Mark theme="light" />).container.querySelector('svg') as SVGSVGElement
    const dark = render(<Mark theme="dark" />).container.querySelector('svg') as SVGSVGElement
    expect(light).toHaveAttribute('data-as-theme', 'light')
    expect(dark).toHaveAttribute('data-as-theme', 'dark')
    const lightHref = light.querySelector('image')?.getAttribute('href')
    const darkHref = dark.querySelector('image')?.getAttribute('href')
    expect(lightHref).toMatch(PNG_DATA_URI)
    expect(darkHref).toBe(lightHref)
  })

  it('renders the approved Neuronection light and dark PNG variants', () => {
    const light = render(<NeuronectionMark theme="light" />).container.querySelector('svg') as SVGSVGElement
    const dark = render(<NeuronectionMark theme="dark" />).container.querySelector('svg') as SVGSVGElement
    expect(light).toHaveAttribute('data-as-theme', 'light')
    expect(dark).toHaveAttribute('data-as-theme', 'dark')
    expect(light.querySelector('image')).toHaveAttribute('href', NEURONECTION_MARK_LIGHT_PNG)
    expect(dark.querySelector('image')).toHaveAttribute('href', NEURONECTION_MARK_DARK_PNG)
    expect(light.querySelector('image')?.getAttribute('href')).not.toBe(
      dark.querySelector('image')?.getAttribute('href'),
    )
  })

  it('renders gradient-free HealthMark instances without shared ids', () => {
    const { container } = render(
      <>
        <HealthMark />
        <HealthMark />
      </>,
    )
    const svgs = [...container.querySelectorAll('svg')]
    expect(svgs).toHaveLength(2)
    expect(container.querySelectorAll('[id]')).toHaveLength(0)
    expect(container.querySelector('defs')).toBeNull()
    expect(container.querySelector('linearGradient')).toBeNull()
    expect(container.querySelectorAll('path')).toHaveLength(0)
    for (const svg of svgs) {
      expect(svg.querySelector('image')?.getAttribute('href')).toMatch(PNG_DATA_URI)
    }
  })

  it.each(marks)('%s mark forwards its ref and passes width/height/className through', (logo, Mark) => {
    const ref = createRef<SVGSVGElement>()
    const { container } = render(
      <Mark ref={ref} width={44} height={36} className="extra" />,
    )
    const svg = container.querySelector('svg') as SVGSVGElement
    expect(ref.current).toBe(svg)
    expect(svg).toHaveAttribute('width', '44')
    expect(svg).toHaveAttribute('height', '36')
    expect(svg).toHaveClass('block', 'shrink-0', 'extra')
  })

  it('renders self-contained SVGs with embedded PNGs and no remote references', () => {
    const { container } = render(
      <>
        <NeuronectionMark />
        <CareerMark />
        <StudyMark />
        <HealthMark />
        <DesktopMark />
        <NeuronectionWordmark />
        <NeuronectionWordmark mono />
      </>,
    )
    const svgs = [...container.querySelectorAll('svg')]
    expect(svgs).toHaveLength(7)
    for (const svg of svgs) {
      expect(svg.querySelector('script')).toBeNull()
      expect(svg.querySelector('foreignObject')).toBeNull()
      expect(svg.querySelectorAll('path')).toHaveLength(0)
      expect(svg.querySelector('image')).not.toBeNull()
      const hrefs = [...svg.querySelectorAll('[href]')].map((el) => el.getAttribute('href') ?? '')
      expect(hrefs.length).toBeGreaterThan(0)
      for (const href of hrefs) {
        expect(href).toMatch(PNG_DATA_URI)
      }
      expect(svg.outerHTML).not.toMatch(/https?:\/\//)
      expect(svg.outerHTML).not.toMatch(/javascript:/i)
    }
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <NeuronectionMark />
        <CareerMark />
        <StudyMark />
        <HealthMark />
        <DesktopMark />
        <NeuronectionWordmark />
        <NeuronectionWordmark mono />
      </>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('NeuronectionWordmark', () => {
  it('renders with data hooks and aspect-aware size', () => {
    const { container } = render(<NeuronectionWordmark size={20} />)
    const svg = container.querySelector('svg') as SVGSVGElement
    expect(svg).toHaveAttribute('data-as-logo', 'neuronection-wordmark')
    expect(svg).toHaveAttribute('viewBox', '0 0 616 73')
    expect(svg).toHaveAttribute('height', '20')
    expect(Number(svg.getAttribute('width'))).toBeCloseTo(20 * (616 / 73))
  })

  it('is decorative by default and exposes an accessible name via title', () => {
    const hidden = render(<NeuronectionWordmark />).container.querySelector('svg') as SVGSVGElement
    expect(hidden).toHaveAttribute('aria-hidden', 'true')
    expect(hidden).toHaveAttribute('focusable', 'false')
    render(<NeuronectionWordmark title="Neuronection" />)
    expect(screen.getByRole('img', { name: 'Neuronection' })).toBeInTheDocument()
  })

  it('uses approved PNG artwork per theme and currentColor when mono', () => {
    const light = render(<NeuronectionWordmark />).container.querySelector('svg') as SVGSVGElement
    expect(light.querySelector('image')).toHaveAttribute('href', NEURONECTION_WORDMARK_LIGHT_PNG)
    expect(light.querySelector('path')).toBeNull()
    expect(light.querySelector('defs')).toBeNull()
    expect(light.querySelector('rect')).toBeNull()
    const dark = render(<NeuronectionWordmark theme="dark" />).container.querySelector('svg') as SVGSVGElement
    expect(dark.querySelector('image')).toHaveAttribute('href', NEURONECTION_WORDMARK_DARK_PNG)
    const mono = render(<NeuronectionWordmark mono />).container.querySelector('svg') as SVGSVGElement
    expect(mono.querySelector('path')).toBeNull()
    expect(mono.querySelector('rect')).toHaveAttribute('fill', 'currentColor')
    expect(mono.querySelector('mask')).toHaveAttribute('mask-type', 'alpha')
    expect(mono.querySelector('mask image')).toHaveAttribute('href', NEURONECTION_WORDMARK_LIGHT_PNG)
  })

  it('namespaces the mono alpha-mask id per instance', () => {
    const { container } = render(
      <>
        <NeuronectionWordmark mono />
        <NeuronectionWordmark mono />
      </>,
    )
    const masks = [...container.querySelectorAll('mask')]
    expect(masks).toHaveLength(2)
    const ids = masks.map((mask) => mask.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => id.length > 0 && !id.includes(':'))).toBe(true)
    const rects = [...container.querySelectorAll('rect')]
    expect(rects).toHaveLength(2)
    for (const [index, rect] of rects.entries()) {
      expect(rect).toHaveAttribute('fill', 'currentColor')
      expect(rect).toHaveAttribute('mask', `url(#${ids[index]})`)
    }
    expect(container.querySelectorAll('path')).toHaveLength(0)
  })

  it('forwards its ref and passes width/height/className through', () => {
    const ref = createRef<SVGSVGElement>()
    const { container } = render(
      <NeuronectionWordmark ref={ref} width={220} height={26} className="extra" />,
    )
    const svg = container.querySelector('svg') as SVGSVGElement
    expect(ref.current).toBe(svg)
    expect(svg).toHaveAttribute('width', '220')
    expect(svg).toHaveAttribute('height', '26')
    expect(svg).toHaveClass('block', 'shrink-0', 'extra')
  })
})
