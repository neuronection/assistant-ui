import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  ToolAccessMatrix,
  type ToolAccessItem,
} from '../src/components/tool-access-matrix'

const items: ToolAccessItem[] = [
  {
    key: 'read_cv',
    label: 'Read your CV',
    description: 'Read the CV attached to this profile.',
    group: 'Read your data',
    risk: 'read',
  },
  {
    key: 'patient_lookup',
    label: 'Patient lookup',
    group: 'Read your data',
    risk: 'phi',
  },
  {
    key: 'not_granted',
    label: 'Calendar',
    group: 'Read your data',
    available: false,
    reason: 'Connect a calendar first.',
  },
  {
    key: 'web_search',
    label: 'Web search',
    description: 'Search the public web.',
    group: 'Search & retrieval',
    risk: 'external',
  },
  {
    key: 'update_application',
    label: 'Update application',
    group: 'Propose changes',
    risk: 'state-changing',
    requiresApproval: true,
  },
  {
    key: 'delete_account',
    label: 'Delete account',
    group: 'Destructive',
    risk: 'destructive',
    requiresApproval: true,
  },
  {
    key: 'ask_user',
    label: 'Ask user',
    description: 'One batched clarification question.',
    group: 'Always available (fixed)',
    alwaysOn: true,
    reason: 'Clarification is always on.',
  },
  {
    key: 'load_skill',
    label: 'Load skill',
    group: 'Always available (fixed)',
    alwaysOn: true,
  },
]

function Harness({
  initial = [],
  onSetGroup,
  ...props
}: Partial<React.ComponentProps<typeof ToolAccessMatrix>> & {
  initial?: string[]
}) {
  const [selected, setSelected] = React.useState(initial)
  return (
    <ToolAccessMatrix
      items={items}
      selected={selected}
      onChange={setSelected}
      onSetGroup={onSetGroup}
      {...props}
    />
  )
}

function group(name: string) {
  return screen.getByRole('group', { name })
}

describe('ToolAccessMatrix', () => {
  it('renders grouped fieldsets, risk badges and row copy', () => {
    render(<ToolAccessMatrix items={items} selected={[]} onChange={vi.fn()} />)
    expect(screen.getByRole('group', { name: 'Read your data' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Search & retrieval' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Propose changes' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Destructive' })).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Always available (fixed)' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Read')).toBeInTheDocument()
    expect(screen.getByText('External')).toBeInTheDocument()
    expect(screen.getByText('Needs approval')).toBeInTheDocument()
    expect(screen.getByText('Always requires approval')).toBeInTheDocument()
    expect(screen.getByText('PHI')).toBeInTheDocument()
    expect(screen.getByText('Read the CV attached to this profile.')).toBeInTheDocument()
  })

  it('toggles a row through the controlled selection', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const toggle = screen.getByRole('switch', { name: 'Web search' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })

  it('reports the full selection from a row toggle', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ToolAccessMatrix items={items} selected={['read_cv']} onChange={onChange} />,
    )
    await user.click(screen.getByRole('switch', { name: 'Web search' }))
    expect(onChange).toHaveBeenCalledWith(['read_cv', 'web_search'])
  })

  it('selects and clears a group with an indeterminate state', async () => {
    const user = userEvent.setup()
    const onSetGroup = vi.fn()
    render(
      <ToolAccessMatrix
        items={items}
        selected={['read_cv']}
        onChange={vi.fn()}
        onSetGroup={onSetGroup}
      />,
    )
    const field = group('Read your data')
    const checkbox = within(field).getByRole('checkbox', {
      name: 'Select all in Read your data',
    }) as HTMLInputElement
    expect(within(field).getByText('1 of 2 selected')).toBeInTheDocument()
    expect(checkbox.indeterminate).toBe(true)
    expect(checkbox.checked).toBe(false)
    await user.click(checkbox)
    expect(onSetGroup).toHaveBeenCalledWith('Read your data', true)
  })

  it('selects only the available rows of a group and clears them together', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onSetGroup = vi.fn()
    const { rerender } = render(
      <ToolAccessMatrix
        items={items}
        selected={[]}
        onChange={onChange}
        onSetGroup={onSetGroup}
      />,
    )
    const checkbox = within(group('Read your data')).getByRole('checkbox', {
      name: 'Select all in Read your data',
    })
    await user.click(checkbox)
    expect(onChange).toHaveBeenLastCalledWith(['read_cv', 'patient_lookup'])
    expect(onSetGroup).toHaveBeenLastCalledWith('Read your data', true)

    rerender(
      <ToolAccessMatrix
        items={items}
        selected={['read_cv', 'patient_lookup']}
        onChange={onChange}
        onSetGroup={onSetGroup}
      />,
    )
    const checked = within(group('Read your data')).getByRole('checkbox', {
      name: 'Select all in Read your data',
    }) as HTMLInputElement
    expect(checked.checked).toBe(true)
    expect(checked.indeterminate).toBe(false)
    await user.click(checked)
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(onSetGroup).toHaveBeenLastCalledWith('Read your data', false)
  })

  it('renders always-on rows fixed without a switch and excludes them from the group count', () => {
    render(<ToolAccessMatrix items={items} selected={[]} onChange={vi.fn()} />)
    expect(screen.queryByRole('switch', { name: 'Ask user' })).not.toBeInTheDocument()
    expect(screen.getByText('Clarification is always on.')).toBeInTheDocument()
    expect(screen.getByText('Required for safe operation.')).toBeInTheDocument()
    const field = group('Always available (fixed)')
    expect(within(field).getByText('0 of 0 selected')).toBeInTheDocument()
    expect(
      within(field).getByRole('checkbox', {
        name: 'Select all in Always available (fixed)',
      }),
    ).toBeDisabled()
  })

  it('disables an unavailable row with a named reason and keeps a stale selection checked', () => {
    const { rerender } = render(
      <ToolAccessMatrix items={items} selected={[]} onChange={vi.fn()} />,
    )
    const toggle = screen.getByRole('switch', { name: 'Calendar' })
    expect(toggle).toBeDisabled()
    expect(screen.getByText('Connect a calendar first.')).toBeInTheDocument()
    expect(toggle.getAttribute('aria-describedby')).toBeTruthy()

    rerender(
      <ToolAccessMatrix items={items} selected={['not_granted']} onChange={vi.fn()} />,
    )
    expect(screen.getByRole('switch', { name: 'Calendar' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('renders selected keys missing from items as an unavailable-remove row', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ToolAccessMatrix
        items={items}
        selected={['read_cv', 'gone']}
        onChange={onChange}
      />,
    )
    const field = screen.getByRole('group', { name: 'Unavailable — remove' })
    expect(within(field).getAllByText('gone').length).toBeGreaterThan(0)
    expect(
      within(field).getByText(
        'This tool is no longer available. Remove it before saving.',
      ),
    ).toBeInTheDocument()
    const toggle = within(field).getByRole('switch', { name: 'gone' })
    expect(toggle).toBeDisabled()
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    const remove = within(field).getByRole('button', { name: 'Remove gone' })
    remove.focus()
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith(['read_cv'])
    onChange.mockClear()
    await user.keyboard(' ')
    expect(onChange).toHaveBeenCalledWith(['read_cv'])
  })

  it('is keyboard operable', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const toggle = screen.getByRole('switch', { name: 'Web search' })
    toggle.focus()
    await user.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    const checkbox = screen.getByRole('checkbox', {
      name: 'Select all in Read your data',
    })
    checkbox.focus()
    await user.keyboard(' ')
    expect(checkbox).toBeChecked()
    checkbox.focus()
    await user.tab()
    expect(screen.getByRole('switch', { name: 'Read your CV' })).toHaveFocus()
  })

  it('merges custom labels', () => {
    render(
      <ToolAccessMatrix
        items={items.map((item) =>
          item.key === 'not_granted' ? { ...item, reason: undefined } : item,
        )}
        selected={[]}
        onChange={vi.fn()}
        labels={{
          selectGroup: (name) => `All ${name}`,
          groupCount: (selected, available) => `${selected}/${available}`,
          alwaysAvailable: 'Fixed',
          unavailable: 'Not yours',
        }}
      />,
    )
    expect(
      screen.getByRole('checkbox', { name: 'All Read your data' }),
    ).toBeInTheDocument()
    expect(screen.getByText('0/2')).toBeInTheDocument()
    expect(screen.getAllByText('Fixed').length).toBeGreaterThan(0)
    expect(screen.getByText('Not yours')).toBeInTheDocument()
  })

  it('renders the empty state', () => {
    render(<ToolAccessMatrix items={[]} selected={[]} onChange={vi.fn()} />)
    expect(screen.getByText('No tools are available.')).toBeInTheDocument()
  })

  it('is axe-clean default, partial, unavailable and RTL', async () => {
    const { container, unmount } = render(<Harness />)
    expect(await axe(container)).toHaveNoViolations()
    unmount()

    const partial = render(<Harness initial={['read_cv', 'web_search']} />)
    expect(await axe(partial.container)).toHaveNoViolations()
    partial.unmount()

    const unavailable = render(
      <ToolAccessMatrix
        items={items}
        selected={['not_granted']}
        onChange={vi.fn()}
      />,
    )
    expect(await axe(unavailable.container)).toHaveNoViolations()
    unavailable.unmount()

    const stale = render(
      <ToolAccessMatrix
        items={items}
        selected={['read_cv', 'gone']}
        onChange={vi.fn()}
      />,
    )
    expect(await axe(stale.container)).toHaveNoViolations()
    stale.unmount()

    const rtl = render(
      <div dir="rtl">
        <Harness initial={['read_cv']} />
      </div>,
    )
    expect(await axe(rtl.container)).toHaveNoViolations()
  })
})
