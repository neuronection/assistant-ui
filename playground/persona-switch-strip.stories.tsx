import {
  PersonaSwitchStrip,
  type PersonaSwitchStripState,
} from '../src/components/persona-switch-strip'

const states: PersonaSwitchStripState[] = [
  'pending',
  'queued',
  'undo',
  'stop-and-switch',
  'blocked',
  'archived',
  'error',
]

export const AllStates = () => (
  <div style={{ display: 'grid', gap: 12, maxWidth: 720, padding: 24 }}>
    {states.map((state) => (
      <PersonaSwitchStrip
        key={state}
        state={state}
        pendingName="Research"
        activeName="Interview coach"
        onUndo={() => {}}
        onStopAndSwitch={() => {}}
        onRetry={() => {}}
        onDismiss={() => {}}
      />
    ))}
  </div>
)

export const Busy = () => (
  <div style={{ maxWidth: 720, padding: 24 }}>
    <PersonaSwitchStrip
      state="pending"
      pendingName="Research"
      activeName="Interview coach"
      onUndo={() => {}}
      onStopAndSwitch={() => {}}
      busy
    />
  </div>
)

export const Narrow = () => (
  <div style={{ width: 320, padding: 16 }}>
    <PersonaSwitchStrip
      state="pending"
      pendingName="Research"
      activeName="Interview coach"
      onUndo={() => {}}
      onStopAndSwitch={() => {}}
      onDismiss={() => {}}
    />
  </div>
)

export const Rtl = () => (
  <div dir="rtl" style={{ maxWidth: 720, padding: 24 }}>
    <PersonaSwitchStrip
      state="pending"
      pendingName="بحث"
      activeName="مدرب"
      onUndo={() => {}}
      onDismiss={() => {}}
    />
  </div>
)

export const Dark = () => (
  <div className="dark" style={{ display: 'grid', gap: 12, maxWidth: 720, padding: 24 }}>
    <PersonaSwitchStrip
      state="pending"
      pendingName="Research"
      activeName="Interview coach"
      onUndo={() => {}}
    />
    <PersonaSwitchStrip
      state="error"
      pendingName="Research"
      onRetry={() => {}}
      onDismiss={() => {}}
    />
  </div>
)
