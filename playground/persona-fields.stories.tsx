import { useState } from 'react'
import { Sparkles, Star, UserRound } from 'lucide-react'
import {
  PersonaAccentPicker,
  PersonaAvatarPicker,
  PersonaIconPicker,
  PersonaResponseLanguageField,
  PersonaTagChip,
  PersonaTagEditor,
  type PersonaAccent,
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

export const AccentAndIconPickers = () => {
  const [accent, setAccent] = useState<PersonaAccent>('ai')
  const [icon, setIcon] = useState<string | null>('star')
  return (
    <div style={{ display: 'grid', gap: 20, maxWidth: 560, padding: 24 }}>
      <PersonaAccentPicker value={accent} onChange={setAccent} />
      <PersonaIconPicker
        value={icon}
        onChange={setIcon}
        options={[
          { key: 'user', icon: UserRound, label: 'Person' },
          { key: 'star', icon: Star, label: 'Star' },
          { key: 'ai', icon: Sparkles, label: 'AI' },
        ]}
      />
    </div>
  )
}

export const ResponseLanguage = () => {
  const [language, setLanguage] = useState('el')
  return (
    <div style={{ maxWidth: 420, padding: 24 }}>
      <PersonaResponseLanguageField value={language} onChange={setLanguage} />
    </div>
  )
}

export const AvatarNameFallback = () => (
  <div style={{ maxWidth: 420, padding: 24 }}>
    <PersonaAvatarPicker value={null} name="Ada Lovelace" onChange={() => {}} />
  </div>
)

export const DarkAdditions = () => {
  const [accent, setAccent] = useState<PersonaAccent>('warning')
  const [language, setLanguage] = useState('el')
  return (
    <div className="dark" style={{ display: 'grid', gap: 20, maxWidth: 560, padding: 24 }}>
      <PersonaAccentPicker value={accent} onChange={setAccent} />
      <PersonaResponseLanguageField value={language} onChange={setLanguage} />
    </div>
  )
}

const assetId = 'a'.repeat(64)

export const AssetValues = () => {
  const [avatar, setAvatar] = useState<{
    asset_id: string
    data_url: string
  } | null>({
    asset_id: assetId,
    data_url: avatarPng,
  })
  const [tags, setTags] = useState<PersonaTag[]>([
    { label: 'Care', icon: '🩺', imageUrl: avatarPng, assetId },
    { label: 'Research' },
  ])
  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 560, padding: 24 }}>
      <PersonaAvatarPicker
        value={avatar}
        thumbUrl={`/api/v1/personas/media/${assetId}/thumb`}
        accent="ai"
        onChange={(src) =>
          setAvatar(src ? { asset_id: assetId, data_url: src } : null)
        }
      />
      <PersonaTagEditor tags={tags} onChange={setTags} />
    </div>
  )
}

export const UploadFlow = () => {
  const [avatar, setAvatar] = useState<string | null>(null)
  const [tags, setTags] = useState<PersonaTag[]>([{ label: 'Care', icon: '🩺' }])
  const uploadAvatar = async (
    _file: File,
    { onProgress }: { onProgress: (percent: number | null) => void },
  ) => {
    onProgress(50)
    await new Promise((resolve) => setTimeout(resolve, 250))
    onProgress(100)
    return avatarPng
  }
  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 560, padding: 24 }}>
      <PersonaAvatarPicker
        value={avatar}
        accent="success"
        capture="user"
        onChange={setAvatar}
        onUpload={uploadAvatar}
      />
      <PersonaTagEditor
        tags={tags}
        onChange={setTags}
        onUpload={async () => avatarPng}
      />
    </div>
  )
}
