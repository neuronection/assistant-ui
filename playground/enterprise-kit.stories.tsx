import { useState } from 'react'
import { DataTable } from '../src/components/data-table'
import { ScrollRegion } from '../src/components/scroll-region'
import { Pagination } from '../src/components/pagination'
import { Select } from '../src/components/select'
import { Checkbox } from '../src/components/checkbox'
import { RadioGroup } from '../src/components/radio-group'
import { Tabs } from '../src/components/tabs'
import { CommandPalette } from '../src/components/command-palette'

type Row = { id: string; name: string; value: number }

export const Default = () => {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  return (
    <DataTable<Row>
      caption="Markers"
      rows={[{ id: 'glucose', name: 'Glucose', value: 4.8 }]}
      rowKey={(row) => row.id}
      selectable
      selectedKeys={selected}
      onSelectionChange={setSelected}
      columns={[
        { id: 'name', header: 'Name', cell: (row) => row.name, sortable: true },
        { id: 'value', header: 'Value', cell: (row) => row.value, align: 'end' },
      ]}
      pagination={<Pagination page={page} pageCount={3} onPageChange={setPage} />}
    />
  )
}

export const ScrollRegionStory = () => (
  <ScrollRegion label="Scrollable list" maxHeight={120}>
    {Array.from({ length: 12 }, (_, i) => (
      <p key={i}>Row {i + 1}</p>
    ))}
  </ScrollRegion>
)

export const Forms = () => (
  <div style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
    <Select label="Role" defaultValue="user">
      <option value="user">User</option>
      <option value="admin">Admin</option>
    </Select>
    <Checkbox label="Email me" hint="Daily digest" />
    <RadioGroup
      name="scope"
      label="Scope"
      options={[
        { value: 'tenant', label: 'Tenant' },
        { value: 'user', label: 'Personal' },
      ]}
    />
  </div>
)

export const TabsStory = () => {
  const [value, setValue] = useState('overview')
  return (
    <Tabs
      ariaLabel="Record sections"
      value={value}
      onValueChange={setValue}
      items={[
        { value: 'overview', label: 'Overview', content: 'Overview panel' },
        { value: 'history', label: 'History', content: 'History panel' },
      ]}
    />
  )
}

export const AsyncPalette = () => (
  <CommandPalette
    open
    onOpenChange={() => {}}
    query=""
    onQueryChange={() => {}}
    groups={[]}
    loading
    loadingLabel="Searching…"
    onSelect={() => {}}
  />
)
