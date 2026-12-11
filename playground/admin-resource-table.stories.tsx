import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import {
  AdminResourceTable,
  type AdminResourceFilter,
  type AdminResourceRow,
  type AdminResourceSort,
} from '../src/components/admin-resource-table/AdminResourceTable'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'task', label: 'Task' },
  { key: 'model', label: 'Model' },
]

const seed: AdminResourceRow[] = [
  {
    id: 'chat',
    label: 'Chat',
    cells: { name: 'Chat', task: 'chat', model: 'llama-3.3-70b' },
    status: { label: 'Active', variant: 'success' },
    scope: { label: 'Instance' },
    isDefault: true,
  },
  {
    id: 'vision',
    label: 'Vision',
    cells: { name: 'Vision', task: 'vision', model: 'qwen2-vl' },
    status: { label: 'Active', variant: 'success' },
    scope: { label: 'Instance' },
  },
  {
    id: 'decision',
    label: 'Decision',
    cells: { name: 'Decision', task: 'decision', model: 'gpt-4.1-mini' },
    status: { label: 'Inherited', variant: 'warning' },
    scope: { label: 'Personal' },
  },
]

const filters: AdminResourceFilter[] = [
  {
    key: 'scope',
    label: 'Scope',
    value: 'all',
    options: [
      { value: 'all', label: 'All scopes' },
      { value: 'instance', label: 'Instance' },
      { value: 'personal', label: 'Personal' },
    ],
  },
]

const rowActions = () => (
  <>
    <button type="button" aria-label="Edit">
      <Pencil className="size-3.5" aria-hidden />
    </button>
    <button type="button" aria-label="Delete">
      <Trash2 className="size-3.5" aria-hidden />
    </button>
  </>
)

export const Default = () => {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<AdminResourceSort | null>({
    key: 'name',
    direction: 'asc',
  })
  const [scope, setScope] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  return (
    <AdminResourceTable
      caption="AI task assignments"
      columns={columns}
      rows={seed}
      query={query}
      onQueryChange={setQuery}
      sort={sort}
      onSortChange={setSort}
      filters={filters.map((filter) => ({ ...filter, value: scope }))}
      onFilterChange={(_, value) => setScope(value)}
      page={page}
      pageSize={2}
      total={seed.length}
      onPageChange={setPage}
      selectedIds={selectedIds}
      onSelectionChange={setSelectedIds}
      bulkMax={50}
      bulkActions={<button type="button">Apply to selected</button>}
      rowActions={rowActions}
    />
  )
}

export const Empty = () => (
  <AdminResourceTable
    caption="AI task assignments"
    columns={columns}
    rows={[]}
    query=""
    page={1}
    total={0}
    rowActions={rowActions}
  />
)

export const Loading = () => (
  <AdminResourceTable
    caption="AI task assignments"
    columns={columns}
    rows={seed}
    query=""
    page={1}
    total={seed.length}
    loading
    rowActions={rowActions}
  />
)

export const ErrorState = () => (
  <AdminResourceTable
    caption="AI task assignments"
    columns={columns}
    rows={[]}
    query=""
    page={1}
    total={0}
    error="Could not load assignments (500)."
    onRetry={() => undefined}
    rowActions={rowActions}
  />
)

export const SelectionNearCap = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['chat', 'vision'])
  return (
    <AdminResourceTable
      caption="AI task assignments"
      columns={columns}
      rows={seed}
      query=""
      page={1}
      total={seed.length}
      selectedIds={selectedIds}
      onSelectionChange={setSelectedIds}
      bulkMax={2}
      rowActions={rowActions}
    />
  )
}

export const Rtl = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  return (
    <div dir="rtl">
      <AdminResourceTable
        caption="مهام الذكاء الاصطناعي"
        columns={[
          { key: 'name', label: 'الاسم', sortable: true },
          { key: 'task', label: 'المهمة' },
          { key: 'model', label: 'النموذج' },
        ]}
        rows={seed}
        query=""
        page={1}
        total={seed.length}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        rowActions={rowActions}
      />
    </div>
  )
}
