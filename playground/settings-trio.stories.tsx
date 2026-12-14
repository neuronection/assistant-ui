import { useState } from 'react'
import { ArrowLeft, Cpu, KeyRound, ListChecks, Server } from 'lucide-react'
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
  { id: 'providers', label: 'Providers', description: 'AI endpoints', icon: Server },
  { id: 'models', label: 'Models', icon: Cpu },
  { id: 'tasks', label: 'Tasks', icon: ListChecks },
]

export const SettingsShellStory = () => {
  const [active, setActive] = useState('providers')
  return (
    <SettingsShell
      nav={nav}
      active={active}
      onNavigate={setActive}
      header={{ icon: KeyRound, title: 'Settings' }}
    >
      <p style={{ fontSize: 14 }}>Section: {active}</p>
    </SettingsShell>
  )
}

export const SettingsShellNarrowStory = () => {
  const [active, setActive] = useState('providers')
  return (
    <div style={{ width: 420 }}>
      <SettingsShell
        nav={nav}
        active={active}
        onNavigate={setActive}
        header={{ icon: KeyRound, title: 'Settings' }}
      >
        <p style={{ fontSize: 14 }}>Section: {active}</p>
      </SettingsShell>
    </div>
  )
}

const groupedNav: SettingsNavItem[] = [
  { id: 'account', label: 'Account', section: 'Personal' },
  { id: 'radar', label: 'Job radar', description: 'Saved search + digest', section: 'Personal' },
  { id: 'notifications', label: 'Notifications', section: 'Personal' },
  { id: 'ai', label: 'AI Configuration', section: 'AI & tools' },
  { id: 'tools', label: 'Tools', section: 'AI & tools' },
  { id: 'automations', label: 'Automations', section: 'Automation' },
  { id: 'users', label: 'Users', section: 'Administration' },
  { id: 'audit', label: 'AI Audit', section: 'Administration' },
]

export const SettingsShellGroupedStory = () => {
  const [active, setActive] = useState('account')
  return (
    <SettingsShell
      nav={groupedNav}
      active={active}
      onNavigate={setActive}
      header={{ icon: KeyRound, title: 'Settings' }}
      navAriaLabel="Administration sections"
    >
      <p style={{ fontSize: 14 }}>Section: {active}</p>
    </SettingsShell>
  )
}

export const SettingsShellGroupedNarrowStory = () => {
  const [active, setActive] = useState('account')
  return (
    <div style={{ width: 420 }}>
      <SettingsShell
        nav={groupedNav}
        active={active}
        onNavigate={setActive}
        header={{ icon: KeyRound, title: 'Settings' }}
      >
        <p style={{ fontSize: 14 }}>Section: {active}</p>
      </SettingsShell>
    </div>
  )
}

export const SettingsShellBackStory = () => {
  const [active, setActive] = useState('providers')
  return (
    <SettingsShell
      nav={groupedNav}
      active={active}
      onNavigate={setActive}
      header={{ icon: KeyRound, title: 'Settings' }}
      back={{ label: 'Back to app', onBack: () => {}, icon: ArrowLeft }}
    >
      <p style={{ fontSize: 14 }}>Section: {active}</p>
    </SettingsShell>
  )
}

export const SettingsShellBackNarrowStory = () => {
  const [active, setActive] = useState('providers')
  return (
    <div style={{ width: 420 }}>
      <SettingsShell
        nav={groupedNav}
        active={active}
        onNavigate={setActive}
        header={{ icon: KeyRound, title: 'Settings' }}
        back={{ label: 'Back to app', onBack: () => {} }}
      >
        <p style={{ fontSize: 14 }}>Section: {active}</p>
      </SettingsShell>
    </div>
  )
}

export const SettingsShellBackDarkRtlStory = () => {
  const [active, setActive] = useState('account')
  return (
    <div dir="rtl" className="dark">
      <SettingsShell
        nav={groupedNav}
        active={active}
        onNavigate={setActive}
        header={{ icon: KeyRound, title: 'الإعدادات' }}
        back={{ label: 'العودة إلى التطبيق', onBack: () => {} }}
        navAriaLabel="أقسام الإدارة"
      >
        <p style={{ fontSize: 14 }}>Section: {active}</p>
      </SettingsShell>
    </div>
  )
}

export const SettingsShellRtlStory = () => {
  const [active, setActive] = useState('providers')
  return (
    <div dir="rtl">
      <SettingsShell
        nav={groupedNav}
        active={active}
        onNavigate={setActive}
        header={{ icon: KeyRound, title: 'الإعدادات' }}
        navAriaLabel="أقسام الإدارة"
      >
        <p style={{ fontSize: 14 }}>Section: {active}</p>
      </SettingsShell>
    </div>
  )
}

export const ProviderFormStory = () => {
  const [name, setName] = useState('OpenRouter')
  const [baseUrl, setBaseUrl] = useState('https://openrouter.ai/v1')
  const [apiKey, setApiKey] = useState('')
  return (
    <div style={{ maxWidth: 420 }}>
      <ProviderForm
        name={name}
        onNameChange={setName}
        baseUrl={baseUrl}
        onBaseUrlChange={setBaseUrl}
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        apiKeyHelp="Stored in the system keyring — never rendered back"
        hasStoredKey
      />
    </div>
  )
}

export const ProviderFormPresetsStory = () => {
  const [presetKey, setPresetKey] = useState('openai')
  const [name, setName] = useState('OpenAI')
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1')
  const [apiKey, setApiKey] = useState('')
  const [local, setLocal] = useState(false)
  const [country, setCountry] = useState('')
  const presets = [
    { key: 'openai', name: 'OpenAI' },
    { key: 'openrouter', name: 'OpenRouter' },
    { key: 'ollama', name: 'Ollama (local)', local: true },
    { key: 'lm_studio', name: 'LM Studio (local)', local: true },
  ]
  return (
    <div style={{ maxWidth: 420 }}>
      <ProviderForm
        presets={presets}
        presetKey={presetKey}
        onPresetChange={(key) => {
          setPresetKey(key)
          const preset = presets.find((entry) => entry.key === key)
          setName(preset ? preset.name : '')
          setBaseUrl(preset ? (key === 'openai' ? 'https://api.openai.com/v1' : key === 'openrouter' ? 'https://openrouter.ai/v1' : key === 'ollama' ? 'http://localhost:11434/v1' : 'http://localhost:1234/v1') : '')
          setLocal(preset?.local ?? false)
        }}
        name={name}
        onNameChange={setName}
        baseUrl={baseUrl}
        onBaseUrlChange={setBaseUrl}
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        showLocationKind
        locationKind={local ? 'local' : 'cloud'}
        onLocationKindChange={(kind) => setLocal(kind === 'local')}
        showCountry
        country={country}
        onCountryChange={setCountry}
        countryOptions={[
          { value: 'AT', label: '🇦🇹 Austria' },
          { value: 'DE', label: '🇩🇪 Germany' },
          { value: 'US', label: '🇺🇸 United States' },
        ]}
        apiKeyHelp="Stored in the system keyring — never rendered back"
      />
    </div>
  )
}

export const ConnectionTestRowStory = () => {
  const [status, setStatus] = useState<ConnectionTestStatus>('idle')
  const test = () => {
    setStatus('testing')
    setTimeout(() => setStatus(Math.random() > 0.3 ? 'ok' : 'fail'), 800)
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420 }}>
      <ConnectionTestRow status={status} onTest={test} latencyMs={240} />
      <ConnectionTestRow status="ok" latencyMs={312} />
      <ConnectionTestRow status="fail" errorMessage="401 unauthorized" onTest={test} />
      <ConnectionTestRow
        variant="inline"
        status="ok"
        latencyMs={95}
        meta="4 models"
        onTest={test}
      />
    </div>
  )
}
