import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { KeyRound } from 'lucide-react'
import {
  SettingsShell,
  type SettingsNavItem,
} from '../src/components/settings-shell/SettingsShell'
import { ProviderForm } from '../src/components/provider-form/ProviderForm'
import {
  ConnectionTestRow,
  type ConnectionTestStatus,
} from '../src/components/connection-test-row/ConnectionTestRow'

const nav: SettingsNavItem[] = [
  { id: 'providers', label: 'Providers', description: 'AI endpoints', icon: KeyRound },
  { id: 'models', label: 'Models' },
]

function ShellDemo() {
  const [active, setActive] = React.useState('providers')
  return (
    <SettingsShell
      nav={nav}
      active={active}
      onNavigate={setActive}
      header={{ icon: KeyRound, title: 'Settings' }}
    >
      <p>Section: {active}</p>
    </SettingsShell>
  )
}

describe('SettingsShell', () => {
  it('renders nav with labels, descriptions and header', () => {
    render(<ShellDemo />)
    expect(screen.getByRole('navigation', { name: 'Settings sections' })).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
    expect(screen.getByText('Providers')).toBeInTheDocument()
    expect(screen.getByText('AI endpoints')).toBeInTheDocument()
    expect(screen.getByText('Section: providers')).toBeInTheDocument()
  })

  it('navigates via onNavigate and marks the active entry', async () => {
    const user = userEvent.setup()
    render(<ShellDemo />)
    await user.click(screen.getByRole('button', { name: /Models/ }))
    expect(screen.getByText('Section: models')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Models/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('uses the default nav label or an app-localized override', () => {
    const { rerender } = render(<ShellDemo />)
    expect(screen.getByRole('navigation', { name: 'Settings sections' })).toBeInTheDocument()

    rerender(
      <SettingsShell
        nav={nav}
        active="providers"
        onNavigate={vi.fn()}
        navAriaLabel="Administration sections"
      >
        <p>x</p>
      </SettingsShell>,
    )
    expect(
      screen.getByRole('navigation', { name: 'Administration sections' }),
    ).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(<ShellDemo />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('renders under dir=rtl', async () => {
    const { container } = render(
      <div dir="rtl">
        <SettingsShell
          nav={nav}
          active="providers"
          onNavigate={vi.fn()}
          navAriaLabel="أقسام الإدارة"
        >
          <p>x</p>
        </SettingsShell>
      </div>,
    )
    expect(
      screen.getByRole('navigation', { name: 'أقسام الإدارة' }),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('owns its responsive columns via component CSS, not collidable utilities', () => {
    const { container } = render(<ShellDemo />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-as', 'settings-shell')
    // App builds ship `.grid-cols-1` AFTER the library stylesheet; if the
    // shell carried that class it would override the component CSS rule
    // (same specificity, later source order) and stack the nav on top.
    expect(root.className).not.toContain('grid-cols-1')
    expect(root.className).not.toContain('lg:grid-cols-4')
  })

  it('exposes the container-query layout hooks (chip row narrow, rail wide)', () => {
    const { container } = render(<ShellDemo />)
    const root = container.firstElementChild as HTMLElement
    expect(root.querySelector('[data-as="settings-shell-body"]')).not.toBeNull()
    expect(root.querySelector('[data-as="settings-shell-nav"]')).not.toBeNull()
    expect(root.querySelector('[data-as="settings-shell-navbox"]')).not.toBeNull()
    expect(root.querySelector('[data-as="settings-shell-navheader"]')).not.toBeNull()
    expect(root.querySelector('[data-as="settings-shell-content"]')).not.toBeNull()
    const item = screen.getByRole('button', { name: /Providers/ })
    expect(item).toHaveAttribute('data-as', 'settings-shell-navitem')
    expect(item.querySelector('[data-as="settings-shell-navdesc"]')).not.toBeNull()
  })

  it('trailing nodes ride the layout hooks too', () => {
    const { container } = render(
      <SettingsShell
        nav={[{ id: 'a', label: 'A', trailing: <span data-testid="dot" /> }]}
        active="a"
        onNavigate={vi.fn()}
      >
        <p>x</p>
      </SettingsShell>,
    )
    const trailing = container.querySelector(
      '[data-as="settings-shell-navtrailing"]',
    )
    expect(trailing).not.toBeNull()
    expect(trailing?.firstElementChild).toHaveAttribute('data-testid', 'dot')
  })

  it('renders a section label once before the first item carrying it', () => {
    const { container } = render(
      <SettingsShell
        nav={[
          { id: 'account', label: 'Account', section: 'Personal' },
          { id: 'radar', label: 'Radar', section: 'Personal' },
          { id: 'ai', label: 'AI', section: 'AI & tools' },
          { id: 'users', label: 'Users', section: 'Administration' },
        ]}
        active="account"
        onNavigate={vi.fn()}
      >
        <p>x</p>
      </SettingsShell>,
    )
    const sections = Array.from(
      container.querySelectorAll('[data-as="settings-shell-navsection"]'),
    )
    expect(sections).toHaveLength(3)
    expect(sections[0]!).toHaveTextContent('Personal')
    expect(sections[0]!).toHaveAttribute('role', 'presentation')
    expect(sections[1]!).toHaveTextContent('AI & tools')
    expect(sections[2]!).toHaveTextContent('Administration')
    expect(
      sections[0]!.compareDocumentPosition(
        screen.getByRole('button', { name: 'Account' }),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('nav without sections renders no section hooks', () => {
    const { container } = render(
      <SettingsShell
        nav={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ]}
        active="a"
        onNavigate={vi.fn()}
      >
        <p>x</p>
      </SettingsShell>,
    )
    expect(
      container.querySelector('[data-as="settings-shell-navsection"]'),
    ).toBeNull()
  })

  it('sectioned nav has no axe violations', async () => {
    const { container } = render(
      <SettingsShell
        nav={[
          { id: 'account', label: 'Account', section: 'Personal' },
          { id: 'ai', label: 'AI', section: 'AI & tools' },
        ]}
        active="ai"
        onNavigate={vi.fn()}
      >
        <p>x</p>
      </SettingsShell>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('renders an optional controlled back control in the rail/header and wires keyboard activation', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    const { container, rerender } = render(
      <SettingsShell
        nav={nav}
        active="providers"
        onNavigate={vi.fn()}
        back={{ label: 'Back to app', onBack }}
      >
        <p>x</p>
      </SettingsShell>,
    )
    const back = screen.getByRole('button', { name: 'Back to app' })
    expect(back).toHaveAttribute('data-as', 'settings-shell-back')
    expect(back.className).toContain('max-sm:min-h-11')
    const navElement = screen.getByRole('navigation', { name: 'Settings sections' })
    expect(navElement.contains(back)).toBe(true)
    back.focus()
    await user.keyboard('{Enter}')
    expect(onBack).toHaveBeenCalledTimes(1)
    await user.click(back)
    expect(onBack).toHaveBeenCalledTimes(2)
    expect(await axe(container)).toHaveNoViolations()

    rerender(
      <SettingsShell nav={nav} active="providers" onNavigate={vi.fn()}>
        <p>x</p>
      </SettingsShell>,
    )
    expect(
      screen.queryByRole('button', { name: 'Back to app' }),
    ).not.toBeInTheDocument()
  })
})

describe('ProviderForm', () => {
  it('renders name, base url and write-only key field', async () => {
    const user = userEvent.setup()
    const onApiKeyChange = vi.fn()
    render(
      <ProviderForm
        name="OpenRouter"
        onNameChange={vi.fn()}
        baseUrl="https://openrouter.ai/v1"
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={onApiKeyChange}
        apiKeyHelp="Stored in the system keyring"
        hasStoredKey
      />,
    )
    const key = screen.getByLabelText(/API key/)
    expect(key).toHaveAttribute('type', 'password')
    expect(key).toHaveAttribute('autocomplete', 'new-password')
    expect(key).toHaveValue('')
    await user.type(key, 'sk-secret')
    expect(onApiKeyChange).toHaveBeenCalledWith('s')
    expect(screen.getByText('Stored in the system keyring')).toBeInTheDocument()
    expect(screen.getByText(/Stored — leave empty to keep/)).toBeInTheDocument()
  })

  it('never renders a stored key value', () => {
    render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
        hasStoredKey
      />,
    )
    expect(document.body.textContent).not.toContain('sk-live-999')
  })

  it('optional metadata fields render only behind their flags', async () => {
    const user = userEvent.setup()
    const onLocationKindChange = vi.fn()
    const onCountryChange = vi.fn()
    render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
        showLocationKind
        locationKind="local"
        onLocationKindChange={onLocationKindChange}
        showCountry
        country="AT"
        onCountryChange={onCountryChange}
        countryOptions={[
          { value: 'AT', label: 'Austria' },
          { value: 'DE', label: 'Germany' },
        ]}
      />,
    )
    expect(screen.getByText('Hosting')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Cloud/ }))
    expect(onLocationKindChange).toHaveBeenCalledWith('cloud')
    await user.click(screen.getByRole('combobox', { name: 'Country' }))
    // scan the OPEN picker: the listbox portals to document.body, so
    // `container` never contains it — axe(document.body) or it is vacuous.
    // `region` disabled: a page-level rule — landmarks are app chrome,
    // not this portaled picker's responsibility.
    await screen.findByRole('listbox')
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
    await user.click(screen.getByRole('option', { name: 'Germany' }))
    expect(onCountryChange).toHaveBeenCalledWith('DE')
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()

    cleanup()
    render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
      />,
    )
    expect(screen.queryByText('Hosting')).not.toBeInTheDocument()
    expect(screen.queryByText('Country')).not.toBeInTheDocument()
  })

  it('hideBaseUrl omits the base URL field', () => {
    render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
        hideBaseUrl
      />,
    )
    expect(screen.queryByText('API base URL')).not.toBeInTheDocument()
  })

  it('renders app-provided extra fields and the error', () => {
    render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
        error="URL must be https"
      >
        <input aria-label="Models endpoint" />
      </ProviderForm>,
    )
    expect(screen.getByLabelText('Models endpoint')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('URL must be https')
  })

  it('renders the preset catalog select behind presets prop', async () => {
    const user = userEvent.setup()
    const onPresetChange = vi.fn()
    const { container } = render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
        presets={[
          { key: 'openai', name: 'OpenAI' },
          { key: 'ollama', name: 'Ollama (local)', local: true },
        ]}
        presetKey="openai"
        onPresetChange={onPresetChange}
        presetLabel="Provider"
        customPresetLabel="Custom…"
      />,
    )
    const select = screen.getByLabelText('Provider')
    expect(select).toHaveValue('openai')
    expect(screen.getByRole('option', { name: 'Ollama (local)' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Custom…' })).toBeInTheDocument()
    await user.selectOptions(select, 'custom')
    expect(onPresetChange).toHaveBeenCalledWith('custom')

    cleanup()
    render(
      <ProviderForm
        name="x"
        onNameChange={vi.fn()}
        baseUrl=""
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
      />,
    )
    expect(screen.queryByLabelText('Provider')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <ProviderForm
        name="n"
        onNameChange={vi.fn()}
        baseUrl="u"
        onBaseUrlChange={vi.fn()}
        apiKey=""
        onApiKeyChange={vi.fn()}
        apiKeyHelp="keyring"
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('ConnectionTestRow', () => {
  const cases: Array<[ConnectionTestStatus, RegExp]> = [
    ['ok', /Connected/],
    ['fail', /Failed/],
  ]
  it.each(cases)('renders the %s state', (status, text) => {
    render(<ConnectionTestRow status={status} latencyMs={status === 'ok' ? 240 : null} />)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('shows latency on success', () => {
    render(<ConnectionTestRow status="ok" latencyMs={240} />)
    expect(screen.getByText('· 240ms')).toBeInTheDocument()
  })

  it('shows the testing spinner state and disables the button', () => {
    render(<ConnectionTestRow status="testing" onTest={vi.fn()} />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Test' })).toBeDisabled()
  })

  it('triggers onTest (keyboard operable)', async () => {
    const user = userEvent.setup()
    const onTest = vi.fn()
    render(<ConnectionTestRow status="idle" onTest={onTest} />)
    const button = screen.getByRole('button', { name: 'Test' })
    button.focus()
    await user.keyboard('{Enter}')
    expect(onTest).toHaveBeenCalled()
  })

  it('shows an error message on fail', () => {
    render(<ConnectionTestRow status="fail" errorMessage="401 unauthorized" />)
    expect(screen.getByText('401 unauthorized')).toBeInTheDocument()
  })

  it('wraps long error messages instead of clipping them', () => {
    const longError =
      'Error code: 400 - {"error": {"message": "Unsupported parameter: max_tokens is not supported with this model. Use max_completion_tokens instead.", "type": "invalid_request_error"}}'
    render(<ConnectionTestRow status="fail" errorMessage={longError} />)
    const message = screen.getByText(/Unsupported parameter/)
    expect(message).toBeInTheDocument()
    expect(message.className).not.toContain('truncate')
    expect(message.className).toContain('whitespace-pre-wrap')
    expect(message.className).toContain('break-words')
  })

  it('inline variant drops the card chrome', () => {
    const { container } = render(<ConnectionTestRow status="idle" variant="inline" />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-variant', 'inline')
    expect(root.className).not.toContain('border-[var(--as-border)]')
  })

  it('renders the meta slot next to the status', () => {
    render(<ConnectionTestRow status="ok" meta="3 models" />)
    expect(screen.getByText('3 models')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <ConnectionTestRow status="ok" latencyMs={120} onTest={vi.fn()} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
