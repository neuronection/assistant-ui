import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  PersonaAvatar,
  PersonaPickerScreen,
  PersonaSwitcher,
  PersonaTrigger,
  PersonaScopeBadge,
  type PersonaItem,
} from '../src/components/persona-switcher'

const personas: PersonaItem[] = [
  {
    id: 'builtin',
    name: 'General assistant',
    scope: 'builtin',
    description: 'Balanced general help.',
    toolsSummary: '3 tools',
  },
  {
    id: 'org',
    name: 'Ward handoff',
    scope: 'organization',
    description: 'Read-only handoff.',
    replyLanguage: 'Ελληνικά',
    toolsSummary: '1 tool',
    isDefault: true,
    defaultLocked: true,
    rowLocked: true,
    copyable: true,
  },
  {
    id: 'mine',
    name: 'Interview coach',
    scope: 'user',
    description: 'Blunt interview practice.',
    toolsSummary: 'No extra tools',
  },
  {
    id: 'archived',
    name: 'Old coach',
    scope: 'user',
    archived: true,
  },
  {
    id: 'unavailable',
    name: 'External researcher',
    scope: 'system',
    unavailable: true,
    unavailableReason: 'Provider is offline',
  },
]

const taggedPersonas: PersonaItem[] = [
  {
    id: 'tagged-general',
    name: 'General assistant',
    scope: 'builtin',
    description: 'Balanced general help.',
    avatarUrl: 'data:image/png;base64,AAAA',
    tags: [
      { label: 'Writing', icon: '✍️' },
      { label: 'Research' },
    ],
    toolsSummary: '3 tools',
  },
  {
    id: 'tagged-coach',
    name: 'Interview coach',
    scope: 'user',
    description: 'Blunt interview practice.',
    avatarUrl: 'data:image/png;base64,BBBB',
    tags: [
      { label: 'research' },
      { label: 'Care', imageUrl: 'data:image/png;base64,CCCC' },
    ],
  },
  {
    id: 'tagged-ward',
    name: 'Ward handoff',
    scope: 'organization',
    description: 'Read-only handoff.',
    tags: [{ label: 'Care' }],
  },
]

function renderSwitcher(
  props: Partial<React.ComponentProps<typeof PersonaSwitcher>> = {},
) {
  const onSelect = vi.fn()
  const onSetDefault = vi.fn()
  const onManage = vi.fn()
  const onCreate = vi.fn()
  const onDuplicate = vi.fn()
  const result = render(
    <PersonaSwitcher
      personas={personas}
      currentId="builtin"
      onSelect={onSelect}
      onSetDefault={onSetDefault}
      onManage={onManage}
      onCreate={onCreate}
      onDuplicate={onDuplicate}
      {...props}
    />,
  )
  return { ...result, onSelect, onSetDefault, onManage, onCreate, onDuplicate }
}

describe('PersonaAvatar asset rendering', () => {
  const sha = 'b'.repeat(64)
  const media = `/api/v1/personas/media/${sha}`

  it('renders same-origin asset URLs and asset ids lazily with error fallback', () => {
    const { container, rerender } = render(
      <PersonaAvatar
        persona={{ name: 'Ada Lovelace', avatarUrl: media }}
      />,
    )
    const image = container.querySelector('img')!
    expect(image).toHaveAttribute('src', media)
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(image).toHaveAttribute('decoding', 'async')
    fireEvent.error(image)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[data-as="persona-avatar"]')).toHaveTextContent(
      'A',
    )

    rerender(
      <PersonaAvatar
        persona={{
          name: 'Ada Lovelace',
          avatarAssetId: sha,
          avatarThumbUrl: `${media}/thumb`,
        }}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `${media}/thumb`,
    )

    rerender(
      <PersonaAvatar
        persona={{ name: 'Ada Lovelace', avatarAssetId: sha }}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `${media}/thumb`,
    )
    rerender(
      <PersonaAvatar
        persona={{
          name: 'Ada Lovelace',
          avatarUrl: `persona-media://asset/${sha}`,
        }}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `persona-media://asset/${sha}`,
    )
    rerender(
      <PersonaAvatar
        persona={{
          name: 'Ada Lovelace',
          avatarUrl: `persona-media://asset/${sha}/thumb`,
        }}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `persona-media://asset/${sha}/thumb`,
    )

    rerender(
      <PersonaAvatar
        persona={{
          name: 'Ada Lovelace',
          avatarUrl: `https://evil.example${media}`,
        }}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[data-as="persona-avatar"]')).toHaveTextContent(
      'A',
    )
  })
})

describe('PersonaSwitcher', () => {
  it('renders the current persona on a named trigger, closed', () => {
    renderSwitcher()
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant\. Change persona/,
    })
    expect(trigger).toHaveTextContent('General assistant')
    expect(trigger).not.toHaveTextContent('Pending')
    expect(trigger).not.toHaveAttribute('title')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the pending persona identity with a non-duplicating accessible name and pending note', () => {
    renderSwitcher({ pendingId: 'mine' })
    const trigger = screen.getByRole('button', {
      name: 'Persona: Interview coach. Change persona — Pending, applies from your next message',
    })
    expect(trigger).toHaveTextContent('Interview coach')
    expect(trigger).not.toHaveTextContent('General assistant')
    expect(trigger).toHaveTextContent('Pending')
    expect(trigger).toHaveAttribute(
      'aria-label',
      'Persona: Interview coach. Change persona — Pending, applies from your next message',
    )
    expect(trigger.getAttribute('aria-label')).not.toContain('Pending:')
    expect(trigger).toHaveAttribute(
      'title',
      expect.stringContaining('Pending: Interview coach'),
    )
    expect(
      within(trigger).getByText('Pending').getAttribute('title'),
    ).toContain('Pending: Interview coach — applies from your next message')
  })

  it('groups rows, marks current/default and shows scope, description and language', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    expect(within(dialog).queryByText(/A persona changes how the assistant replies here/)).not.toBeInTheDocument()
    const info = within(dialog).getByRole('button', { name: 'About personas' })
    await userEvent.click(info)
    expect(within(dialog).getByRole('note')).toHaveTextContent(
      /A persona changes how the assistant replies here/,
    )
    await userEvent.click(info)
    expect(within(dialog).queryByRole('note')).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(within(dialog).getAllByText('Yours').length).toBeGreaterThan(0)
    expect(within(dialog).getAllByText('Organization').length).toBeGreaterThan(0)
    expect(within(dialog).getAllByText('System').length).toBeGreaterThan(0)
    expect(within(dialog).getAllByText('Built-in').length).toBeGreaterThan(0)

    const current = within(dialog).getByRole('button', {
      name: 'General assistant — Built-in',
    })
    expect(current).toHaveAttribute('aria-current', 'true')
    expect(current).toHaveTextContent('Current')
    expect(current).toHaveTextContent('3 tools')
    const currentDescription = current
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
    expect(currentDescription).toContain('Current')

    const organization = within(dialog).getByRole('button', {
      name: 'Ward handoff — Organization',
    })
    expect(organization).toHaveTextContent('Default')
    expect(organization).toHaveTextContent('Managed by your organization')
    expect(organization).toHaveTextContent('Read-only')
    expect(organization).toHaveTextContent('Replies in Ελληνικά')
    expect(organization.getAttribute('aria-describedby')).toBeTruthy()
    const described = organization
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
    expect(described).toContain('Default')
    expect(described).toContain('Managed by your organization')
    expect(described).toContain('Read-only')

    const unavailableRow = within(dialog).getByRole('button', {
      name: 'External researcher — System',
    })
    expect(unavailableRow).toBeDisabled()
    const unavailableBadge = within(unavailableRow).getByText('Not available')
    expect(unavailableBadge.className).toContain('bg-[var(--as-warning)]')
    expect(unavailableBadge.className).not.toContain('danger')
    const unavailableDescription = unavailableRow
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
    expect(unavailableDescription).toContain('Not available')
    expect(unavailableDescription).toContain('Provider is offline')
  })

  it('selects a persona and closes the dialog', async () => {
    const user = userEvent.setup()
    const { onSelect } = renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    )
    expect(onSelect).toHaveBeenCalledWith(personas[2])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('offers set-default action and never renders per-row duplicate/copy buttons', async () => {
    const user = userEvent.setup()
    const { onSetDefault, onDuplicate } = renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Make Interview coach the default',
      }),
    )
    expect(onSetDefault).toHaveBeenCalledWith(personas[2])
    expect(
      screen.queryByRole('button', { name: 'Duplicate Ward handoff' }),
    ).not.toBeInTheDocument()
    expect(onDuplicate).not.toHaveBeenCalled()
  })

  it('keeps duplicate/copy actions in the manage page rather than the picker rows', async () => {
    const user = userEvent.setup()
    renderSwitcher({
      personas: personas.map((persona) =>
        persona.id === 'org' ? { ...persona, copyable: false } : persona,
      ),
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      screen.queryByRole('button', { name: /Duplicate / }),
    ).not.toBeInTheDocument()
  })

  it('searches name, description and reply language; names the query on no match and clears', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(screen.getByRole('button', { name: 'Search personas' }))
    const search = screen.getByRole('textbox', { name: 'Search personas' })

    await user.type(search, 'read-only')
    expect(
      screen.getByRole('button', { name: 'Ward handoff — Organization' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'General assistant — Built-in' }),
    ).not.toBeInTheDocument()

    await user.clear(search)
    await user.type(search, 'ελλ')
    expect(
      screen.getByRole('button', { name: 'Ward handoff — Organization' }),
    ).toBeInTheDocument()

    await user.clear(search)
    await user.type(search, 'zzz')
    expect(screen.getByText('No personas match “zzz”')).toBeInTheDocument()
    await user.click(
      screen.getAllByRole('button', { name: 'Clear' })[0]!,
    )
    expect(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()
  })

  it('selects the first enabled row with Enter from search', async () => {
    const user = userEvent.setup()
    const { onSelect } = renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(screen.getByRole('button', { name: 'Search personas' }))
    await user.type(
      screen.getByRole('textbox', { name: 'Search personas' }),
      'inter',
    )
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(personas[2])
  })

  it('walks rows with arrows/Home/End and closes on Escape with focus restored', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant/,
    })
    await user.click(trigger)
    expect(
      screen.getByRole('button', { name: 'Search personas' }),
    ).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'Interview coach — Yours' })).toHaveFocus()
    await user.keyboard('{End}')
    expect(
      screen.getByRole('button', { name: 'General assistant — Built-in' }),
    ).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('button', { name: 'Interview coach — Yours' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('traps Tab inside the dialog and wraps both ways', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    )
    focusables[0]?.focus()
    expect(focusables[0]).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(focusables[focusables.length - 1]).toHaveFocus()
    await user.keyboard('{Tab}')
    expect(focusables[0]).toHaveFocus()
  })

  it('shows Manage as a header icon button and no longer renders the New persona footer', async () => {
    const user = userEvent.setup()
    const { onManage, onCreate } = renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const manage = screen.getByRole('button', { name: 'Manage personas' })
    expect(manage).toHaveAttribute('data-as', 'persona-manage-button')
    await user.click(manage)
    expect(onManage).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'New persona' })).not.toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('closes on an outside interaction and leaves the trigger collapsed', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant/,
    })
    await user.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Choose a persona' })).toBeInTheDocument()
    fireEvent.pointerDown(document.body, {
      button: 0,
      isPrimary: true,
      pointerType: 'mouse',
    })
    fireEvent.click(document.body)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Persona: General assistant/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('returns focus to the host-supplied composer after an inline selection', async () => {
    const user = userEvent.setup()
    function InlineComposer() {
      const composerRef = React.useRef<HTMLButtonElement>(null)
      return (
        <div>
          <PersonaSwitcher
            personas={personas}
            currentId="builtin"
            variant="inline"
            returnFocusRef={composerRef}
            onSelect={vi.fn()}
          />
          <button ref={composerRef} type="button">
            Composer
          </button>
        </div>
      )
    }
    render(<InlineComposer />)
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    )
    expect(screen.getByRole('button', { name: 'Composer' })).toHaveFocus()
  })

  it('renders loading, empty and error states', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const loading = renderSwitcher({ loading: true })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(screen.getByText('Loading personas…')).toBeInTheDocument()
    loading.unmount()

    const empty = renderSwitcher({ personas: [], currentId: null })
    await user.click(screen.getByRole('button', { name: 'Choose a persona' }))
    expect(screen.getByText('No personas available')).toBeInTheDocument()
    empty.unmount()

    renderSwitcher({ personas: [], currentId: null, error: 'Could not load.', onRetry })
    await user.click(screen.getByRole('button', { name: 'Choose a persona' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load.')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('uses the inline region variant, closes from Back and restores focus', async () => {
    const user = userEvent.setup()
    renderSwitcher({ variant: 'inline' })
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant/,
    })
    await user.click(trigger)
    const region = screen.getByRole('region', { name: 'Choose a persona' })
    expect(
      within(region).getByRole('button', { name: 'Search personas' }),
    ).toHaveFocus()
    expect(
      within(region).queryByRole('textbox', { name: 'Search personas' }),
    ).not.toBeInTheDocument()
    await user.click(within(region).getByRole('button', { name: 'Back' }))
    expect(screen.queryByRole('region', { name: 'Choose a persona' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('selects from the inline region and closes it', async () => {
    const user = userEvent.setup()
    const { onSelect } = renderSwitcher({ variant: 'inline' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    )
    expect(onSelect).toHaveBeenCalledWith(personas[2])
    expect(screen.queryByRole('region', { name: 'Choose a persona' })).not.toBeInTheDocument()
  })

  it('keeps the panel within the 320px-safe width and scrolls internally', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    expect(dialog.className).toContain('100vw')
    expect(dialog.className).toContain('max-h-[min(78vh,560px)]')

    const picker = render(
      <PersonaPickerScreen
        personas={personas}
        currentId="builtin"
        onSelect={vi.fn()}
      />,
    )
    expect(
      picker.container.querySelector('[data-as="persona-picker-screen"]')
        ?.className,
    ).toContain('max-h-[min(78vh,560px)]')
  })

  it('renders standalone atoms with explicit labels', () => {
    render(
      <div>
        <PersonaAvatar persona={{ name: 'Ada', accent: 'ai' }} />
        <PersonaScopeBadge scope="organization" label="Team" />
        <PersonaTrigger
          persona={personas[0]!}
          aria-haspopup="dialog"
        />
      </div>,
    )
    expect(screen.getByText('Team')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    ).toBeInTheDocument()
  })

  it('is axe-clean closed, open, loading, empty, error and inline', async () => {
    const user = userEvent.setup()
    const { container, unmount } = renderSwitcher()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    await user.click(screen.getByRole('button', { name: 'Search personas' }))
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    unmount()

    const loading = renderSwitcher({ loading: true })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    loading.unmount()

    const empty = renderSwitcher({ personas: [], currentId: null })
    await user.click(screen.getByRole('button', { name: 'Choose a persona' }))
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    empty.unmount()

    const error = renderSwitcher({ error: 'Boom' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    error.unmount()

    const inline = renderSwitcher({ variant: 'inline' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      await axe(inline.container, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
  })

  it('renders avatar images and falls back to the icon on image error', () => {
    const { container } = render(
      <PersonaAvatar
        persona={{
          name: 'Ada',
          avatarUrl: 'data:image/png;base64,AAAA',
        }}
      />,
    )
    const image = container.querySelector('img')
    expect(image).toHaveAttribute('src', 'data:image/png;base64,AAAA')
    expect(image).toHaveAttribute('alt', '')
    expect(container.querySelector('[data-as="persona-avatar"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    fireEvent.error(image!)
    expect(container.querySelector('img')).not.toBeInTheDocument()
    expect(container.textContent).toContain('A')
  })

  it('shows tags as chips on rows without nesting controls inside the row button', async () => {
    const user = userEvent.setup()
    renderSwitcher({ personas: taggedPersonas, currentId: 'tagged-general' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const row = screen.getByRole('button', {
      name: 'General assistant — Built-in',
    })
    expect(row).toHaveTextContent('Writing')
    expect(row).toHaveTextContent('Research')
    expect(row.querySelector('button, a, input')).toBeNull()
    expect(row.getAttribute('aria-describedby')).toContain('tags')
    const chip = row.querySelector('[data-as="persona-tag-chip"]')
    expect(chip).not.toBeNull()
  })

  it('derives unique tag filters in first-seen order and filters with any/all', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSwitcher({ personas: taggedPersonas, currentId: 'tagged-general' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const filterGroup = screen.getByRole('group', { name: 'Filter by tags' })
    const filterButtons = within(filterGroup).getAllByRole('button')
    expect(filterButtons.map((button) => button.getAttribute('data-tag'))).toEqual([
      'Writing',
      'Research',
      'Care',
    ])

    await user.click(within(filterGroup).getByRole('button', { name: 'Writing' }))
    expect(
      within(filterGroup).getByRole('button', { name: 'Writing' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: 'General assistant — Built-in' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Interview coach — Yours' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Ward handoff — Organization' }),
    ).not.toBeInTheDocument()

    await user.click(within(filterGroup).getByRole('button', { name: 'Care' }))
    expect(
      screen.getByRole('button', { name: 'General assistant — Built-in' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Ward handoff — Organization' }),
    ).toBeInTheDocument()
    expect(within(filterGroup).getByText('2 tags')).toBeInTheDocument()
    unmount()

    renderSwitcher({
      personas: taggedPersonas,
      currentId: 'tagged-general',
      tagFilterMode: 'all',
      selectedTags: ['Writing', 'Care'],
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      screen.getByText('No personas match the selected tags: Writing, Care'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'General assistant — Built-in' }),
    ).not.toBeInTheDocument()
  })

  it('searches tag labels and combines search with active filters', async () => {
    const user = userEvent.setup()
    renderSwitcher({ personas: taggedPersonas, currentId: 'tagged-general' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(screen.getByRole('button', { name: 'Search personas' }))
    const search = screen.getByRole('textbox', { name: 'Search personas' })
    await user.type(search, 'research')
    expect(
      screen.getByRole('button', { name: 'General assistant — Built-in' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Ward handoff — Organization' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Care' }))
    expect(
      screen.queryByRole('button', { name: 'General assistant — Built-in' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()
  })

  it('supports controlled selectedTags and clears filters', async () => {
    const user = userEvent.setup()
    const onSelectedTagsChange = vi.fn()
    const { unmount } = renderSwitcher({
      personas: taggedPersonas,
      currentId: 'tagged-general',
      selectedTags: [],
      onSelectedTagsChange,
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const writing = screen.getByRole('button', { name: 'Writing' })
    await user.click(writing)
    expect(onSelectedTagsChange).toHaveBeenCalledWith(['Writing'])
    expect(writing).toHaveAttribute('aria-pressed', 'false')
    unmount()

    const controlled = renderSwitcher({
      personas: taggedPersonas,
      currentId: 'tagged-general',
      selectedTags: ['Writing'],
      onSelectedTagsChange,
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const activeWriting = screen.getByRole('button', { name: 'Writing' })
    expect(activeWriting).toHaveAttribute('aria-pressed', 'true')
    await user.click(activeWriting)
    expect(onSelectedTagsChange).toHaveBeenLastCalledWith([])
    controlled.unmount()

    renderSwitcher({ personas: taggedPersonas, currentId: 'tagged-general' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(screen.getByRole('button', { name: 'Writing' }))
    expect(
      screen.queryByRole('button', { name: 'Ward handoff — Organization' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(
      screen.getByRole('button', { name: 'Writing' }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.getByRole('button', { name: 'Ward handoff — Organization' }),
    ).toBeInTheDocument()
  })

  it('toggles tag filters with keyboard and keeps arrow navigation to rows', async () => {
    const user = userEvent.setup()
    renderSwitcher({ personas: taggedPersonas, currentId: 'tagged-general' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const writing = screen.getByRole('button', { name: 'Writing' })
    writing.focus()
    await user.keyboard('{Enter}')
    expect(writing).toHaveAttribute('aria-pressed', 'true')
    await user.keyboard(' ')
    expect(writing).toHaveAttribute('aria-pressed', 'false')
    await user.keyboard('{ArrowDown}')
    expect(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    ).toHaveFocus()
  })

  it('hides the tag filter bar when disabled or when no persona has tags', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSwitcher({
      personas: taggedPersonas,
      currentId: 'tagged-general',
      enableTagFilter: false,
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      screen.queryByRole('group', { name: 'Filter by tags' }),
    ).not.toBeInTheDocument()
    unmount()

    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      screen.queryByRole('group', { name: 'Filter by tags' }),
    ).not.toBeInTheDocument()
  })

  it('is axe-clean with the picker open and tag filters active and empty', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSwitcher({ personas: taggedPersonas, currentId: 'tagged-general' })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    await user.click(screen.getByRole('button', { name: 'Care' }))
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    unmount()

    renderSwitcher({
      personas: taggedPersonas,
      currentId: 'tagged-general',
      tagFilterMode: 'all',
      selectedTags: ['Writing', 'Care'],
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'No personas match the selected tags: Writing, Care',
    )
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
  })

  it('renders under dir=rtl and stays axe-clean with the picker open', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <div dir="rtl">
        <PersonaSwitcher
          personas={personas}
          currentId="builtin"
          onSelect={vi.fn()}
          onSetDefault={vi.fn()}
          onCreate={vi.fn()}
        />
      </div>,
    )
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(screen.getByRole('dialog', { name: 'Choose a persona' })).toBeInTheDocument()
    expect(
      await axe(container, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
    expect(
      await axe(document.body, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations()
  })

  it('renders a modal dialog with aria-modal, hides the background and rotates the chevron', async () => {
    const user = userEvent.setup()
    const { container } = renderSwitcher()
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant/,
    })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('data-expanded')
    expect(trigger.querySelector('svg')?.getAttribute('class')).not.toContain(
      'rotate-180',
    )
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(container).toHaveAttribute('aria-hidden', 'true')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('data-expanded', 'true')
    expect(trigger.querySelector('svg')?.getAttribute('class')).toContain(
      'rotate-180',
    )
    expect(trigger.className).toContain('motion-reduce:transition-none')
  })

  it('exposes pending and archived states in row descriptions', async () => {
    const user = userEvent.setup()
    renderSwitcher({ pendingId: 'mine' })
    await user.click(
      screen.getByRole('button', { name: /Persona: Interview coach/ }),
    )
    const pendingRow = screen.getByRole('button', {
      name: 'Interview coach — Yours',
    })
    const archivedRow = screen.getByRole('button', {
      name: 'Old coach — Yours',
    })
    const describedText = (row: HTMLElement) =>
      row
        .getAttribute('aria-describedby')!
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .join(' ')
    expect(describedText(pendingRow)).toContain('Pending')
    expect(describedText(archivedRow)).toContain('Archived')
    expect(archivedRow).toBeDisabled()
  })

  it('never renders duplicate/copy row actions for unlocked or locked rows in the picker', async () => {
    const user = userEvent.setup()
    renderSwitcher({
      personas: [
        { id: 'u', name: 'Unlocked row', scope: 'user' },
        {
          id: 'l',
          name: 'Locked omitted',
          scope: 'organization',
          rowLocked: true,
        },
        {
          id: 'lc',
          name: 'Locked copyable',
          scope: 'organization',
          rowLocked: true,
          copyable: true,
        },
      ],
      currentId: 'u',
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: Unlocked row/ }),
    )
    expect(
      screen.queryByRole('button', { name: /Duplicate / }),
    ).not.toBeInTheDocument()
  })

  it('compacts long tag filters with show-all/count and always-available clear when selected', async () => {
    const user = userEvent.setup()
    const manyTags: PersonaItem[] = Array.from({ length: 9 }, (_, index) => ({
      id: `p${index}`,
      name: `Persona ${index}`,
      scope: 'user',
      tags: [{ label: `Tag ${index}` }],
    }))
    renderSwitcher({
      personas: manyTags,
      currentId: 'p0',
      selectedTags: ['Tag 0'],
      onSelectedTagsChange: vi.fn(),
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: Persona 0/ }),
    )
    const group = screen.getByRole('group', { name: 'Filter by tags' })
    expect(within(group).getByText('1 tag')).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
    expect(
      within(group).getByRole('button', { name: 'Show all 9 tags' }),
    ).toHaveAttribute('aria-expanded', 'false')
    expect(within(group).getByText('+3')).toBeInTheDocument()
    await user.click(
      within(group).getByRole('button', { name: 'Show all 9 tags' }),
    )
    expect(within(group).getByRole('button', { name: 'Show fewer tags' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(within(group).getByRole('button', { name: 'Tag 8' })).toBeInTheDocument()
    const back = screen.queryByRole('button', { name: 'Back' })
    if (back) expect(back.className).not.toContain('size-8')
    const chip = within(group).getByRole('button', { name: 'Tag 0' })
    expect(chip.className).toContain('max-sm:min-h-11')
  })

  it('hides search by default, toggles it with focus, and clears the query on collapse', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    const toggle = within(dialog).getByRole('button', { name: 'Search personas' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).not.toHaveAttribute('aria-controls')
    expect(toggle).toHaveFocus()
    expect(toggle.className).toContain('max-sm:size-11')
    expect(
      within(dialog).queryByRole('textbox', { name: 'Search personas' }),
    ).not.toBeInTheDocument()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const search = within(dialog).getByRole('textbox', {
      name: 'Search personas',
    })
    expect(search).toHaveFocus()
    expect(toggle).toHaveAttribute('aria-controls')
    expect(
      document.getElementById(toggle.getAttribute('aria-controls')!),
    ).toContainElement(search)

    await user.type(search, 'zzz')
    expect(
      within(dialog).getByText('No personas match “zzz”'),
    ).toBeInTheDocument()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).not.toHaveAttribute('aria-controls')
    expect(toggle).toHaveFocus()
    expect(
      within(dialog).queryByRole('textbox', { name: 'Search personas' }),
    ).not.toBeInTheDocument()
    expect(
      within(dialog).getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()

    await user.click(toggle)
    expect(
      within(dialog).getByRole('textbox', { name: 'Search personas' }),
    ).toHaveValue('')
  })

  it('clears then collapses open search on Escape without closing the dialog', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    const toggle = within(dialog).getByRole('button', { name: 'Search personas' })
    await user.click(toggle)
    const search = within(dialog).getByRole('textbox', {
      name: 'Search personas',
    })
    await user.type(search, 'inter')
    await user.keyboard('{Escape}')
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()
    expect(dialog).toBeInTheDocument()
    expect(
      within(dialog).getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(
      within(dialog).queryByRole('textbox', { name: 'Search personas' }),
    ).not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
    expect(dialog).toBeInTheDocument()
  })

  it('supports always-visible and initially-open search props', async () => {
    const user = userEvent.setup()
    const alwaysVisible = renderSwitcher({ searchCollapsible: false })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const alwaysSearch = screen.getByRole('textbox', {
      name: 'Search personas',
    })
    expect(alwaysSearch).toHaveFocus()
    expect(
      screen.queryByRole('button', { name: 'Search personas' }),
    ).not.toBeInTheDocument()
    await user.type(alwaysSearch, 'inter')
    expect(
      screen.getByRole('button', { name: 'Interview coach — Yours' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'General assistant — Built-in' }),
    ).not.toBeInTheDocument()
    alwaysVisible.unmount()

    renderSwitcher({ searchInitiallyOpen: true })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const toggle = screen.getByRole('button', { name: 'Search personas' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('textbox', { name: 'Search personas' }),
    ).toHaveFocus()
  })

  it('does not focus the collapsed search when autoFocusSearch is false', () => {
    render(
      <PersonaPickerScreen
        personas={personas}
        currentId="builtin"
        onSelect={vi.fn()}
        autoFocusSearch={false}
      />,
    )
    const toggle = screen.getByRole('button', { name: 'Search personas' })
    expect(toggle).not.toHaveFocus()
    expect(
      screen.queryByRole('textbox', { name: 'Search personas' }),
    ).not.toBeInTheDocument()
  })
})
