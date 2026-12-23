import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { DataTable } from '../src/components/data-table'
import { Pagination } from '../src/components/pagination'

type Row = { id: string; name: string; value: number }
const rows: Row[] = [
  { id: 'a', name: 'Alpha', value: 2 },
  { id: 'b', name: 'Beta', value: 1 },
]
const columns = [
  { id: 'name', header: 'Name', cell: (row: Row) => row.name, sortable: true },
  { id: 'value', header: 'Value', cell: (row: Row) => row.value, align: 'end' as const },
]

describe('DataTable', () => {
  it('renders rows, sortable headers, selection, pagination and card fallback', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    const onSelectionChange = vi.fn()
    const { container } = render(
      <DataTable<Row>
        caption="Markers"
        rows={rows}
        rowKey={(row) => row.id}
        columns={columns}
        sort={{ columnId: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
        selectable
        selectedKeys={['a']}
        onSelectionChange={onSelectionChange}
        pagination={<Pagination page={1} pageCount={2} onPageChange={() => {}} />}
        mobileCard={(row) => <span>{row.name} card</span>}
      />,
    )
    expect(screen.getByRole('region', { name: 'Markers' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending')
    await user.click(screen.getByRole('button', { name: 'Name' }))
    expect(onSortChange).toHaveBeenCalledWith({ columnId: 'name', direction: 'desc' })
    expect(screen.getByRole('checkbox', { name: 'Select a' })).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: 'Select b' }))
    expect(onSelectionChange).toHaveBeenCalledWith(['a', 'b'])
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    expect(onSelectionChange).toHaveBeenCalledWith(['a', 'b'])
    expect(screen.getByText('Alpha card')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows loading, error/retry and empty states', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender, container } = render(
      <DataTable<Row> rows={[]} rowKey={(r) => r.id} columns={columns} loading loadingNode={<span>Loading rows</span>} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading rows')
    rerender(
      <DataTable<Row> rows={[]} rowKey={(r) => r.id} columns={columns} error="Boom" onRetry={onRetry} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Boom')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    rerender(<DataTable<Row> rows={[]} rowKey={(r) => r.id} columns={columns} emptyText="Nothing here" />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
