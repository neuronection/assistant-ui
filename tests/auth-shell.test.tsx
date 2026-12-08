import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import { AuthShell, type AuthShellProps } from '../src/components/auth-shell/AuthShell'

const languages = [
  { id: 'en', label: 'English', ariaLabel: 'English' },
  { id: 'el', label: 'Ελληνικά', flag: '🇬🇷', description: 'Greek', ariaLabel: 'Greek — Ελληνικά' },
]

function Demo(props: Partial<AuthShellProps> = {}) {
  return (
    <AuthShell
      appName="Career Assistant"
      tagline="Find the work you love"
      logo={<svg aria-hidden viewBox="0 0 24 24" />}
      language="en"
      onLanguageChange={vi.fn()}
      languages={languages}
      homeHref="https://neuronection.com"
      homeLabel="Neuronection home"
      links={[
        { href: 'https://example.test/docs', label: 'Docs' },
        { href: 'https://example.test/privacy', label: 'Privacy', external: true },
      ]}
      version="1.2.3"
      footerNote="A Neuronection product"
      {...props}
    >
      <div>Sign in content</div>
    </AuthShell>
  )
}

afterEach(() => cleanup())

describe('AuthShell', () => {
  it('renders brand, content, language, home and footer chrome', () => {
    render(<Demo />)
    expect(screen.getByText('Career Assistant')).toBeInTheDocument()
    expect(screen.getByText('Find the work you love')).toBeInTheDocument()
    expect(screen.getByText('Sign in content')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'English' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Neuronection home' })).toHaveAttribute(
      'href',
      'https://neuronection.com',
    )
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute(
      'href',
      'https://example.test/docs',
    )
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('rel', 'noreferrer')
    expect(screen.getByText(/v1\.2\.3/)).toBeInTheDocument()
  })

  it('reports the picked language and shows the faint English description', async () => {
    const onLanguageChange = vi.fn()
    render(<Demo onLanguageChange={onLanguageChange} />)
    await userEvent.setup().click(screen.getByRole('combobox', { name: 'English' }))
    const greek = screen.getByRole('option', { name: 'Greek — Ελληνικά' })
    expect(greek).toHaveTextContent('Ελληνικά')
    expect(greek).toHaveTextContent('Greek')
    await userEvent.setup().click(greek)
    expect(onLanguageChange).toHaveBeenCalledWith('el')
  })

  it('omits the language picker when no controlled language props are given', () => {
    render(<Demo languages={undefined} language={undefined} onLanguageChange={undefined} />)
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('omits footer chrome when none is supplied', () => {
    render(<Demo links={undefined} version={undefined} footerNote={undefined} />)
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })

  it('is axe-clean with the language overlay open', async () => {
    const { container } = render(<Demo />)
    await userEvent.setup().click(screen.getByRole('combobox', { name: 'English' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
