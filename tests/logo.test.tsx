import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { CareerMark } from '../src/components/logo/CareerMark'
import { DesktopMark } from '../src/components/logo/DesktopMark'
import { HealthMark } from '../src/components/logo/HealthMark'
import { StudyMark } from '../src/components/logo/StudyMark'
import { NeuronectionMark } from '../src/components/logo/NeuronectionMark'
import { NeuronectionWordmark } from '../src/components/logo/NeuronectionWordmark'

const marks = [
  ['career', CareerMark, '3 3 122 122'],
  ['desktop', DesktopMark, '0 0 32 32'],
  ['health', HealthMark, '0 0 32 32'],
  ['study', StudyMark, '0 0 128 128'],
  ['neuronection', NeuronectionMark, '0 0 217 200'],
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

  it.each(productMarks)('%s mark uses one approved artwork across themes', (logo, Mark) => {
    const light = render(<Mark theme="light" />).container.querySelector('svg') as SVGSVGElement
    const dark = render(<Mark theme="dark" />).container.querySelector('svg') as SVGSVGElement
    expect(light).toHaveAttribute('data-as-theme', 'light')
    expect(dark).toHaveAttribute('data-as-theme', 'dark')
    const normalize = (svg: SVGSVGElement) =>
      svg.innerHTML
        .replace(/id="[^"]*"/g, 'id=""')
        .replace(/url\(#[^)]*\)/g, 'url(#)')
    expect(normalize(light)).toBe(normalize(dark))
  })

  it('renders the approved brand-kit artwork for each product mark', () => {
    const career = render(<CareerMark />).container
    expect(career.querySelectorAll('path')).toHaveLength(9)
    expect(career.querySelector('path[fill="#ffebbf"]')).not.toBeNull()
    expect(career.querySelector('path[fill="#23a88e"]')).not.toBeNull()

    const study = render(<StudyMark />).container
    expect(study.querySelector('rect[fill="#375978"]')).not.toBeNull()
    expect(study.querySelector('rect[fill="#62d6e5"]')).not.toBeNull()
    expect(study.querySelector('path[fill="#afc9d9"]')).not.toBeNull()
    expect(study.querySelector('g[transform="translate(93.9042 34.52) scale(.0678)"]')).not.toBeNull()

    const health = render(<HealthMark />).container
    expect(health.querySelector('rect[fill="#3a7cd7"]')).not.toBeNull()
    expect(health.querySelector('rect[fill="#142e50"]')).not.toBeNull()
    expect(health.querySelector('stop[stop-color="#34d399"]')).not.toBeNull()
    expect(health.querySelector('stop[stop-color="#a37aff"]')).not.toBeNull()

    const desktop = render(<DesktopMark />).container
    expect(desktop.querySelector('path[fill="#29497c"]')).not.toBeNull()
    expect(desktop.querySelector('path[fill="#507fbe"]')).not.toBeNull()
    expect(desktop.querySelector('rect[stroke="#90d5fe"]')).not.toBeNull()
  })

  it('renders the approved Neuronection light and dark artwork variants', () => {
    const light = render(<NeuronectionMark theme="light" />).container
    expect(light.querySelectorAll('path')).toHaveLength(24)
    expect(light.querySelector('path')).toHaveAttribute('fill', '#055F9C')

    const dark = render(<NeuronectionMark theme="dark" />).container
    expect(dark.querySelectorAll('path')).toHaveLength(24)
    expect(dark.querySelector('path')).toHaveAttribute('fill', '#85c6f1')
  })

  it('namespaces the HealthMark gradient id per instance', () => {
    const { container } = render(
      <>
        <HealthMark />
        <HealthMark />
      </>,
    )
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(ids.length)
    const strokes = [...container.querySelectorAll('path')]
      .map((path) => path.getAttribute('stroke'))
      .filter((stroke): stroke is string => Boolean(stroke))
    expect(strokes).toHaveLength(2)
    for (const stroke of strokes) {
      expect(ids).toContain(stroke.slice('url(#'.length, -1))
    }
  })

  it('renders self-contained SVGs with no scripts or remote references', () => {
    const { container } = render(
      <>
        <NeuronectionMark />
        <CareerMark />
        <StudyMark />
        <HealthMark />
        <DesktopMark />
        <NeuronectionWordmark />
      </>,
    )
    const svgs = [...container.querySelectorAll('svg')]
    expect(svgs).toHaveLength(6)
    for (const svg of svgs) {
      expect(svg.querySelector('script')).toBeNull()
      expect(svg.querySelector('image')).toBeNull()
      expect(svg.querySelector('foreignObject')).toBeNull()
      expect(svg.querySelector('[href]')).toBeNull()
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
    expect(svg).toHaveAttribute('viewBox', '14 -142.8 1231.2 145.6')
    expect(svg).toHaveAttribute('height', '20')
    expect(Number(svg.getAttribute('width'))).toBeGreaterThan(20)
  })

  it('uses brand ink per theme and currentColor when mono', () => {
    const { container } = render(<NeuronectionWordmark />)
    expect(container.querySelector('path')).toHaveAttribute('fill', '#055F9C')
    const dark = render(<NeuronectionWordmark theme="dark" />)
    expect(dark.container.querySelector('path')).toHaveAttribute('fill', '#2BA0EE')
    const mono = render(<NeuronectionWordmark mono />)
    expect(mono.container.querySelector('path')).toHaveAttribute('fill', 'currentColor')
  })
})
