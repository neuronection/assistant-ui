import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { RadioGroup } from '../src/components/radio-group'

describe('RadioGroup', () => {
  it('renders a labelled group with native keyboard radio selection', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { container } = render(
      <RadioGroup
        name="scope"
        label="Scope"
        options={[
          { value: 'tenant', label: 'Tenant' },
          { value: 'user', label: 'Personal' },
        ]}
        onValueChange={onValueChange}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Scope' })).toBeInTheDocument()
    const tenant = screen.getByRole('radio', { name: 'Tenant' })
    tenant.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Personal' })).toBeChecked()
    expect(onValueChange).toHaveBeenCalledWith('user')
    expect(await axe(container)).toHaveNoViolations()
  })
})
