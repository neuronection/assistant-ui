import { ShieldCheck } from 'lucide-react'
import { SettingsPageHeader } from '../src/components/settings-page-header/SettingsPageHeader'
import { Badge } from '../src/components/badge/Badge'
import { Button } from '../src/components/button/Button'

export const Default = () => (
  <SettingsPageHeader
    icon={ShieldCheck}
    title="Users"
    description="Manage who can sign in and what they can reach."
  />
)

export const WithScopeAndActions = () => (
  <SettingsPageHeader
    icon={ShieldCheck}
    title="AI configuration"
    description="Shared defaults inherited by personal settings."
    scopeLabel="Instance"
    status={<Badge variant="warning">Read only</Badge>}
    actions={<Button size="sm">Edit configuration</Button>}
  />
)

export const Personal = () => (
  <SettingsPageHeader
    title="Personal AI"
    description="Your own model choices. Instance defaults stay visible."
    scopeLabel="Personal"
  />
)

export const Rtl = () => (
  <div dir="rtl">
    <SettingsPageHeader
      title="Benutzer"
      description="Verwalten Sie, wer sich anmelden darf."
      scopeLabel="Instanz"
    />
  </div>
)
