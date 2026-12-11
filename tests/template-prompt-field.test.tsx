import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  TemplatePromptField,
  type TemplateVariable,
} from '../src/components/template-prompt-field'

const variables: TemplateVariable[] = [
  { key: 'user.first_name', label: 'First name' },
  { key: 'now' },
  { key: 'locale', description: 'Interface locale' },
]

function Harness({
  initial = '',
  ...props
}: Partial<React.ComponentProps<typeof TemplatePromptField>> & {
  initial?: string
}) {
  const [value, setValue] = React.useState(initial)
  return (
    <TemplatePromptField
      value={value}
      onChange={setValue}
      variables={variables}
      {...props}
    />
  )
}

describe('TemplatePromptField', () => {
  it('renders the label, hint, counter and variable chips', () => {
    render(<TemplatePromptField value="Hello" onChange={vi.fn()} variables={variables} />)
    expect(screen.getByRole('textbox', { name: 'Instructions' })).toHaveValue('Hello')
    expect(
      screen.getByText(/Plain text\. Variables resolve at send time/),
    ).toBeInTheDocument()
    expect(screen.getByText('5 / 8192 bytes')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Variables' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Insert {{user.first_name}}' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Insert {{now}}' })).toBeInTheDocument()
  })

  it('reports controlled changes as the user types', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    function SpyHarness() {
      const [value, setValue] = React.useState('')
      return (
        <TemplatePromptField
          value={value}
          onChange={(next) => {
            setValue(next)
            onChange(next)
          }}
          variables={variables}
        />
      )
    }
    render(<SpyHarness />)
    await user.type(screen.getByRole('textbox', { name: 'Instructions' }), 'Be kind')
    expect(onChange).toHaveBeenCalledTimes(7)
    expect(onChange).toHaveBeenLastCalledWith('Be kind')
  })

  it('inserts a variable at the caret and returns focus to the textarea', async () => {
    const user = userEvent.setup()
    render(<Harness initial="Hello world" />)
    const textarea = screen.getByRole('textbox', {
      name: 'Instructions',
    }) as HTMLTextAreaElement
    textarea.setSelectionRange(6, 6)
    fireEvent.select(textarea)
    await user.click(
      screen.getByRole('button', { name: 'Insert {{user.first_name}}' }),
    )
    expect(textarea).toHaveValue('Hello {{user.first_name}}world')
    expect(textarea).toHaveFocus()
  })

  it('inserts from a keyboard-activated chip and restores the caret', async () => {
    const user = userEvent.setup()
    render(<Harness initial="Hi " />)
    const textarea = screen.getByRole('textbox', {
      name: 'Instructions',
    }) as HTMLTextAreaElement
    textarea.focus()
    textarea.setSelectionRange(3, 3)
    fireEvent.select(textarea)
    await user.tab()
    expect(
      screen.getByRole('button', { name: 'Insert {{user.first_name}}' }),
    ).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(textarea).toHaveValue('Hi {{user.first_name}}')
    expect(textarea).toHaveFocus()
  })

  it('names unknown tokens and template blocks and marks the field invalid', () => {
    render(
      <TemplatePromptField
        value="Hello {{nope}} and {% if x %}?"
        onChange={vi.fn()}
        variables={variables}
      />,
    )
    const textarea = screen.getByRole('textbox', { name: 'Instructions' })
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(/Unknown variable/)
    expect(alert).toHaveTextContent('nope')
    expect(alert).toHaveTextContent('Unsupported or unclosed template syntax')
  })

  it('does not report an allowed token', () => {
    render(
      <TemplatePromptField
        value="Hi {{user.first_name}}"
        onChange={vi.fn()}
        variables={variables}
      />,
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('rejects unclosed openers and delimiter injection instead of parsing a second language', () => {
    const cases = [
      'Hello {{ user.first_name',
      'Hello {% if user',
      'Hello {# note',
      'Hello {{user.first_name}} {{',
      'Hello {{{{user.first_name}}',
      'Hello {{ 1 + 2 }}',
    ]
    const { rerender } = render(
      <TemplatePromptField value={cases[0]!} onChange={vi.fn()} variables={variables} />,
    )
    for (const value of cases) {
      rerender(
        <TemplatePromptField value={value} onChange={vi.fn()} variables={variables} />,
      )
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Unsupported or unclosed template syntax',
      )
    }
  })

  it('flags more than 100 substitutions', () => {
    render(
      <TemplatePromptField
        value={'{{now}}'.repeat(101)}
        onChange={vi.fn()}
        variables={[{ key: 'now' }]}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'At most 100 variable substitutions are allowed.',
    )
  })

  it('counts UTF-8 bytes and flags a multibyte template over the hard cap', () => {
    render(
      <TemplatePromptField
        value={'😀'.repeat(3000)}
        onChange={vi.fn()}
        variables={variables}
      />,
    )
    expect(screen.getByText('12000 / 8192 bytes')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('The limit is 8192 bytes.')
    expect(screen.getByRole('textbox', { name: 'Instructions' })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('uses bytes at a multibyte boundary and warns above the soft byte cap', () => {
    const { rerender } = render(
      <TemplatePromptField value="é€" onChange={vi.fn()} maxLength={5} />,
    )
    expect(screen.getByText('5 / 5 bytes')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    rerender(<TemplatePromptField value="é€a" onChange={vi.fn()} maxLength={5} />)
    expect(screen.getByText('6 / 5 bytes')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('The limit is 5 bytes.')

    rerender(
      <TemplatePromptField
        value={'😀'.repeat(1001)}
        onChange={vi.fn()}
        maxLength={8192}
        softMax={4000}
      />,
    )
    expect(
      screen.getByText('This is longer than the recommended 4000 bytes.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('rejects an unpaired surrogate', () => {
    render(
      <TemplatePromptField value={'A\ud800B'} onChange={vi.fn()} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The text contains an unpaired surrogate',
    )
  })

  it('shows the soft warning and the hard budget', () => {
    const { rerender } = render(
      <TemplatePromptField
        value="123456"
        onChange={vi.fn()}
        maxLength={8000}
        softMax={5}
      />,
    )
    expect(
      screen.getByText('This is longer than the recommended 5 bytes.'),
    ).toBeInTheDocument()

    rerender(
      <TemplatePromptField value="123456789012" onChange={vi.fn()} maxLength={10} />,
    )
    expect(screen.getByText('12 / 10 bytes')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('The limit is 10 bytes.')
    expect(screen.getByRole('textbox', { name: 'Instructions' })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('renders the preview slot as a named region', () => {
    render(
      <TemplatePromptField
        value="Hello"
        onChange={vi.fn()}
        preview={<p>Hello Ada</p>}
      />,
    )
    const preview = screen.getByRole('region', { name: 'Preview' })
    expect(preview).toHaveTextContent('Hello Ada')
  })

  it('never renders the value as raw HTML', () => {
    const html = '<img src="x" onerror="alert(1)">'
    const { container } = render(
      <TemplatePromptField value={html} onChange={vi.fn()} />,
    )
    expect(screen.getByRole('textbox', { name: 'Instructions' })).toHaveValue(html)
    expect(container.querySelector('img')).toBeNull()
  })

  it('surfaces an external error as an alert and links it as a description', () => {
    render(
      <TemplatePromptField
        value="Hello"
        onChange={vi.fn()}
        error="Instructions are too long."
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Instructions are too long.')
    const textarea = screen.getByRole('textbox', { name: 'Instructions' })
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea.getAttribute('aria-describedby')).toContain('-error')
  })

  it('merges custom labels and supports a custom label/placeholder', () => {
    render(
      <TemplatePromptField
        value=""
        onChange={vi.fn()}
        label="System prompt"
        hint="Host hint"
        variables={variables}
        labels={{
          placeholder: 'Type here',
          variablesLabel: 'Insert a value',
          byteCount: (bytes, max) => `${bytes} of ${max}`,
        }}
      />,
    )
    expect(screen.getByRole('textbox', { name: 'System prompt' })).toHaveAttribute(
      'placeholder',
      'Type here',
    )
    expect(screen.getByText('Host hint')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Insert a value' })).toBeInTheDocument()
    expect(screen.getByText('0 of 8192')).toBeInTheDocument()
  })

  it('renders the empty variables state', () => {
    render(<TemplatePromptField value="" onChange={vi.fn()} variables={[]} />)
    expect(screen.getByText('No variables are available.')).toBeInTheDocument()
  })

  it('disables the field and chips', () => {
    render(
      <TemplatePromptField
        value="Hello"
        onChange={vi.fn()}
        variables={variables}
        disabled
      />,
    )
    expect(screen.getByRole('textbox', { name: 'Instructions' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Insert {{now}}' })).toBeDisabled()
  })

  it('is axe-clean in default, over-limit, unknown-token and RTL states', async () => {
    const { container, unmount } = render(<Harness initial="Hi {{user.first_name}}" />)
    expect(
      await axe(container, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
    unmount()

    const over = render(<TemplatePromptField value="123456789012" onChange={vi.fn()} maxLength={10} />)
    expect(
      await axe(over.container, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
    over.unmount()

    const unknown = render(
      <TemplatePromptField value="Hi {{nope}}" onChange={vi.fn()} variables={variables} />,
    )
    expect(
      await axe(unknown.container, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
    unknown.unmount()

    const rtl = render(
      <div dir="rtl">
        <TemplatePromptField
          value="Hi {{user.first_name}}"
          onChange={vi.fn()}
          variables={variables}
          preview={<p>مرحبا</p>}
        />
      </div>,
    )
    expect(
      await axe(rtl.container, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
  })
})
