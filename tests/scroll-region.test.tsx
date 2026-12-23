import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { ScrollRegion } from '../src/components/scroll-region'

describe('ScrollRegion', () => {
  it('is a focusable named region', async () => {
    const { container } = render(
      <ScrollRegion label="Patient list" maxHeight={120}>
        <div>content</div>
      </ScrollRegion>,
    )
    const region = screen.getByRole('region', { name: 'Patient list' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveStyle({ maxHeight: '120px' })
    expect(await axe(container)).toHaveNoViolations()
  })
})
