import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { Select } from '../src/components/select'

describe('Select', () => {
  it('associates label, hint and error and keeps native select semantics', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(
      <Select label="Role" hint="Pick one" defaultValue="user">
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', { name: 'Role' })
    expect(select).toBeInTheDocument()
    await user.selectOptions(select, 'admin')
    expect(select).toHaveValue('admin')
    rerender(
      <Select label="Role" error="Required">
        <option value="user">User</option>
      </Select>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })
})
