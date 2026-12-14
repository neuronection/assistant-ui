import { useState } from 'react'
import {
  PersonaAvatarPicker,
  PersonaTagChip,
  PersonaTagEditor,
  type PersonaTag,
} from '../src/components/persona-fields'

const avatarPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

const initialTags: PersonaTag[] = [
  { label: 'Care', icon: '🩺' },
  { label: 'Research' },
]

export const Editors = () => {
  const [avatar, setAvatar] = useState<string | null>(avatarPng)
  const [tags, setTags] = useState<PersonaTag[]>(initialTags)
  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 560, padding: 24 }}>
      <PersonaAvatarPicker
        value={avatar}
        accent="ai"
        onChange={setAvatar}
      />
      <PersonaTagEditor tags={tags} onChange={setTags} />
    </div>
  )
}

export const AvatarEmpty = () => (
  <div style={{ maxWidth: 420, padding: 24 }}>
    <PersonaAvatarPicker value={null} accent="primary" onChange={() => {}} />
  </div>
)

export const AvatarFilled = () => (
  <div style={{ maxWidth: 420, padding: 24 }}>
    <PersonaAvatarPicker value={avatarPng} accent="success" onChange={() => {}} />
  </div>
)

export const TagEditorEmpty = () => (
  <div style={{ maxWidth: 560, padding: 24 }}>
    <PersonaTagEditor tags={[]} onChange={() => {}} />
  </div>
)

export const TagEditorValidation = () => (
  <div style={{ maxWidth: 560, padding: 24 }}>
    <PersonaTagEditor
      tags={[
        { label: 'Care', icon: '🩺' },
        { label: 'care' },
        { label: 'This label is deliberately far too long to fit the limit' },
      ]}
      maxTags={3}
      onChange={() => {}}
    />
  </div>
)

export const TagEditorLimit = () => (
  <div style={{ maxWidth: 560, padding: 24 }}>
    <PersonaTagEditor
      tags={[
        { label: 'Care', icon: '🩺' },
        { label: 'Research' },
      ]}
      maxTags={2}
      onChange={() => {}}
    />
  </div>
)

export const Chips = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 24 }}>
    <PersonaTagChip tag={{ label: 'Writing', icon: '✍️' }} />
    <PersonaTagChip tag={{ label: 'Research' }} size="md" />
    <PersonaTagChip tag={{ label: 'Care', imageUrl: avatarPng }} />
  </div>
)

export const Dark = () => {
  const [avatar, setAvatar] = useState<string | null>(avatarPng)
  const [tags, setTags] = useState<PersonaTag[]>(initialTags)
  return (
    <div className="dark" style={{ display: 'grid', gap: 24, maxWidth: 560, padding: 24 }}>
      <PersonaAvatarPicker value={avatar} accent="ai" onChange={setAvatar} />
      <PersonaTagEditor tags={tags} onChange={setTags} />
    </div>
  )
}
