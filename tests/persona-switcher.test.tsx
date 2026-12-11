import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  PersonaAvatar,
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

describe('PersonaSwitcher', () => {
  it('renders the current persona on a named trigger, closed', () => {
    renderSwitcher()
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant\. Change persona/,
    })
    expect(trigger).toHaveTextContent('General assistant')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the pending persona in the trigger without flipping the active one', () => {
    renderSwitcher({ pendingId: 'mine' })
    const trigger = screen.getByRole('button', {
      name: /Persona: General assistant\. Change persona/,
    })
    expect(trigger).toHaveTextContent('General assistant')
    expect(trigger).toHaveTextContent('Pending')
    expect(trigger.getAttribute('aria-label')).toContain('Pending: Interview coach')
  })

  it('groups rows, marks current/default and shows scope, description and language', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Choose a persona' })
    expect(within(dialog).getByText(/A persona changes how the assistant replies here/)).toBeInTheDocument()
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

    const organization = within(dialog).getByRole('button', {
      name: 'Ward handoff — Organization',
    })
    expect(organization).toHaveTextContent('Default')
    expect(organization).toHaveTextContent('Managed by your organization')
    expect(organization).toHaveTextContent('Read-only')
    expect(organization).toHaveTextContent('Replies in Ελληνικά')
    expect(organization.getAttribute('aria-describedby')).toBeTruthy()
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

  it('offers set-default and locked duplicate row actions', async () => {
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
    await user.click(
      screen.getByRole('button', { name: 'Duplicate Ward handoff' }),
    )
    expect(onDuplicate).toHaveBeenCalledWith(personas[1])
  })

  it('hides duplicate when the row is copyable=false or no handler is given', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSwitcher({
      personas: personas.map((persona) =>
        persona.id === 'org' ? { ...persona, copyable: false } : persona,
      ),
    })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      screen.queryByRole('button', { name: 'Duplicate Ward handoff' }),
    ).not.toBeInTheDocument()
    unmount()

    renderSwitcher({ onDuplicate: undefined })
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
    expect(
      screen.queryByRole('button', { name: 'Duplicate Ward handoff' }),
    ).not.toBeInTheDocument()
  })

  it('searches name, description and reply language; names the query on no match and clears', async () => {
    const user = userEvent.setup()
    renderSwitcher()
    await user.click(
      screen.getByRole('button', { name: /Persona: General assistant/ }),
    )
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
    const search = screen.getByRole('textbox', { name: 'Search personas' })
    expect(search).toHaveFocus()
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
    const search = screen.getByRole('textbox', { name: 'Search personas' })
    expect(search).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(screen.getByRole('button', { name: 'New persona' })).toHaveFocus()
    await user.keyboard('{Tab}')
    expect(search).toHaveFocus()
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
    expect(within(region).getByRole('textbox', { name: 'Search personas' })).toHaveFocus()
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
    expect(dialog.className).toContain('max-h-[min(70vh,520px)]')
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
})
