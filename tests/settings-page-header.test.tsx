import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { ShieldCheck } from 'lucide-react'

import { SettingsPageHeader } from '../src/components/settings-page-header'
import { Badge } from '../src/components/badge'
import { Button } from '../src/components/button'

describe('SettingsPageHeader', () => {
  it('renders the title, description, scope label, status and actions', () => {
    render(
      <SettingsPageHeader
        icon={ShieldCheck}
        title="Users"
        description="Manage who can sign in."
        scopeLabel="Instance"
        status={<Badge variant="warning">Read only</Badge>}
        actions={<Button size="sm">Invite</Button>}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument()
    expect(screen.getByText('Manage who can sign in.')).toBeInTheDocument()
    expect(screen.getByText('Instance')).toBeInTheDocument()
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Invite' })).toBeInTheDocument()
  })

  it('omits empty slots', () => {
    render(<SettingsPageHeader title="Audit" />)
    expect(screen.queryByText('Instance')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders under dir=rtl', () => {
    render(
      <div dir="rtl">
        <SettingsPageHeader title="Benutzer" scopeLabel="Instanz" />
      </div>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Benutzer' })).toBeInTheDocument()
    expect(screen.getByText('Instanz')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <SettingsPageHeader
        title="AI configuration"
        description="Shared defaults for every assistant."
        scopeLabel="Instance"
        actions={<Button size="sm">Save</Button>}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
