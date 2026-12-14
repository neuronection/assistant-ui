import { PersonaCardGrid, type PersonaCardItem } from '../src/components/persona-list'

const avatarPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

const personas: PersonaCardItem[] = [
  {
    id: 'general',
    name: 'General assistant',
    scope: 'builtin',
    description: 'Balanced help for everyday questions and quick drafting.',
    avatarUrl: avatarPng,
    statusLabel: 'Ready',
    statusTone: 'success',
    meta: 'Updated 12 May',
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
    avatarUrl: avatarPng,
    replyLanguage: 'Ελληνικά',
    meta: 'Updated 3 May',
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
    isDefault: true,
    defaultLocked: true,
    rowLocked: true,
    meta: 'Updated 1 May',
    tags: [{ label: 'Care', icon: '🩺' }],
  },
  {
    id: 'imported',
    name: 'Imported coach',
    scope: 'system',
    description: 'Brings over saved prompts from another workspace.',
    imported: true,
    statusLabel: 'Needs review',
    statusTone: 'warning',
    meta: 'Updated yesterday',
    tags: [
      { label: 'Research' },
      { label: 'Handoff' },
    ],
  },
  {
    id: 'unavailable',
    name: 'External researcher',
    scope: 'system',
    description: 'Searches public references.',
    unavailable: true,
    tags: [{ label: 'Research' }],
  },
]

const noop = () => {}

export const FullGrid = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={personas}
      onOpen={noop}
      onCreate={noop}
      onDuplicate={noop}
      onSetDefault={noop}
      onDelete={noop}
    />
  </div>
)

export const Narrow = () => (
  <div style={{ width: 320, padding: 16 }}>
    <PersonaCardGrid
      personas={personas}
      onOpen={noop}
      onCreate={noop}
      onDuplicate={noop}
      onSetDefault={noop}
      onDelete={noop}
    />
  </div>
)

export const Loading = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid personas={[]} onOpen={noop} loading />
  </div>
)

export const Empty = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid personas={[]} onOpen={noop} onCreate={noop} />
  </div>
)

export const ErrorState = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={[]}
      onOpen={noop}
      error="Could not load personas."
      onRetry={noop}
    />
  </div>
)

export const Dark = () => (
  <div className="dark" style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={personas}
      onOpen={noop}
      onCreate={noop}
      onDuplicate={noop}
      onSetDefault={noop}
      onDelete={noop}
    />
  </div>
)

export const DeepLinks = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={personas}
      hrefFor={(persona) => `#/settings/personas/${persona.id}`}
      onOpen={noop}
      labels={{ viewNamed: (name) => `View ${name}` }}
      onDuplicate={noop}
      onSetDefault={noop}
      onDelete={noop}
    />
  </div>
)

export const LifecycleActions = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={personas.map((persona) =>
        persona.id === 'interview'
          ? { ...persona, busyAction: 'publish' }
          : persona.id === 'general'
            ? { ...persona, locked: true }
            : persona,
      )}
      onOpen={noop}
      onCreate={noop}
      onDuplicate={noop}
      onSetDefault={noop}
      onDelete={noop}
      onArchive={noop}
      onPublish={noop}
      onLock={noop}
      onUnlock={noop}
      onVersionHistory={noop}
    />
  </div>
)

export const FilteredAndPaginated = () => (
  <div style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={personas}
      onOpen={noop}
      onCreate={noop}
      searchable
      enableTagFilter
      toolbar={<div style={{ fontSize: 12 }}>Toolbar slot</div>}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span>5 personas</span>
          <span>Page 1 of 1</span>
        </div>
      }
    />
  </div>
)

export const Rtl = () => (
  <div dir="rtl" style={{ maxWidth: 960, padding: 24 }}>
    <PersonaCardGrid
      personas={personas}
      onOpen={noop}
      onDuplicate={noop}
      onSetDefault={noop}
      onDelete={noop}
      onVersionHistory={noop}
    />
  </div>
)
