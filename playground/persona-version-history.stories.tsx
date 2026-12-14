import { useState } from 'react'
import {
  PersonaPublishDialog,
  PersonaVersionHistory,
  type PersonaVersion,
} from '../src/components/persona-version-history'

const versions: PersonaVersion[] = [
  {
    id: 'v3',
    version: 3,
    createdAt: '2026-12-15',
    published: true,
    current: true,
    contentHash: 'a1b2c3d4',
    note: 'Clarified response format.',
  },
  {
    id: 'v2',
    version: 2,
    createdAt: '2026-12-10',
    published: true,
    contentHash: 'e5f6a7b8',
  },
  {
    id: 'v1',
    version: 1,
    createdAt: '2026-12-01',
    contentHash: '09101112',
  },
]

export const History = () => {
  const [selected, setSelected] = useState('v3')
  return (
    <div style={{ maxWidth: 720, padding: 24 }}>
      <PersonaVersionHistory
        versions={versions}
        selectedVersionId={selected}
        onCompare={(version) => setSelected(version.id)}
        onRestore={() => {}}
        diffSlot={
          <div style={{ fontSize: 13 }}>
            Comparing version {selected} with current.
          </div>
        }
      />
    </div>
  )
}

export const HistoryBusy = () => (
  <div style={{ maxWidth: 720, padding: 24 }}>
    <PersonaVersionHistory
      versions={versions}
      selectedVersionId="v2"
      onCompare={() => {}}
      onRestore={() => {}}
      restoringVersion="v2"
    />
  </div>
)

export const HistoryDark = () => (
  <div className="dark" style={{ maxWidth: 720, padding: 24 }}>
    <PersonaVersionHistory
      versions={versions}
      selectedVersionId="v1"
      onCompare={() => {}}
      onRestore={() => {}}
    />
  </div>
)

export const HistoryRtl = () => (
  <div dir="rtl" style={{ maxWidth: 720, padding: 24 }}>
    <PersonaVersionHistory
      versions={versions}
      selectedVersionId="v3"
      onCompare={() => {}}
      onRestore={() => {}}
      labels={{ title: 'سجل الإصدارات' }}
    />
  </div>
)

export const Publish = () => {
  const [note, setNote] = useState('')
  const [open, setOpen] = useState(true)
  return (
    <div style={{ maxWidth: 720, padding: 24 }}>
      <PersonaPublishDialog
        open={open}
        onOpenChange={setOpen}
        changeNote={note}
        onChangeNote={setNote}
        noteRequired
        diff={
          <div style={{ fontSize: 13 }}>
            <p>+ Added examples</p>
            <p>~ Updated description</p>
          </div>
        }
        onSubmit={() => setOpen(false)}
      />
    </div>
  )
}

export const PublishDirty = () => (
  <div style={{ maxWidth: 720, padding: 24 }}>
    <PersonaPublishDialog
      open
      onOpenChange={() => {}}
      changeNote="Updated description"
      onChangeNote={() => {}}
      dirty
      dirtyReason="The draft changed after this dialog opened."
      error="The draft hash is stale. Reload and try again."
    />
  </div>
)

export const PublishDark = () => (
  <div className="dark" style={{ maxWidth: 720, padding: 24 }}>
    <PersonaPublishDialog
      open
      onOpenChange={() => {}}
      changeNote=""
      onChangeNote={() => {}}
      noteRequired
    />
  </div>
)
