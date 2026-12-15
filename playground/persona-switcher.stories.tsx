import { useState } from 'react'
import { PersonaPickerScreen, PersonaSwitcher, type PersonaItem } from '../src/components/persona-switcher'

const avatarPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

const personas: PersonaItem[] = [
  {
    id: 'general',
    name: 'General assistant',
    scope: 'builtin',
    description: 'Balanced help for everyday questions.',
    toolsSummary: '3 tools',
    avatarUrl: avatarPng,
    tags: [
      { label: 'Writing', icon: '✍️' },
      { label: 'Research' },
    ],
  },
  {
    id: 'interview',
    name: 'Interview coach',
    scope: 'user',
    description: 'Blunt practice and follow-up questions.',
    toolsSummary: 'No extra tools',
    avatarUrl: avatarPng,
    tags: [
      { label: 'Research', icon: '🔎' },
      { label: 'Care' },
    ],
  },
  {
    id: 'handoff',
    name: 'Ward handoff',
    scope: 'organization',
    description: 'Read-only patient handoff.',
    replyLanguage: 'Ελληνικά',
    toolsSummary: '1 tool',
    isDefault: true,
    defaultLocked: true,
    rowLocked: true,
    tags: [
      { label: 'Care', icon: '🩺' },
      { label: 'Handoff' },
    ],
  },
  {
    id: 'researcher',
    name: 'External researcher',
    scope: 'system',
    description: 'Searches public references.',
    unavailable: true,
    tags: [{ label: 'Research' }],
  },
  {
    id: 'old',
    name: 'Exam coach',
    scope: 'system',
    description: 'Archived answer-safe coaching.',
    archived: true,
    tags: [{ label: 'Writing' }],
  },
]

const noop = () => {}

export const Trigger = () => (
  <PersonaSwitcher
    personas={personas}
    currentId="interview"
    onSelect={noop}
    onSetDefault={noop}
    onManage={noop}
    onCreate={noop}
  />
)

export const TriggerPending = () => (
  <PersonaSwitcher
    personas={personas}
    currentId="general"
    pendingId="interview"
    onSelect={noop}
    size="sm"
  />
)

export const Sidebar = () => (
  <PersonaSwitcher
    personas={personas}
    currentId="interview"
    onSelect={noop}
    onSetDefault={noop}
    size="sm"
  />
)

export const Picker = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
    />
  </div>
)

export const PickerSearchCollapsed = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
      searchInitiallyOpen={false}
    />
  </div>
)

export const PickerSearchExpanded = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
      searchInitiallyOpen
    />
  </div>
)

export const PickerPending = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="general"
      pendingId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onCreate={noop}
      onDuplicate={noop}
    />
  </div>
)

export const PickerLoading = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      loading
    />
  </div>
)

export const PickerEmpty = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen personas={[]} currentId={null} onSelect={noop} onCreate={noop} />
  </div>
)

export const PickerError = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      error="Could not load personas."
      onRetry={noop}
    />
  </div>
)

export const BubbleInline = () => (
  <div style={{ width: 320 }}>
    <PersonaSwitcher
      personas={personas}
      currentId="general"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      variant="inline"
      size="sm"
    />
  </div>
)

export const Narrow = () => (
  <div style={{ width: 320 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
    />
  </div>
)

export const Rtl = () => (
  <div dir="rtl" style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
      labels={{ scopeLabel: (scope) => ({ user: 'خاص بك', organization: 'المؤسسة', system: 'النظام', builtin: 'مضمّن' })[scope] }}
    />
  </div>
)

export const Dark = () => (
  <div className="dark" style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
    />
  </div>
)

export const TagFilterAny = () => {
  const [selectedTags, setSelectedTags] = useState<string[]>(['Care'])
  return (
    <div style={{ width: 360 }}>
      <PersonaPickerScreen
        personas={personas}
        currentId="interview"
        onSelect={noop}
        onSetDefault={noop}
        onManage={noop}
        onCreate={noop}
        onDuplicate={noop}
        selectedTags={selectedTags}
        onSelectedTagsChange={setSelectedTags}
      />
    </div>
  )
}

export const TagFilterAll = () => {
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Research',
    'Care',
  ])
  return (
    <div style={{ width: 360 }}>
      <PersonaPickerScreen
        personas={personas}
        currentId="interview"
        onSelect={noop}
        onSetDefault={noop}
        onManage={noop}
        onCreate={noop}
        onDuplicate={noop}
        tagFilterMode="all"
        selectedTags={selectedTags}
        onSelectedTagsChange={setSelectedTags}
      />
    </div>
  )
}

export const TagFilterEmpty = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
      onManage={noop}
      onCreate={noop}
      onDuplicate={noop}
      tagFilterMode="all"
      selectedTags={['Writing', 'Handoff']}
    />
  </div>
)

export const AvatarsInTrigger = () => (
  <PersonaSwitcher
    personas={personas}
    currentId="interview"
    onSelect={noop}
    onSetDefault={noop}
    onManage={noop}
    onCreate={noop}
    size="sm"
  />
)

const manyTagPersonas: PersonaItem[] = Array.from({ length: 10 }, (_, index) => ({
  id: `tagged-${index}`,
  name: `Persona ${index + 1}`,
  scope: index === 0 ? 'user' : 'system',
  description: 'Persona with several tags.',
  tags: [{ label: `Topic ${index + 1}` }, { label: 'Shared' }],
}))

export const ManyTags = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={manyTagPersonas}
      currentId="tagged-0"
      onSelect={noop}
      onSetDefault={noop}
      selectedTags={['Shared']}
      onSelectedTagsChange={noop}
    />
  </div>
)

export const UnavailableReason = () => (
  <div style={{ width: 360 }}>
    <PersonaPickerScreen
      personas={personas}
      currentId="interview"
      onSelect={noop}
      onSetDefault={noop}
    />
  </div>
)
