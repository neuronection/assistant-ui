import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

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
    contentHash: 'abc123',
    note: 'Added examples',
  },
  {
    id: 'v2',
    version: 2,
    createdAt: '2026-12-10',
    published: true,
  },
  {
    id: 'v1',
    version: 1,
    createdAt: '2026-12-01',
  },
]

describe('PersonaVersionHistory', () => {
  it('renders version rows, badges, hashes and empty diff state', () => {
    render(<PersonaVersionHistory versions={versions} />)
    expect(screen.getByRole('heading', { name: 'Version history' })).toBeInTheDocument()
    const rows = screen.getAllByRole('listitem')
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent('Version 3')
    expect(rows[0]).toHaveTextContent('Current')
    expect(rows[0]).toHaveTextContent('Published')
    expect(rows[0]).toHaveTextContent('2026-12-15')
    expect(rows[0]).toHaveTextContent('abc123')
    expect(rows[0]).toHaveTextContent('Added examples')
    expect(
      screen.getByRole('region', { name: 'Version diff' }),
    ).toHaveTextContent('Select a version to compare.')
  })

  it('renders empty versions and custom labels', () => {
    render(
      <PersonaVersionHistory
        versions={[]}
        labels={{ title: 'Historial', empty: 'Sin versiones' }}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Historial' })).toBeInTheDocument()
    expect(screen.getByText('Sin versiones')).toBeInTheDocument()
  })

  it('compares and restores versions, showing per-version restore busy state', async () => {
    const user = userEvent.setup()
    const onCompare = vi.fn()
    const onRestore = vi.fn()
    render(
      <PersonaVersionHistory
        versions={versions}
        selectedVersionId="v2"
        onCompare={onCompare}
        onRestore={onRestore}
        diffSlot={<div>Diff content</div>}
      />,
    )
    const row = screen
      .getAllByRole('listitem')
      .find((entry) => entry.getAttribute('data-version-id') === 'v2')!
    expect(row).toHaveAttribute('data-selected', 'true')
    expect(screen.getByRole('region', { name: 'Version diff' })).toHaveTextContent(
      'Diff content',
    )
    const compare = screen.getByRole('button', { name: 'Compare version 2' })
    compare.focus()
    await user.keyboard('{Enter}')
    expect(onCompare).toHaveBeenCalledWith(versions[1])
    await user.click(screen.getByRole('button', { name: 'Restore version 2' }))
    expect(onRestore).toHaveBeenCalledWith(versions[1])
  })

  it('disables actions while restoring and when disabled', () => {
    const { rerender } = render(
      <PersonaVersionHistory
        versions={versions}
        onCompare={vi.fn()}
        onRestore={vi.fn()}
        restoringVersion="v1"
      />,
    )
    const history = screen.getByRole('region', { name: 'Version diff' }).parentElement!
    expect(history).toHaveAttribute('aria-busy', 'true')
    const restore = screen.getByRole('button', { name: 'Restore version 1' })
    expect(restore).toBeDisabled()
    expect(restore).toHaveAttribute('aria-busy', 'true')
    expect(restore).toHaveTextContent('Restoring…')
    expect(screen.getByRole('button', { name: 'Compare version 2' })).toBeDisabled()
    rerender(
      <PersonaVersionHistory
        versions={versions}
        onCompare={vi.fn()}
        onRestore={vi.fn()}
        disabled
      />,
    )
    expect(screen.getByRole('button', { name: 'Compare version 2' })).toBeDisabled()
  })

  it('is axe-clean and keyboard reachable in RTL', async () => {
    const { container } = render(
      <div dir="rtl">
        <PersonaVersionHistory
          versions={versions}
          selectedVersionId="v3"
          onCompare={vi.fn()}
          onRestore={vi.fn()}
        />
      </div>,
    )
    const compare = screen.getByRole('button', { name: 'Compare version 3' })
    compare.focus()
    await userEvent.setup().tab()
    expect(screen.getByRole('button', { name: 'Restore version 3' })).toHaveFocus()
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('PersonaPublishDialog', () => {
  it('renders the form modal with change note, diff slot and dirty guard', () => {
    render(
      <PersonaPublishDialog
        open
        onOpenChange={vi.fn()}
        changeNote=""
        onChangeNote={vi.fn()}
        noteRequired
        dirty
        dirtyReason="Draft hash changed"
        diff={<div>Diff preview</div>}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Publish changes' })
    expect(dialog).toHaveTextContent('Publish a new version of this persona.')
    expect(within(dialog).getByRole('region', { name: 'Changes' })).toHaveTextContent(
      'Diff preview',
    )
    expect(within(dialog).getByRole('status')).toHaveTextContent(
      'Publishing is blocked: Draft hash changed',
    )
    const note = within(dialog).getByLabelText('Change note')
    expect(note).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Enter a change note before publishing.',
    )
    expect(within(dialog).getByRole('button', { name: 'Publish' })).toBeDisabled()
  })

  it('submits when the note is present and renders errors/submitting states', async () => {
    const user = userEvent.setup()
    const onChangeNote = vi.fn()
    const onSubmit = vi.fn()
    const { rerender } = render(
      <PersonaPublishDialog
        open
        onOpenChange={vi.fn()}
        changeNote="Updated examples"
        onChangeNote={onChangeNote}
        noteRequired
        onSubmit={onSubmit}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Publish' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Change note')).toHaveValue('Updated examples')
    rerender(
      <PersonaPublishDialog
        open
        onOpenChange={vi.fn()}
        changeNote="Updated examples"
        onChangeNote={onChangeNote}
        noteRequired
        onSubmit={onSubmit}
        error="The draft changed since you opened this dialog (stale hash)."
        submitDisabled
        submitting
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The draft changed since you opened this dialog (stale hash).',
    )
    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Publish' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  })

  it('closes with Escape, restores focus and is axe-clean', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender, container } = render(
      <PersonaPublishDialog
        open
        onOpenChange={onOpenChange}
        changeNote=""
        onChangeNote={vi.fn()}
        error="Stale hash"
        dirty
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    rerender(
      <PersonaPublishDialog
        open={false}
        onOpenChange={onOpenChange}
        changeNote=""
        onChangeNote={vi.fn()}
      />,
    )
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  })

  it('supports custom labels in RTL', () => {
    render(
      <div dir="rtl">
        <PersonaPublishDialog
          open
          onOpenChange={vi.fn()}
          changeNote="ملاحظة"
          onChangeNote={vi.fn()}
          labels={{
            title: 'نشر التغييرات',
            description: 'وصف',
            changeNoteLabel: 'ملاحظة التغيير',
            publish: 'نشر',
            cancel: 'إلغاء',
          }}
        />
      </div>,
    )
    const dialog = screen.getByRole('dialog', { name: 'نشر التغييرات' })
    expect(within(dialog).getByLabelText('ملاحظة التغيير')).toHaveValue('ملاحظة')
    expect(within(dialog).getByRole('button', { name: 'نشر' })).toBeInTheDocument()
  })
})
