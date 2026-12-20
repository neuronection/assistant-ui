import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { Combobox, ComboboxMulti, type ComboboxOption } from '../src/components/combobox/Combobox'

const options: ComboboxOption[] = [
  { value: 'gpt', label: 'GPT-5', description: 'OpenAI', group: 'Cloud' },
  { value: 'claude', label: 'Claude', description: 'Anthropic', group: 'Cloud' },
  { value: 'llama', label: 'Llama 4', description: 'Meta', group: 'Local' },
  { value: 'mistral', label: 'Mistral', description: 'Mistral AI', group: 'Local' },
]

function SingleDemo(props: Partial<React.ComponentProps<typeof Combobox>>) {
  const [value, setValue] = React.useState('')
  return (
    <Combobox
      options={options}
      value={value}
      onChange={setValue}
      label="Model"
      {...props}
    />
  )
}

function MultiDemo(props: Partial<React.ComponentProps<typeof ComboboxMulti>>) {
  const [value, setValue] = React.useState<string[]>([])
  return (
    <ComboboxMulti
      options={options}
      value={value}
      onChange={setValue}
      label="Models"
      {...props}
    />
  )
}

describe('Combobox (single)', () => {
  it('opens on click, filters as you type, and selects with Enter (keyboard)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Combobox options={options} value="" onChange={onChange} />)
    await user.click(screen.getByRole('combobox'))
    const search = await screen.findByRole('combobox', { name: 'Search options' })
    await user.type(search, 'llam')
    expect(screen.getByRole('option', { name: /Llama 4/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /GPT-5/ })).not.toBeInTheDocument()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith('llama')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('shows groups and marks the selected option', async () => {
    const user = userEvent.setup()
    render(<SingleDemo value="claude" />)
    expect(screen.getByRole('combobox')).toHaveTextContent('Claude')
    await user.click(screen.getByRole('combobox'))
    expect(await screen.findByRole('option', { name: /Claude/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByText('Local')).toBeInTheDocument()
  })

  it('ArrowDown opens the closed combobox from the trigger (keyboard)', async () => {
    const user = userEvent.setup()
    render(<SingleDemo />)
    const trigger = screen.getByRole('combobox')
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
  })

  it('Escape closes and returns focus (keyboard)', async () => {
    const user = userEvent.setup()
    render(<SingleDemo />)
    const trigger = screen.getByRole('combobox')
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await screen.findByRole('listbox')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('clearable button empties the value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Combobox options={options} value="llama" onChange={onChange} clearable />)
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onChange).toHaveBeenCalledWith('')
  })

  it('empty state shows when nothing matches', async () => {
    const user = userEvent.setup()
    render(<SingleDemo />)
    await user.click(screen.getByRole('combobox'))
    const search = await screen.findByRole('combobox', { name: 'Search options' })
    await user.type(search, 'zzz')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('delegates filtering to onSearchChange in async mode', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    render(
      <SingleDemo
        options={options.filter((option) => option.value === 'llama')}
        onSearchChange={onSearchChange}
        loading
      />,
    )
    await user.click(screen.getByRole('combobox'))
    const search = await screen.findByRole('combobox', { name: 'Search options' })
    await user.type(search, 'l')
    expect(onSearchChange).toHaveBeenLastCalledWith('l')
    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  it('shows gradient edge fades only when the list can scroll in that direction', async () => {
    const user = userEvent.setup()
    render(<SingleDemo />)
    await user.click(screen.getByRole('combobox'))
    const listbox = await screen.findByRole('listbox')
    let scrollTop = 0
    Object.defineProperty(listbox, 'scrollTop', {
      configurable: true,
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value
      },
    })
    Object.defineProperty(listbox, 'clientHeight', { configurable: true, value: 100 })
    Object.defineProperty(listbox, 'scrollHeight', { configurable: true, value: 300 })
    fireEvent.scroll(listbox)
    expect(document.querySelector('[data-as="scroll-fade-top"]')).toBeNull()
    expect(document.querySelector('[data-as="scroll-fade-bottom"]')).toBeTruthy()
    scrollTop = 80
    fireEvent.scroll(listbox)
    expect(document.querySelector('[data-as="scroll-fade-top"]')).toBeTruthy()
    expect(document.querySelector('[data-as="scroll-fade-bottom"]')).toBeTruthy()
    scrollTop = 200
    fireEvent.scroll(listbox)
    expect(document.querySelector('[data-as="scroll-fade-top"]')).toBeTruthy()
    expect(document.querySelector('[data-as="scroll-fade-bottom"]')).toBeNull()
    Object.defineProperty(listbox, 'scrollHeight', { configurable: true, value: 100 })
    scrollTop = 0
    fireEvent.scroll(listbox)
    expect(document.querySelector('[data-as="scroll-fade-top"]')).toBeNull()
    expect(document.querySelector('[data-as="scroll-fade-bottom"]')).toBeNull()
  })

  it('open state has no axe violations', async () => {
    const user = userEvent.setup()
    render(<SingleDemo />)
    await user.click(screen.getByRole('combobox'))
    await screen.findByRole('listbox')
    // The panel portals to document.body — scanning `container` would
    // pass vacuously without ever seeing the open listbox.
    expect(await axe(document.body)).toHaveNoViolations()
  })
})


const visualOptions: ComboboxOption[] = [
  { value: 'card', label: 'Card', description: 'Wide surface', preview: <span data-testid="preview-card" />, triggerPreview: <span data-testid="trigger-card" /> },
  { value: 'edge', label: 'Edge', description: 'Docked knob', preview: <span data-testid="preview-edge" /> },
  { value: 'dot', label: 'Dot', description: 'Small floating dot', preview: <span data-testid="preview-dot" /> },
  { value: 'hidden', label: 'Unavailable', disabled: true, preview: <span data-testid="preview-hidden" /> },
]

function VisualDemo(props: Partial<React.ComponentProps<typeof Combobox>>) {
  const [value, setValue] = React.useState('')
  return (
    <Combobox
      options={visualOptions}
      value={value}
      onChange={setValue}
      label="HUD style"
      layout="grid"
      gridColumns={2}
      hideSearch
      {...props}
    />
  )
}

describe('Combobox visual grid', () => {
  it('renders previews in a grid and shows the selected preview in the trigger', async () => {
    const user = userEvent.setup()
    render(<VisualDemo />)
    expect(document.querySelector('[data-as="combobox-trigger-preview"]')).toBeNull()
    await user.click(screen.getByRole('combobox'))
    const listbox = await screen.findByRole('listbox')
    expect(listbox.style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))')
    expect(listbox.className).toContain('max-h-[min(60vh,30rem)]')
    expect(document.querySelectorAll('[data-as="combobox-option-preview"]')).toHaveLength(4)
    await user.click(screen.getByRole('option', { name: /Card/ }))
    expect(screen.getByRole('combobox')).toHaveTextContent('Card')
    expect(
      document.querySelector('[data-as="combobox-trigger-preview"]'),
    ).toContainElement(screen.getByTestId('trigger-card'))
    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: /Dot/ }))
    expect(
      document.querySelector('[data-as="combobox-trigger-preview"]'),
    ).toContainElement(screen.getByTestId('preview-dot'))
  })

  it('supports hideSearch with focus on the listbox and 2-D arrow navigation', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Combobox
        options={visualOptions}
        value=""
        onChange={onChange}
        label="HUD style"
        layout="grid"
        gridColumns={2}
        hideSearch
      />,
    )
    const trigger = screen.getByRole('combobox')
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    const listbox = await screen.findByRole('listbox')
    expect(screen.queryByRole('combobox', { name: 'Search options' })).not.toBeInTheDocument()
    expect(listbox).toHaveFocus()
    expect(listbox).toHaveAttribute(
      'aria-activedescendant',
      expect.stringContaining('-opt-0'),
    )
    await user.keyboard('{ArrowRight}')
    expect(listbox).toHaveAttribute(
      'aria-activedescendant',
      expect.stringContaining('-opt-1'),
    )
    await user.keyboard('{ArrowLeft}{ArrowDown}')
    expect(listbox).toHaveAttribute(
      'aria-activedescendant',
      expect.stringContaining('-opt-2'),
    )
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith('dot')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('grid with hideSearch is axe-clean while open', async () => {
    const user = userEvent.setup()
    render(<VisualDemo />)
    await user.click(screen.getByRole('combobox'))
    await screen.findByRole('listbox')
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
  })
})

describe('ComboboxMulti', () => {
  it('toggles options without closing and updates the trigger summary', async () => {
    const user = userEvent.setup()
    render(<MultiDemo />)
    await user.click(screen.getByRole('combobox'))
    await screen.findByRole('listbox')
    await user.click(screen.getByRole('option', { name: /GPT-5/ }))
    expect(screen.getByRole('option', { name: /GPT-5/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await user.click(screen.getByRole('option', { name: /Llama 4/ }))
    expect(screen.getByRole('combobox', { name: 'Models' })).toHaveTextContent(/GPT-5, Llama 4/)
  })

  it('toggles via keyboard without closing the listbox', async () => {
    const user = userEvent.setup()
    render(<MultiDemo />)
    const trigger = screen.getByRole('combobox')
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    const search = await screen.findByRole('combobox', { name: 'Search options' })
    expect(search).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Enter}')
    expect(screen.getByRole('option', { name: /GPT-5/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('keyboard selection skips disabled options', async () => {
    const user = userEvent.setup()
    render(
      <ComboboxMulti
        options={[
          { value: 'a', label: 'Alpha', disabled: true },
          { value: 'b', label: 'Beta' },
        ]}
        value={[]}
        onChange={() => {}}
      />,
    )
    const trigger = screen.getByRole('combobox')
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    const search = await screen.findByRole('combobox', { name: 'Search options' })
    expect(search).toHaveAttribute(
      'aria-activedescendant',
      expect.stringContaining('-opt-1'),
    )
  })


  it('supports hideLabel with the label kept as the accessible name', () => {
    render(<MultiDemo hideLabel />)
    expect(screen.queryByText('Models')).not.toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Models' })).toBeInTheDocument()
  })

  it('open state has no axe violations', async () => {
    const user = userEvent.setup()
    render(<MultiDemo />)
    await user.click(screen.getByRole('combobox'))
    await screen.findByRole('listbox')
    // Portaled panel — scan document.body, not `container` (see SingleDemo).
    // `region` is a page-level rule (landmarks are the app's chrome, not a
    // portaled picker's) — disabled for this component-level scan.
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})

describe('allowCreate', () => {
  const opts = [
    { value: 'python', label: 'Python' },
    { value: 'sql', label: 'SQL' },
  ]

  it('single: offers the term as "Add …" when nothing matches, picks it', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Combobox options={opts} value="" onChange={onChange} allowCreate />)
    await user.click(screen.getByRole('combobox'))
    await user.type(await screen.findByRole('combobox', { name: 'Search options' }), 'rust')
    const row = await screen.findByRole('option', { name: 'Add "rust"' })
    await user.click(row)
    expect(onChange).toHaveBeenCalledWith('rust')
  })

  it('single: no create row when the term matches an option', async () => {
    const user = userEvent.setup()
    render(<Combobox options={opts} value="" onChange={() => {}} allowCreate />)
    await user.click(screen.getByRole('combobox'))
    await user.type(await screen.findByRole('combobox', { name: 'Search options' }), 'python')
    expect(screen.queryByRole('option', { name: /Add/ })).not.toBeInTheDocument()
  })

  it('single: custom createLabel is used', async () => {
    const user = userEvent.setup()
    render(
      <Combobox
        options={opts}
        value=""
        onChange={() => {}}
        allowCreate
        createLabel={(term) => `Add skill "${term}"`}
      />,
    )
    await user.click(screen.getByRole('combobox'))
    await user.type(await screen.findByRole('combobox', { name: 'Search options' }), 'rust')
    expect(await screen.findByRole('option', { name: 'Add skill "rust"' })).toBeInTheDocument()
  })

  it('multi: picking the create row appends the term to the value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ComboboxMulti options={opts} value={['python']} onChange={onChange} allowCreate />,
    )
    await user.click(screen.getByRole('combobox'))
    await user.type(await screen.findByRole('combobox', { name: 'Search options' }), 'rust')
    await user.click(await screen.findByRole('option', { name: 'Add "rust"' }))
    expect(onChange).toHaveBeenCalledWith(['python', 'rust'])
  })

  it('multi: keyboard Enter picks the create row', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ComboboxMulti options={opts} value={[]} onChange={onChange} allowCreate />)
    await user.click(screen.getByRole('combobox'))
    await user.type(await screen.findByRole('combobox', { name: 'Search options' }), 'rust')
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith(['rust'])
  })
})

describe('option ariaLabel', () => {
  const localeOptions: ComboboxOption[] = [
    {
      value: 'el',
      label: '🇬🇷 Ελληνικά',
      description: 'Greek',
      ariaLabel: 'Greek — Ελληνικά',
    },
    { value: 'en', label: '🇬🇧 English', ariaLabel: 'English' },
  ]

  it('sets the row accessible name and the selected-trigger name', async () => {
    const user = userEvent.setup()
    function LocaleDemo() {
      const [value, setValue] = React.useState('')
      return (
        <Combobox
          options={localeOptions}
          value={value}
          onChange={setValue}
          label="Language"
        />
      )
    }
    render(<LocaleDemo />)
    expect(screen.getByRole('combobox', { name: 'Language' })).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Language' }))
    const greek = await screen.findByRole('option', { name: 'Greek — Ελληνικά' })
    expect(greek).toHaveAttribute('aria-label', 'Greek — Ελληνικά')
    expect(greek).toHaveTextContent('🇬🇷 Ελληνικά')

    await user.click(greek)
    expect(
      screen.getByRole('combobox', { name: 'Greek — Ελληνικά' }),
    ).toBeInTheDocument()
  })

  it('leaves names from label and text when ariaLabel is absent', async () => {
    const user = userEvent.setup()
    render(<Combobox options={options} value="claude" onChange={() => {}} label="Model" />)
    expect(screen.getByRole('combobox', { name: 'Model' })).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Model' }))
    expect(await screen.findByRole('option', { name: /Claude/ })).not.toHaveAttribute(
      'aria-label',
    )
  })
})
