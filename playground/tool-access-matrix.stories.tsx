import * as React from 'react'
import {
  ToolAccessMatrix,
  type ToolAccessItem,
} from '../src/components/tool-access-matrix'

const items: ToolAccessItem[] = [
  {
    key: 'read_profile',
    label: 'Read your profile',
    description: 'Name, headline and preferences from this account.',
    group: 'Read your data',
    risk: 'read',
  },
  {
    key: 'patient_lookup',
    label: 'Patient lookup',
    description: 'Read the patient record in the active tenant.',
    group: 'Read your data',
    risk: 'phi',
  },
  {
    key: 'calendar',
    label: 'Calendar',
    group: 'Read your data',
    available: false,
    reason: 'Connect a calendar first.',
  },
  {
    key: 'web_search',
    label: 'Web search',
    description: 'Search the public web for references.',
    group: 'Search & retrieval',
    risk: 'external',
  },
  {
    key: 'retrieve',
    label: 'Retrieve course material',
    group: 'Search & retrieval',
    risk: 'read',
  },
  {
    key: 'update_application',
    label: 'Update application',
    group: 'Propose changes',
    risk: 'state-changing',
    requiresApproval: true,
  },
  {
    key: 'delete_account',
    label: 'Delete account',
    group: 'Destructive',
    risk: 'destructive',
    requiresApproval: true,
  },
  {
    key: 'ask_user',
    label: 'Ask user',
    description: 'One batched clarification question.',
    group: 'Always available (fixed)',
    alwaysOn: true,
    reason: 'Clarification is always on.',
  },
  {
    key: 'load_skill',
    label: 'Load skill',
    description: 'Load instructions for an already-bound tool.',
    group: 'Always available (fixed)',
    alwaysOn: true,
  },
]

function Controlled({
  initial = [],
  ...props
}: Partial<React.ComponentProps<typeof ToolAccessMatrix>> & {
  initial?: string[]
}) {
  const [selected, setSelected] = React.useState(initial)
  return (
    <ToolAccessMatrix
      items={items}
      selected={selected}
      onChange={setSelected}
      {...props}
    />
  )
}

export const Default = () => (
  <div style={{ width: 560 }}>
    <Controlled initial={['read_profile', 'update_application']} />
  </div>
)

export const Partial = () => (
  <div style={{ width: 560 }}>
    <Controlled initial={['read_profile']} />
  </div>
)

export const Unavailable = () => (
  <div style={{ width: 560 }}>
    <Controlled initial={['read_profile', 'calendar']} />
  </div>
)

export const StaleSelection = () => (
  <div style={{ width: 560 }}>
    <Controlled initial={['read_profile', 'retired_tool']} />
  </div>
)

export const Narrow = () => (
  <div style={{ width: 320 }}>
    <Controlled initial={['web_search']} />
  </div>
)

export const Rtl = () => (
  <div dir="rtl" style={{ width: 560 }}>
    <Controlled
      initial={['read_profile']}
      labels={{
        selectGroup: (group) => `تحديد الكل في ${group}`,
        groupCount: (selected, available) => `${selected} من ${available}`,
        alwaysAvailable: 'متاح دائمًا',
        unavailable: 'غير متاح لك',
        requiresApproval: 'يتطلب موافقة',
        riskRead: 'قراءة',
        riskExternal: 'خارجي',
        riskNeedsApproval: 'يتطلب موافقة',
        riskAlwaysApproval: 'يتطلب موافقة دائمًا',
        riskPhi: 'بيانات صحية',
        empty: 'لا توجد أدوات.',
      }}
    />
  </div>
)

export const Dark = () => (
  <div className="dark" style={{ width: 560 }}>
    <Controlled initial={['read_profile', 'web_search']} />
  </div>
)
