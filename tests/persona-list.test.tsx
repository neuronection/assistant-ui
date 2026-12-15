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

describe('PersonaCard asset rendering', () => {
  const sha = 'c'.repeat(64)
  const media = `/api/v1/personas/media/${sha}`

  it('renders relative asset URLs for avatars and tag logos and rejects remote ones', () => {
    const { container } = renderGrid({
      personas: [
        {
          id: 'asset',
          name: 'Asset persona',
          scope: 'user',
          avatarUrl: media,
          tags: [
            { label: 'Logo', imageUrl: `${media}/thumb` },
            { label: 'Remote', imageUrl: 'https://evil.example/logo.png' },
          ],
        },
      ],
    })
    const asset = container.querySelector('[data-persona-id="asset"]')!
    const avatarImage = asset.querySelector(
      '[data-as="persona-avatar"] img',
    ) as HTMLImageElement
    expect(avatarImage).toHaveAttribute('src', media)
    expect(avatarImage).toHaveAttribute('loading', 'lazy')
    expect(avatarImage).toHaveAttribute('decoding', 'async')
    const tagImages = asset.querySelectorAll(
      '[data-as="persona-tag-chip"] img',
    )
    expect(tagImages).toHaveLength(1)
    expect(tagImages[0]).toHaveAttribute('src', `${media}/thumb`)
    expect(asset).toHaveTextContent('Remote')
    fireEvent.error(avatarImage)
    expect(
      asset.querySelector('[data-as="persona-avatar"] img'),
    ).not.toBeInTheDocument()
    expect(
      asset.querySelector('[data-as="persona-avatar"]'),
    ).toHaveTextContent('A')
  })

  it('renders the safe local persona-media protocol for avatars and tag logos', () => {
    const scheme = `persona-media://asset/${sha}`
    const { container } = renderGrid({
      personas: [
        {
          id: 'local-asset',
          name: 'Local asset',
          scope: 'user',
          avatarUrl: scheme,
          tags: [{ label: 'Local logo', imageUrl: `${scheme}/thumb` }],
        },
      ],
    })
    const asset = container.querySelector('[data-persona-id="local-asset"]')!
    expect(
      asset.querySelector('[data-as="persona-avatar"] img'),
    ).toHaveAttribute('src', scheme)
    expect(
      asset.querySelector('[data-as="persona-tag-chip"] img'),
    ).toHaveAttribute('src', `${scheme}/thumb`)
  })
})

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

  it('keeps open available while actionsDisabled disables only the card actions', () => {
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
    const open = within(card as HTMLElement).getByRole('button', {
      name: 'Edit Busy persona',
    })
    expect(open).not.toBeDisabled()
    const buttons = within(card as HTMLElement).getAllByRole('button')
    expect(buttons).toHaveLength(4)
    for (const button of buttons.filter((entry) => entry !== open)) {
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

  it('uses a responsive grid via the min card CSS variable with no fixed overflow at narrow widths', () => {
    const { container } = render(
      <div style={{ width: 320 }}>
        <PersonaCardGrid personas={personas} onOpen={vi.fn()} />
      </div>,
    )
    const grid = container.querySelector('[data-as="persona-card-grid"]')!
    expect((grid as HTMLElement).style.getPropertyValue('--as-persona-card-min')).toBe(
      '240px',
    )
    expect((grid as HTMLElement).style.gridTemplateColumns).toBe('')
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

  it('renders safe deep links and falls back to a button for unsafe hrefs', () => {
    const { container, onOpen, unmount } = renderGrid({
      hrefFor: (persona) => `/settings/personas/${persona.id}`,
    })
    const link = screen.getByRole('link', { name: 'Edit Interview coach' })
    expect(link).toHaveAttribute('href', '/settings/personas/coach')
    expect(link.querySelector('a, button')).toBeNull()
    fireEvent.click(link)
    expect(onOpen).toHaveBeenCalledWith(personas[1])
    expect(container.querySelector('a[data-as="persona-card-open"]')).not.toBeNull()
    unmount()

    const unsafe = renderGrid({
      hrefFor: () => 'javascript:alert(1)',
    })
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Edit General assistant' }),
    ).toBeInTheDocument()
    unsafe.unmount()

    renderGrid({ hrefFor: () => 'https://evil.example/persona' })
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('supports view/open read-only labels and keeps open active when actions are disabled', async () => {
    const user = userEvent.setup()
    const { onOpen, unmount } = renderGrid({
      labels: { viewNamed: (name) => `View ${name}` },
      personas: [
        {
          id: 'readonly',
          name: 'Read only persona',
          scope: 'organization',
          actionsDisabled: true,
        },
      ],
    })
    const open = screen.getByRole('button', { name: 'View Read only persona' })
    expect(open).not.toBeDisabled()
    await user.click(open)
    expect(onOpen).toHaveBeenCalledTimes(1)
    unmount()

    renderGrid({
      labels: {
        editNamed: (name) => `Edit ${name}`,
        openNamed: (name) => `Open ${name}`,
        viewNamed: (name) => `View ${name}`,
      },
      personas: [
        { id: 'named', name: 'Named persona', scope: 'user' },
      ],
    })
    expect(
      screen.getByRole('button', { name: 'Open Named persona' }),
    ).toBeInTheDocument()
  })

  it('supports lifecycle actions, extra action slot, lock/unlock and per-card busy state', async () => {
    const user = userEvent.setup()
    const onArchive = vi.fn()
    const onPublish = vi.fn()
    const onLock = vi.fn()
    const onUnlock = vi.fn()
    const onVersionHistory = vi.fn()
    const renderActions = (persona: PersonaCardItem) => (
      <button type="button" key="extra" aria-label={`Extra ${persona.name}`}>
        Extra
      </button>
    )
    renderGrid({
      personas: [
        { id: 'unlocked', name: 'Unlocked persona', scope: 'user' },
        {
          id: 'locked',
          name: 'Locked persona',
          scope: 'user',
          locked: true,
          busyAction: 'publish',
        },
      ],
      onArchive,
      onPublish,
      onLock,
      onUnlock,
      onVersionHistory,
      renderActions,
    })
    await user.click(screen.getByRole('button', { name: 'Archive Unlocked persona' }))
    expect(onArchive).toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Publish Unlocked persona' }))
    expect(onPublish).toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Lock Unlocked persona' }))
    expect(onLock).toHaveBeenCalled()
    await user.click(
      screen.getByRole('button', { name: 'Version history for Unlocked persona' }),
    )
    expect(onVersionHistory).toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Extra Unlocked persona' }))
    expect(
      screen.queryByRole('button', { name: 'Unlock Unlocked persona' }),
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Lock Locked persona' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Unlock Locked persona' }))
    expect(onUnlock).toHaveBeenCalled()
    const busyPublish = screen.getByRole('button', {
      name: 'Publish Locked persona',
    })
    expect(busyPublish).toBeDisabled()
    expect(busyPublish).toHaveAttribute('aria-busy', 'true')
    expect(
      screen.getByRole('button', { name: 'Archive Locked persona' }),
    ).not.toBeDisabled()
  })

  it('filters by search and tags with toolbar/footer slots, no-results and clear', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    const { unmount } = renderGrid({
      searchable: true,
      enableTagFilter: true,
      onSearchChange,
      toolbar: <div data-testid="toolbar">Toolbar</div>,
      footer: <div data-testid="footer">Pagination</div>,
    })
    expect(screen.getByTestId('toolbar')).toBeInTheDocument()
    expect(screen.getByTestId('footer')).toBeInTheDocument()
    const search = screen.getByRole('textbox', { name: 'Search personas' })
    await user.type(search, 'zzz')
    expect(onSearchChange).toHaveBeenLastCalledWith('zzz')
    expect(screen.getByRole('status')).toHaveTextContent(
      'No personas match your filters.',
    )
    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)
    expect(
      screen.getByRole('button', { name: 'Edit General assistant' }),
    ).toBeInTheDocument()

    const filterGroup = screen.getByRole('group', { name: 'Filter by tags' })
    await user.click(within(filterGroup).getByRole('button', { name: 'Writing' }))
    expect(
      screen.getByRole('button', { name: 'Edit General assistant' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Edit Interview coach' }),
    ).not.toBeInTheDocument()
    expect(within(filterGroup).getByText('1 tag')).toBeInTheDocument()
    unmount()

    renderGrid({
      searchable: true,
      searchValue: 'coach',
      onSearchChange,
    })
    expect(
      screen.getByRole('button', { name: 'Edit Interview coach' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Edit General assistant' }),
    ).not.toBeInTheDocument()
  })

  it('gives error precedence over loading so banner and skeletons never render together', () => {
    const { container } = renderGrid({
      personas: [],
      loading: true,
      error: 'Boom',
    })
    const grid = container.querySelector('[data-as="persona-card-grid"]')!
    expect(grid).toHaveAttribute('data-state', 'error')
    expect(grid).not.toHaveAttribute('aria-busy')
    expect(screen.getByRole('alert')).toHaveTextContent('Boom')
    expect(
      container.querySelectorAll('[data-as="persona-card-skeleton"]'),
    ).toHaveLength(0)
  })

  it('exposes state descriptions, caps secondary badges, tones states and uses motion/touch hooks', () => {
    const { container, unmount } = renderGrid()
    const handoff = container.querySelector('[data-persona-id="handoff"]')!
    const open = handoff.querySelector('[data-as="persona-card-open"]')!
    const describedBy = open.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    const description = document.getElementById(describedBy!)!
    expect(description.textContent).toContain('Default')
    expect(description.textContent).toContain('Imported')
    expect(description.textContent).toContain('Archived')
    expect(description.textContent).toContain('Not available')
    expect(description.textContent).toContain('Managed by your organization')
    expect(handoff.querySelector('[data-as="persona-card-secondary"]')).toHaveTextContent(
      '+2',
    )
    expect(open.className).toContain('outline-offset-[-2px]')
    expect(open.className).toContain('motion-reduce:transition-none')
    expect(
      handoff.querySelector('[data-action="delete"]'),
    ).toBeNull()
    unmount()

    const second = renderGrid({
      personas: [
        {
          id: 'unavailable',
          name: 'Unavailable persona',
          scope: 'system',
          unavailable: true,
          unavailableReason: 'Provider is offline',
        },
      ],
      onDelete: vi.fn(),
    })
    const card = second.container.querySelector('[data-persona-id="unavailable"]')!
    const badge = within(card as HTMLElement).getByText('Not available')
    expect(badge.className).toContain('bg-[var(--as-warning)]')
    expect(badge.className).not.toContain('danger')
    expect(card).toHaveTextContent('Provider is offline')
    const deleteButton = card.querySelector('[data-action="delete"]')!
    expect(deleteButton.className).toContain('text-[var(--as-danger)]')
    expect(deleteButton.className).toContain('max-sm:size-11')
  })
})
