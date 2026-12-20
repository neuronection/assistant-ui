import { useState, type ReactNode } from 'react'
import {
  Combobox,
  ComboboxMulti,
  type ComboboxOption,
} from '../src/components/combobox/Combobox'

const models: ComboboxOption[] = [
  { value: 'gpt', label: 'GPT-5', description: 'OpenAI', group: 'Cloud' },
  { value: 'claude', label: 'Claude Opus', description: 'Anthropic', group: 'Cloud' },
  { value: 'gemini', label: 'Gemini Pro', description: 'Google', group: 'Cloud' },
  { value: 'llama', label: 'Llama 4 70B', description: 'Meta', group: 'Local' },
  { value: 'mistral', label: 'Mistral Large', description: 'Mistral AI', group: 'Local' },
  { value: 'broken', label: 'Unavailable model', disabled: true },
]

export const SingleSelect = () => {
  const [value, setValue] = useState('')
  return (
    <div style={{ maxWidth: 360 }}>
      <Combobox
        options={models}
        value={value}
        onChange={setValue}
        label="Default model"
        clearable
      />
      <p className="text-xs" style={{ marginTop: 8 }}>
        Selected: {value || 'none'}
      </p>
    </div>
  )
}

export const MultiSelect = () => {
  const [value, setValue] = useState<string[]>([])
  return (
    <div style={{ maxWidth: 360 }}>
      <ComboboxMulti
        options={models}
        value={value}
        onChange={setValue}
        label="Fallback models"
      />
      <p className="text-xs" style={{ marginTop: 8 }}>
        Selected: {value.join(', ') || 'none'}
      </p>
    </div>
  )
}

export const AsyncSearch = () => {
  const [value, setValue] = useState('')
  const [term, setTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const filtered = term ? models.filter((m) => m.label.toLowerCase().includes(term.toLowerCase())) : models
  return (
    <div style={{ maxWidth: 360 }}>
      <Combobox
        options={filtered}
        value={value}
        onChange={setValue}
        label="Search-backed model"
        loading={loading}
        onSearchChange={(next) => {
          setTerm(next)
          setLoading(true)
          window.setTimeout(() => setLoading(false), 600)
        }}
      />
    </div>
  )
}

const hudStyles: ComboboxOption[] = [
  {
    value: 'card',
    label: 'Card',
    description: 'Wide surface with text',
    preview: <span className="block h-4 w-10 rounded-[4px] border border-[var(--as-primary)] bg-[var(--as-secondary)]" />,
  },
  {
    value: 'edge',
    label: 'Edge knob',
    description: 'Docked to a screen edge',
    preview: <span className="block h-6 w-1.5 rounded-full border border-[var(--as-primary)] bg-[var(--as-secondary)]" />,
  },
  {
    value: 'dot',
    label: 'Dot',
    description: 'Small floating presence dot',
    preview: <span className="block size-2.5 rounded-full border border-[var(--as-primary)] bg-[var(--as-secondary)]" />,
  },
]

function Swatch({ children }: { children: ReactNode }) {
  return <span className="flex size-full items-center justify-center">{children}</span>
}

export const VisualGrid = () => {
  const [value, setValue] = useState('card')
  return (
    <div style={{ maxWidth: 360 }}>
      <Combobox
        options={hudStyles}
        value={value}
        onChange={setValue}
        label="HUD style"
        layout="grid"
        gridColumns={3}
        hideSearch
      />
      <div style={{ maxWidth: 280, marginTop: 16 }}>
        <Combobox
          options={hudStyles.map((option) => ({
            ...option,
            preview: <Swatch>{option.preview}</Swatch>,
          }))}
          value={value}
          onChange={setValue}
          label="HUD style (2 columns)"
          layout="grid"
          gridColumns={2}
          hideSearch
        />
      </div>
      <p className="text-xs" style={{ marginTop: 8 }}>
        Selected: {value}
      </p>
    </div>
  )
}
