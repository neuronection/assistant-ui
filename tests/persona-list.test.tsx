import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { UserRound } from 'lucide-react'

import {
  PersonaCard,
  PersonaCardGrid,
  type PersonaCardGridProps,
  type PersonaCardItem,
} from '../src/components/persona-list'

const personas: PersonaCardItem[] = [
  {
    id: 'general',
    name: 'General assistant',
    description: 'Balanced help for everyday questions.',
    scope: 'builtin',
    icon: UserRound,
    statusLabel: 'Ready',
    statusTone: 'success',
    meta: 'Updated 12 May',
    tags: [
      { label: 'Writing', icon: '✍️' },
      { label: 'Research' },
    ],
  },
  {
    id: 'coach',
    name: 'Interview coach',
    description: 'Blunt interview practice.',
    scope: 'user',
    avatarUrl: 'data:image/png;base64,AAAA',
    replyLanguage: 'Ελληνικά',
    meta: 'Updated 3 May',
    tags: [{ label: 'Research' }],
  },
  {
    id: 'handoff',
    name: 'Ward handoff',
    description: 'Read-only handoff.',
    scope: 'organization',
    isDefault: true,
    defaultLocked: true,
    rowLocked: true,
    imported: true,
    archived: true,
    unavailable: true,
  },
]

function renderGrid(
  props: Partial<PersonaCardGridProps> = {},
) {
  const onOpen = vi.fn()
  const onCreate = vi.fn()
  const onRetry = vi.fn()
  const onDuplicate = vi.fn()
  const onSetDefault = vi.fn()
  const onDelete = vi.fn()
  const result = render(
    <PersonaCardGrid
      personas={personas}
      onOpen={onOpen}
      onCreate={onCreate}
      onRetry={onRetry}
      onDuplicate={onDuplicate}
      onSetDefault={onSetDefault}
      onDelete={onDelete}
      {...props}
    />,
  )
  return {
    ...result,
    onOpen,
    onCreate,
    onRetry,
    onDuplicate,
    onSetDefault,
    onDelete,
  }
}

describe('PersonaCardGrid', () => {
  it('renders avatar images with icon/letter fallback, tags, badges and meta', () => {
    const { container } = renderGrid()
    const general = container.querySelector('[data-persona-id="general"]')!
    const coach = container.querySelector('[data-persona-id="coach"]')!
    const handoff = container.querySelector('[data-persona-id="handoff"]')!

    expect(general.querySelector('bdi')).toHaveTextContent('General assistant')
    expect(general).toHaveTextContent('Balanced help for everyday questions.')
    expect(general.querySelector('[data-as="persona-avatar"] svg')).not.toBeNull()
    expect(general).toHaveTextContent('Built-in')
    expect(general).toHaveTextContent('Ready')
    expect(
      general.querySelector('[data-persona-status="success"]'),
    ).not.toBeNull()
    expect(general).toHaveTextContent('Updated 12 May')
    expect(general.querySelectorAll('[data-as="persona-tag-chip"]')).toHaveLength(2)
    expect(general).toHaveTextContent('Writing')
    expect(general).toHaveTextContent('Research')

    const image = coach.querySelector('img')!
    expect(image).toHaveAttribute('src', 'data:image/png;base64,AAAA')
    expect(image).toHaveAttribute('alt', '')
    expect(
      coach.querySelector('[data-as="persona-avatar"]'),
    ).toHaveAttribute('aria-hidden', 'true')
    expect(coach).toHaveTextContent('Replies in Ελληνικά')
    expect(coach).toHaveTextContent('Updated 3 May')
    fireEvent.error(image)
    expect(coach.querySelector('img')).not.toBeInTheDocument()
    expect(coach.querySelector('[data-as="persona-avatar"]')).toHaveTextContent('I')

    expect(handoff).toHaveTextContent('Organization')
    expect(handoff).toHaveTextContent('Default')
    expect(handoff).toHaveTextContent('Imported')
    expect(handoff).toHaveTextContent('Archived')
    expect(handoff).toHaveTextContent('Not available')
    expect(handoff).toHaveTextContent('Managed by your organization')
  })

  it('opens a persona from the card body button and keeps action clicks separate', async () => {
    const user = userEvent.setup()
    const { onOpen, onDuplicate } = renderGrid()
    await user.click(screen.getByRole('button', { name: 'Edit Interview coach' }))
    expect(onOpen).toHaveBeenCalledWith(personas[1])

    await user.click(screen.getByRole('button', { name: 'Duplicate Interview coach' }))
    expect(onDuplicate).toHaveBeenCalledWith(personas[1])
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('applies the per-card action visibility rules', () => {
    const { unmount } = renderGrid({
      personas: [
        {
          id: 'copyable-locked',
          name: 'Locked copyable',
          scope: 'organization',
          rowLocked: true,
          copyable: true,
        },
        {
          id: 'locked-plain',
          name: 'Locked plain',
          scope: 'organization',
          rowLocked: true,
        },
        {
          id: 'not-copyable',
          name: 'Not copyable',
          scope: 'user',
          copyable: false,
        },
        {
          id: 'defaulted',
          name: 'Defaulted',
          scope: 'user',
          isDefault: true,
        },
        {
          id: 'default-locked',
          name: 'Default locked',
          scope: 'organization',
          defaultLocked: true,
        },
      ],
    })
    expect(
      screen.getByRole('button', { name: 'Make Locked copyable the default' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Duplicate Locked copyable' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Delete Locked copyable' }),
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Duplicate Locked plain' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Delete Locked plain' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Make Locked plain the default' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Duplicate Not copyable' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Make Not copyable the default' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Delete Not copyable' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Make Defaulted the default' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Duplicate Defaulted' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Make Default locked the default' }),
    ).not.toBeInTheDocument()
    unmount()

    renderGrid({ onDuplicate: undefined, onSetDefault: undefined, onDelete: undefined })
    expect(
      screen.queryByRole('button', { name: 'Duplicate Interview coach' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Make Interview coach the default' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Delete Interview coach' }),
    ).not.toBeInTheDocument()
  })

  it('calls the action handlers with the persona', async () => {
    const user = userEvent.setup()
    const { onSetDefault, onDuplicate, onDelete } = renderGrid()
    await user.click(
      screen.getByRole('button', { name: 'Make Interview coach the default' }),
    )
    expect(onSetDefault).toHaveBeenCalledWith(personas[1])
    await user.click(
      screen.getByRole('button', { name: 'Duplicate Interview coach' }),
    )
    expect(onDuplicate).toHaveBeenCalledWith(personas[1])
    await user.click(
      screen.getByRole('button', { name: 'Delete Interview coach' }),
    )
    expect(onDelete).toHaveBeenCalledWith(personas[1])
  })

  it('activates the card body with Enter and actions with Space', async () => {
    const user = userEvent.setup()
    const { onOpen, onDelete } = renderGrid()
    const edit = screen.getByRole('button', { name: 'Edit General assistant' })
    edit.focus()
    await user.keyboard('{Enter}')
    expect(onOpen).toHaveBeenCalledWith(personas[0])

    const deleteButton = screen.getByRole('button', {
      name: 'Delete General assistant',
    })
    deleteButton.focus()
    await user.keyboard(' ')
    expect(onDelete).toHaveBeenCalledWith(personas[0])
  })

  it('disables every card control when actionsDisabled is set', () => {
    const { container } = renderGrid({
      personas: [
        {
          id: 'busy',
          name: 'Busy persona',
          scope: 'user',
          actionsDisabled: true,
        },
      ],
    })
    const card = container.querySelector('[data-persona-id="busy"]')!
    const buttons = within(card as HTMLElement).getAllByRole('button')
    expect(buttons).toHaveLength(4)
    for (const button of buttons) {
      expect(button).toBeDisabled()
    }
  })

  it('keeps card content free of nested interactive elements', () => {
    const { container } = renderGrid()
    for (const card of container.querySelectorAll('[data-as="persona-card"]')) {
      const body = card.querySelector('[data-as="persona-card-open"]')!
      expect(body.querySelector('button, a, input, select, textarea')).toBeNull()
      expect(card.querySelectorAll('button button')).toHaveLength(0)
    }
  })

  it('walks cards and actions in DOM order with Tab', async () => {
    const user = userEvent.setup()
    renderGrid({
      personas: [
        {
          id: 'first',
          name: 'First persona',
          scope: 'user',
        },
        {
          id: 'second',
          name: 'Second persona',
          scope: 'user',
        },
      ],
    })
    const editFirst = screen.getByRole('button', { name: 'Edit First persona' })
    editFirst.focus()
    expect(editFirst).toHaveFocus()
    await user.tab()
    expect(
      screen.getByRole('button', { name: 'Make First persona the default' }),
    ).toHaveFocus()
    await user.tab()
    expect(
      screen.getByRole('button', { name: 'Duplicate First persona' }),
    ).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Delete First persona' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Edit Second persona' })).toHaveFocus()
  })

  it('renders loading skeletons with aria-busy', () => {
    const { container } = renderGrid({ loading: true })
    const grid = container.querySelector('[data-as="persona-card-grid"]')!
    expect(grid).toHaveAttribute('aria-busy', 'true')
    expect(grid).toHaveAttribute('data-state', 'loading')
    expect(screen.getByText('Loading personas…')).toBeInTheDocument()
    expect(
      container.querySelectorAll('[data-as="persona-card-skeleton"]'),
    ).toHaveLength(6)
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('renders the empty state with an optional Create action', async () => {
    const user = userEvent.setup()
    const { unmount } = renderGrid({
      personas: [],
      emptyLabel: 'Nothing configured',
      onCreate: undefined,
    })
    expect(screen.getByText('Nothing configured')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'New persona' }),
    ).not.toBeInTheDocument()
    unmount()

    const { onCreate } = renderGrid({
      personas: [],
      emptyLabel: 'Nothing configured',
    })
    await user.click(screen.getByRole('button', { name: 'New persona' }))
    expect(onCreate).toHaveBeenCalled()
  })

  it('renders the error banner with Retry only when onRetry is provided', async () => {
    const user = userEvent.setup()
    const { onRetry, unmount } = renderGrid({
      personas: [],
      error: 'Could not load personas.',
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load personas.')
    expect(screen.queryByText('No personas yet')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    unmount()

    renderGrid({ personas: [], error: 'Could not load personas.', onRetry: undefined })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
  })

  it('uses a responsive grid with no fixed overflow at narrow widths', () => {
    const { container } = render(
      <div style={{ width: 320 }}>
        <PersonaCardGrid personas={personas} onOpen={vi.fn()} />
      </div>,
    )
    const grid = container.querySelector('[data-as="persona-card-grid"]')!
    expect(grid.getAttribute('style')).toContain(
      'repeat(auto-fill, minmax(240px, 1fr))',
    )
    expect(grid.className).toContain('grid')
    expect(grid.className).toContain('min-w-0')
    expect(grid.className).not.toContain('overflow-x-auto')
    for (const card of container.querySelectorAll('[data-as="persona-card"]')) {
      expect(card.className).toContain('min-w-0')
      expect(card.className).toContain('overflow-hidden')
    }
    const tags = container.querySelector('[data-as="persona-card-tags"]')!
    expect(tags.className).toContain('flex-wrap')
  })

  it('supports overriding card accessible names and labels', () => {
    renderGrid({
      labels: {
        scopeLabel: (scope) => `Scope ${scope}`,
        editNamed: (name) => `Open ${name}`,
        duplicateNamed: (name) => `Copy ${name}`,
        defaultNamed: (name) => `Default ${name}`,
        deleteNamed: (name) => `Remove ${name}`,
        actionsNamed: (name) => `Controls ${name}`,
      },
    })
    expect(
      screen.getByRole('button', { name: 'Open Interview coach' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Copy Interview coach' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Default Interview coach' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Remove Interview coach' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Controls Interview coach' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Scope builtin').length).toBeGreaterThan(0)
  })

  it('renders a standalone PersonaCard', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(
      <PersonaCard
        persona={personas[0]!}
        onOpen={onOpen}
        onDuplicate={vi.fn()}
        onSetDefault={vi.fn()}
        onDelete={vi.fn()}
      />,
    )
    await user.click(
      screen.getByRole('button', { name: 'Edit General assistant' }),
    )
    expect(onOpen).toHaveBeenCalledWith(personas[0])
  })

  it('is axe-clean with the full grid, actions and all states', async () => {
    const { container, unmount } = renderGrid()
    expect(await axe(container)).toHaveNoViolations()
    unmount()

    const loading = renderGrid({ loading: true })
    expect(await axe(loading.container)).toHaveNoViolations()
    loading.unmount()

    const empty = renderGrid({ personas: [] })
    expect(await axe(empty.container)).toHaveNoViolations()
    empty.unmount()

    const error = renderGrid({ personas: [], error: 'Boom' })
    expect(await axe(error.container)).toHaveNoViolations()
  })
})
