import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import { localeLabel } from '../src/lib/languages'
import {
  PersonaLocalesEditor,
  type PersonaLocaleRow,
} from '../src/components/persona-locales'

const rows: PersonaLocaleRow[] = [
  {
    locale: 'en',
    name: 'Coach',
    description: 'Source description',
    languageNotes: 'Source notes',
    source: 'source',
    status: 'needs-review',
    removable: false,
  },
  {
    locale: 'el',
    name: 'Προπονητής',
    source: 'authored',
    status: 'needs-review',
    removable: true,
  },
  {
    locale: 'de',
    name: 'Trainer',
    source: 'machine',
    status: 'published',
  },
  {
    locale: 'fr',
    name: 'Entraîneur',
    status: 'needs-review',
  },
  {
    locale: 'es',
    name: '',
    description: '',
    languageNotes: '',
  },
]

function display(code: string) {
  const label = localeLabel(code)
  return {
    endonym: label?.nativeName ?? code,
    code: label?.code ?? code,
  }
}

function optionName(code: string, badge?: string) {
  const value = display(code)
  return badge
    ? `${value.endonym} (${value.code}) — ${badge}`
    : `${value.endonym} (${value.code})`
}

function renderEditor(
  props: Partial<React.ComponentProps<typeof PersonaLocalesEditor>> = {},
) {
  const onChange = vi.fn()
  const onActiveLocaleChange = vi.fn()
  const result = render(
    <PersonaLocalesEditor
      locales={rows}
      activeLocale="en"
      onActiveLocaleChange={onActiveLocaleChange}
      sourceLocale="en"
      sourceLocaleOptions={undefined}
      onChange={onChange}
      labels={{ sourceLanguageDisabledHint: 'Source language unavailable.' }}
      {...props}
    />,
  )
  return { ...result, onChange, onActiveLocaleChange }
}

describe('PersonaLocalesEditor', () => {
  it('shows the active locale endonym, ltr code and source badge precedence', async () => {
    const user = userEvent.setup()
    const { container, onActiveLocaleChange } = renderEditor()
    const trigger = screen.getByRole('button', {
      name: `Locale: ${optionName('en', 'Source')}`,
    })
    expect(trigger).toHaveTextContent(display('en').endonym)
    const code = within(trigger).getByText('en')
    expect(code).toHaveAttribute('dir', 'ltr')
    expect(trigger.querySelector('bdi')).toHaveTextContent(display('en').endonym)
    expect(trigger).toHaveTextContent('Source')

    await user.click(trigger)
    const menu = await screen.findByRole('menu')
    expect(
      within(menu).getByRole('menuitemradio', {
        name: optionName('en', 'Source'),
      }),
    ).toHaveAttribute('aria-checked', 'true')
    expect(
      within(menu).getByRole('menuitemradio', {
        name: optionName('el', 'Authored'),
      }),
    ).toBeInTheDocument()
    expect(
      within(menu).getByRole('menuitemradio', {
        name: optionName('de', 'Machine'),
      }),
    ).toBeInTheDocument()
    expect(
      within(menu).getByRole('menuitemradio', {
        name: optionName('fr', 'Needs review'),
      }),
    ).toBeInTheDocument()
    expect(
      within(menu).getByRole('menuitemradio', {
        name: optionName('es', 'Not localized'),
      }),
    ).toBeInTheDocument()

    await user.click(
      within(menu).getByRole('menuitemradio', {
        name: optionName('el', 'Authored'),
      }),
    )
    expect(onActiveLocaleChange).toHaveBeenCalledWith('el')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(await axe(container)).toHaveNoViolations()
  })

  it('supports keyboard menu selection, Escape and focus return', async () => {
    const user = userEvent.setup()
    const { onActiveLocaleChange } = renderEditor()
    const trigger = screen.getByRole('button', { name: /^Locale:/ })
    trigger.focus()
    await user.keyboard('{Enter}')
    const menu = await screen.findByRole('menu')
    expect(menu).toBeInTheDocument()
    const elItem = within(menu).getByRole('menuitemradio', {
      name: optionName('el', 'Authored'),
    })
    elItem.focus()
    await user.keyboard('{Enter}')
    expect(onActiveLocaleChange).toHaveBeenCalledWith('el')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('edits active locale fields with limits, errors and source fallback placeholders', () => {
    const { onChange, unmount } = renderEditor({
      activeLocale: 'el',
    })
    const name = screen.getByLabelText('Name')
    expect(name).toHaveAttribute('placeholder', 'Source: Coach')
    expect(name).toHaveAttribute('maxLength', '40')
    expect(screen.getByLabelText('Description')).toHaveAttribute('maxLength', '120')
    expect(screen.getByLabelText('Language notes')).toHaveAttribute(
      'maxLength',
      '500',
    )
    expect(screen.getByLabelText('Description')).toHaveAttribute(
      'placeholder',
      'Source: Source description',
    )
    fireEvent.change(name, { target: { value: 'Νέο' } })
    expect(onChange).toHaveBeenCalledWith('el', { name: 'Νέο' })
    fireEvent.change(screen.getByLabelText('Language notes'), {
      target: { value: 'Notes' },
    })
    expect(onChange).toHaveBeenCalledWith('el', { languageNotes: 'Notes' })
    unmount()

    renderEditor({
      activeLocale: 'el',
      locales: rows.map((row) =>
        row.locale === 'el'
          ? {
              ...row,
              name: 'x'.repeat(41),
              description: 'y'.repeat(121),
              languageNotes: 'z'.repeat(501),
            }
          : row,
      ),
    })
    expect(screen.getAllByRole('alert').map((node) => node.textContent)).toEqual([
      'Name must be 40 characters or fewer.',
      'Description must be 120 characters or fewer.',
      'Language notes must be 500 characters or fewer.',
    ])
  })

  it('adds and removes locales according to the host-controlled removable flag', async () => {
    const user = userEvent.setup()
    const onAddLocale = vi.fn()
    const onRemoveLocale = vi.fn()
    const { rerender } = renderEditor({
      availableLocales: ['it', 'pt'],
      onAddLocale,
      onRemoveLocale,
    })
    expect(
      screen.queryByRole('button', { name: /Remove English/ }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('combobox', { name: /Add locale/ }))
    await screen.findByRole('listbox')
    await user.click(screen.getByRole('option', { name: /italiano/i }))
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(onAddLocale).toHaveBeenCalledWith('it')

    rerender(
      <PersonaLocalesEditor
        locales={rows}
        activeLocale="el"
        onActiveLocaleChange={vi.fn()}
        sourceLocale="en"
        onChange={vi.fn()}
        onRemoveLocale={onRemoveLocale}
      />,
    )
    await user.click(
      screen.getByRole('button', { name: /Remove Ελληνικά/ }),
    )
    expect(onRemoveLocale).toHaveBeenCalledWith('el')
  })

  it('handles source language selection and disables it without a handler', async () => {
    const user = userEvent.setup()
    const onSourceLocaleChange = vi.fn()
    const { unmount } = renderEditor()
    const disabledCombobox = screen.getByRole('combobox')
    expect(disabledCombobox).toBeDisabled()
    expect(screen.getByText('Source language unavailable.')).toBeInTheDocument()
    unmount()

    renderEditor({ onSourceLocaleChange })
    const combobox = screen.getByRole('combobox')
    expect(combobox).not.toBeDisabled()
    await user.click(combobox)
    await screen.findByRole('listbox')
    await user.click(screen.getByRole('option', { name: /Ελληνικά/ }))
    expect(onSourceLocaleChange).toHaveBeenCalledWith('el')
  })

  it('renders AI generate state, generation errors and disabled reasons', async () => {
    const user = userEvent.setup()
    const generateAction = vi.fn()
    const { rerender } = renderEditor({
      activeLocale: 'el',
      generateAction,
    })
    const generate = screen.getByRole('button', {
      name: `Generate ${display('el').endonym} with AI`,
    })
    expect(generate).not.toBeDisabled()
    await user.click(generate)
    expect(generateAction).toHaveBeenCalledWith('el')
    rerender(
      <PersonaLocalesEditor
        locales={rows}
        activeLocale="el"
        onActiveLocaleChange={vi.fn()}
        sourceLocale="en"
        onChange={vi.fn()}
        generateAction={generateAction}
        generatingLocale="el"
        generationErrors={{ el: 'Generation failed.' }}
        generateDisabledReason="Daily limit reached."
      />,
    )
    expect(screen.getByRole('button', { name: /with AI/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /with AI/ })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(screen.getByText('Generation failed.')).toBeInTheDocument()
    expect(screen.getByText('Daily limit reached.')).toBeInTheDocument()
  })

  it('handles a long endonym/tag without overflow and keeps the code ltr', async () => {
    const { container } = render(
      <PersonaLocalesEditor
        locales={[
          {
            locale: 'very-long-endonym-locale-code',
            name: 'A long localized name for a narrow panel',
            source: 'authored',
          },
        ]}
        activeLocale="very-long-endonym-locale-code"
        onActiveLocaleChange={vi.fn()}
        onChange={vi.fn()}
      />,
    )
    const trigger = screen.getByRole('button', { name: /^Locale:/ })
    expect(trigger.className).toContain('max-w-full')
    expect(trigger.querySelector('span[dir="ltr"]')).toHaveTextContent(
      'very-long-endonym-locale-code',
    )
    expect(trigger.querySelector('bdi')?.className).toContain('truncate')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('supports read-only, RTL, long locale tags and is axe-clean', async () => {
    const { container, unmount } = render(
      <div dir="rtl">
        <PersonaLocalesEditor
          locales={[
            {
              locale: 'zh-Hans',
              name: '教练',
              description: '描述',
              languageNotes: '备注',
              source: 'authored',
            },
          ]}
          activeLocale="zh-Hans"
          onActiveLocaleChange={vi.fn()}
          onChange={vi.fn()}
          readOnly
        />
      </div>,
    )
    const trigger = screen.getByRole('button', { name: /^Locale:/ })
    expect(trigger).toBeDisabled()
    expect(within(trigger).getByText('zh-Hans')).toHaveAttribute('dir', 'ltr')
    expect(trigger.querySelector('bdi')).toHaveTextContent('简体中文')
    expect(screen.getByLabelText('Name')).toBeDisabled()
    expect(await axe(container)).toHaveNoViolations()
    unmount()

    const open = renderEditor()
    await userEvent.setup().click(screen.getByRole('button', { name: /^Locale:/ }))
    await screen.findAllByRole('menuitemradio')
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations()
    expect(await axe(open.container)).toHaveNoViolations()
  })
})
