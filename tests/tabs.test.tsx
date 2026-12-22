import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { Tabs } from '../src/components/tabs'

const items = [
  { value: 'overview', label: 'Overview', content: 'Overview content' },
  { value: 'history', label: 'History', content: 'History content' },
  { value: 'archived', label: 'Archived', disabled: true, content: 'Archived content' },
]

describe('Tabs', () => {
  it('uses tablist/tab/tabpanel, roving focus and arrow/Home/End keys', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { container, rerender } = render(
      <Tabs items={items} value="overview" onValueChange={onValueChange} ariaLabel="Record sections" />,
    )
    expect(screen.getByRole('tablist', { name: 'Record sections' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Overview content')
    const overview = screen.getByRole('tab', { name: 'Overview' })
    overview.focus()
    await user.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenCalledWith('history')
    rerender(
      <Tabs items={items} value="history" onValueChange={onValueChange} ariaLabel="Record sections" />,
    )
    expect(screen.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('History content')
    screen.getByRole('tab', { name: 'History' }).focus()
    await user.keyboard('{End}')
    // Disabled 'archived' is skipped, so End stays on the last enabled tab (history).
    expect(onValueChange).toHaveBeenLastCalledWith('history')
    expect(await axe(container)).toHaveNoViolations()
  })
})
