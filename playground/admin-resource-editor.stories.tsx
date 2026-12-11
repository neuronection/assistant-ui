import { useState } from 'react'
import { AdminResourceEditor } from '../src/components/admin-resource-editor/AdminResourceEditor'
import { Input } from '../src/components/input/Input'
import { SwitchRow } from '../src/components/switch-row/SwitchRow'

export const Card = () => {
  const [name, setName] = useState('Shared chat model')
  const [dirty, setDirty] = useState(false)
  return (
    <AdminResourceEditor
      mode="card"
      title="Task assignment"
      description="Instance defaults apply to every user until overridden."
      dirty={dirty}
      onSave={() => setDirty(false)}
      onCancel={() => setDirty(false)}
    >
      <Input
        label="Name"
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          setDirty(true)
        }}
      />
      <SwitchRow label="Locked" checked={false} onCheckedChange={() => setDirty(true)} />
    </AdminResourceEditor>
  )
}

export const SaveBar = () => {
  const [dirty, setDirty] = useState(true)
  const [saving, setSaving] = useState(false)
  return (
    <AdminResourceEditor
      mode="save-bar"
      title="AI configuration"
      description="Save to make this the instance default."
      dirty={dirty}
      saving={saving}
      onSave={() => {
        setSaving(true)
        setTimeout(() => {
          setSaving(false)
          setDirty(false)
        }, 900)
      }}
      onCancel={() => setDirty(false)}
    >
      <Input
        label="Default chat model"
        defaultValue="llama-3.3-70b"
        onChange={() => setDirty(true)}
      />
    </AdminResourceEditor>
  )
}

export const Instant = () => (
  <AdminResourceEditor mode="instant" title="Live settings" saved>
    <SwitchRow label="Enable web search" checked onCheckedChange={() => undefined} />
  </AdminResourceEditor>
)

export const ValidationAndError = () => (
  <AdminResourceEditor
    mode="card"
    title="Provider"
    description="Fix the highlighted fields and try again."
    dirty
    error="Could not save the provider."
    onRetry={() => undefined}
    validation={<p role="alert">API key is required.</p>}
    onSave={() => undefined}
    onCancel={() => undefined}
  >
    <Input label="Name" defaultValue="OpenRouter" />
  </AdminResourceEditor>
)
