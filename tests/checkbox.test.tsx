import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { Checkbox } from '../src/components/checkbox'

describe('Checkbox', () => {
  it('toggles via label/keyboard and announces errors', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(<Checkbox label="Accept terms" />)
    const box = screen.getByRole('checkbox', { name: 'Accept terms' })
    await user.click(box)
    expect(box).toBeChecked()
    box.focus()
    await user.keyboard(' ')
    expect(box).not.toBeChecked()
    rerender(<Checkbox label="Accept terms" error="Must accept" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Must accept')
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })
})
