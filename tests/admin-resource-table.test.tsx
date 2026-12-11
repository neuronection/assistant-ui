import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  AdminResourceTable,
  type AdminResourceFilter,
  type AdminResourceRow,
  type AdminResourceSort,
} from '../src/components/admin-resource-table'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'kind', label: 'Kind' },
]

const rows: AdminResourceRow[] = [
  {
    id: 'r1',
    label: 'Alpha',
    cells: { name: 'Alpha', kind: 'Model' },
    status: { label: 'Active', variant: 'success' },
    scope: { label: 'Instance' },
    isDefault: true,
  },
  {
    id: 'r2',
    label: 'Beta',
    cells: { name: 'Beta', kind: 'Tool' },
    status: { label: 'Disabled', variant: 'danger' },
    scope: { label: 'Personal' },
  },
]

const filters: AdminResourceFilter[] = [
  {
    key: 'status',
    label: 'Status',
    value: 'all',
    options: [
      { value: 'all', label: 'All' },
      { value: 'active', label: 'Active' },
      { value: 'disabled', label: 'Disabled' },
    ],
  },
]

function baseProps(
  overrides: Partial<React.ComponentProps<typeof AdminResourceTable>> = {},
) {
  return {
    caption: 'Resources',
    columns,
    rows,
    query: '',
    page: 1,
    total: 2,
    labels: {
      searchLabel: 'Search resources',
      searchPlaceholder: 'Search…',
    },
    ...overrides,
  }
}

function Harness({
  initialRows = rows,
  ...props
}: Partial<React.ComponentProps<typeof AdminResourceTable>> & {
  initialRows?: AdminResourceRow[]
}) {
  const [query, setQuery] = React.useState(props.query ?? '')
  const [sort, setSort] = React.useState<AdminResourceSort | null>(null)
  const [page, setPage] = React.useState(props.page ?? 1)
  const [filterValues, setFilterValues] = React.useState<Record<string, string>>({
    status: 'all',
  })
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  return (
    <AdminResourceTable
      caption="Resources"
      columns={columns}
      rows={initialRows}
      query={query}
      onQueryChange={setQuery}
      sort={sort}
      onSortChange={setSort}
      filters={filters.map((filter) => ({
        ...filter,
        value: filterValues[filter.key] ?? filter.value,
      }))}
      onFilterChange={(key, value) =>
        setFilterValues((current) => ({ ...current, [key]: value }))
      }
      page={page}
      pageSize={1}
      total={initialRows.length}
      onPageChange={setPage}
      selectedIds={selectedIds}
      onSelectionChange={setSelectedIds}
      rowActions={() => <button type="button">Edit</button>}
      {...props}
    />
  )
}

describe('AdminResourceTable', () => {
  it('renders the caption, columns, badges and row actions', () => {
    render(<AdminResourceTable {...baseProps()} rowActions={() => <button>Edit</button>} />)
    expect(screen.getByRole('table', { name: 'Resources' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Kind' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Scope' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Default' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument()
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByText('Instance')).toBeInTheDocument()
    expect(screen.getAllByText('Default')).toHaveLength(2)
    expect(screen.getAllByRole('group', { name: 'Actions — Alpha' })).toHaveLength(1)
  })

  it('sorts through the column header and exposes aria-sort', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    const { rerender } = render(
      <AdminResourceTable
        {...baseProps()}
        sort={{ key: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
      />,
    )
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    await user.click(screen.getByRole('button', { name: 'Name' }))
    expect(onSortChange).toHaveBeenCalledWith({ key: 'name', direction: 'desc' })

    rerender(
      <AdminResourceTable
        {...baseProps()}
        sort={{ key: 'name', direction: 'desc' }}
        onSortChange={onSortChange}
      />,
    )
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('does not mark a sortable column when sorting is inoperable', () => {
    render(
      <AdminResourceTable
        {...baseProps()}
        sort={{ key: 'name', direction: 'asc' }}
      />,
    )
    expect(screen.getByRole('columnheader', { name: 'Name' })).not.toHaveAttribute(
      'aria-sort',
    )
    expect(screen.queryByRole('button', { name: 'Name' })).not.toBeInTheDocument()
  })

  it('reports query and filter changes', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()
    const onFilterChange = vi.fn()
    render(
      <AdminResourceTable
        {...baseProps()}
        onQueryChange={onQueryChange}
        filters={filters}
        onFilterChange={onFilterChange}
      />,
    )
    await user.type(screen.getByRole('textbox', { name: 'Search resources' }), 'alp')
    expect(onQueryChange).toHaveBeenCalled()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'active')
    expect(onFilterChange).toHaveBeenCalledWith('status', 'active')
  })

  it('reports paging and disables the ends', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    const { rerender } = render(
      <AdminResourceTable
        {...baseProps({ total: 3 })}
        pageSize={1}
        onPageChange={onPageChange}
      />,
    )
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(2)

    rerender(
      <AdminResourceTable
        {...baseProps({ total: 3, page: 3 })}
        pageSize={1}
        onPageChange={onPageChange}
      />,
    )
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('selects page rows, enforces the bulk cap and clears the bar', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    const { rerender } = render(
      <AdminResourceTable
        {...baseProps()}
        selectedIds={[]}
        onSelectionChange={onSelectionChange}
      />,
    )
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    expect(onSelectionChange).toHaveBeenCalledWith(['r1', 'r2'])

    rerender(
      <AdminResourceTable
        {...baseProps()}
        selectedIds={['r1']}
        onSelectionChange={onSelectionChange}
      />,
    )
    expect(screen.getByText('1 selected')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear selection' }))
    expect(onSelectionChange).toHaveBeenCalledWith([])

    rerender(
      <AdminResourceTable
        {...baseProps()}
        selectedIds={['r1']}
        onSelectionChange={onSelectionChange}
        bulkMax={1}
        bulkActions={<button type="button">Apply to selected</button>}
      />,
    )
    expect(screen.getByRole('checkbox', { name: 'Select Beta' })).toBeDisabled()
    expect(screen.getByText('Bulk actions are limited to 1 rows.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Apply to selected' }),
    ).toBeInTheDocument()

    rerender(
      <AdminResourceTable
        {...baseProps()}
        selectedIds={['r1', 'r2']}
        onSelectionChange={onSelectionChange}
        bulkMax={1}
        bulkActions={<button type="button">Apply to selected</button>}
      />,
    )
    expect(screen.getByText('2 selected')).toBeInTheDocument()
    expect(screen.getByText('Bulk actions are limited to 1 rows.')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Apply to selected' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear selection' })).toBeInTheDocument()
  })

  it('shows empty, filtered-empty, loading, error and retry states', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<AdminResourceTable {...baseProps({ rows: [] })} />)
    expect(screen.getByText('No resources')).toBeInTheDocument()

    rerender(<AdminResourceTable {...baseProps({ rows: [], query: 'nope' })} />)
    expect(screen.getByText('No resources match your filters')).toBeInTheDocument()

    rerender(<AdminResourceTable {...baseProps({ loading: true })} />)
    expect(screen.getByText('Loading resources…')).toBeInTheDocument()

    rerender(
      <AdminResourceTable
        {...baseProps({ rows: [], error: 'Could not load (500).' })}
        onRetry={onRetry}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load (500).')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('is keyboard operable', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    const onSelectionChange = vi.fn()
    const onRowAction = vi.fn()
    render(
      <AdminResourceTable
        {...baseProps()}
        sort={{ key: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
        selectedIds={[]}
        onSelectionChange={onSelectionChange}
        rowActions={() => (
          <button type="button" onClick={onRowAction}>
            Edit
          </button>
        )}
      />,
    )
    screen.getByRole('button', { name: 'Name' }).focus()
    await user.keyboard('{Enter}')
    expect(onSortChange).toHaveBeenCalled()
    screen.getByRole('checkbox', { name: 'Select all rows' }).focus()
    await user.keyboard(' ')
    expect(onSelectionChange).toHaveBeenCalledWith(['r1', 'r2'])
    screen.getAllByRole('button', { name: 'Edit' })[0]!.focus()
    await user.keyboard('{Enter}')
    expect(onRowAction).toHaveBeenCalled()
  })

  it('announces the result count', () => {
    render(<AdminResourceTable {...baseProps({ total: 42 })} />)
    expect(screen.getByRole('status')).toHaveTextContent('Showing 2 of 42')
  })

  it('renders under dir=rtl and stays axe-clean', async () => {
    const { container } = render(
      <div dir="rtl">
        <Harness />
      </div>,
    )
    expect(screen.getByRole('table', { name: 'Resources' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('passes axe in default, empty, filtered-empty, loading, selection and error states', async () => {
    const { container, unmount } = render(<Harness />)
    expect(await axe(container)).toHaveNoViolations()
    unmount()

    const empty = render(<AdminResourceTable {...baseProps({ rows: [] })} />)
    expect(await axe(empty.container)).toHaveNoViolations()
    empty.unmount()

    const filtered = render(
      <AdminResourceTable {...baseProps({ rows: [], query: 'nope' })} />,
    )
    expect(await axe(filtered.container)).toHaveNoViolations()
    filtered.unmount()

    const loading = render(
      <AdminResourceTable {...baseProps({ loading: true })} />,
    )
    expect(await axe(loading.container)).toHaveNoViolations()
    loading.unmount()

    const selection = render(
      <AdminResourceTable
        {...baseProps()}
        selectedIds={['r1']}
        onSelectionChange={vi.fn()}
        bulkMax={1}
      />,
    )
    expect(await axe(selection.container)).toHaveNoViolations()
    selection.unmount()

    const error = render(
      <AdminResourceTable {...baseProps({ rows: [], error: 'Boom' })} onRetry={vi.fn()} />,
    )
    expect(await axe(error.container)).toHaveNoViolations()
  })
})
