import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  AdminResourceEditor,
  type AdminResourceEditorProps,
} from '../src/components/admin-resource-editor'
import { ErrorBanner } from '../src/components/error-banner'

function editor(props: Partial<AdminResourceEditorProps> = {}) {
  return (
    <AdminResourceEditor mode="card" title="Task assignment" {...props}>
      <label htmlFor="model">Model</label>
      <input id="model" defaultValue="gpt" />
    </AdminResourceEditor>
  )
}

describe('AdminResourceEditor', () => {
  it('renders a card shell with save and cancel actions gated on dirty', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const onCancel = vi.fn()
    const { rerender } = render(
      editor({ onSave, onCancel, dirty: false }),
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Task assignment' })).toBeInTheDocument()
    expect(screen.getByLabelText('Model')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalled()

    rerender(editor({ onSave, onCancel, dirty: true }))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSave).toHaveBeenCalled()
  })

  it('renders a save-bar with dirty, saving and saved status', () => {
    const { rerender } = render(
      <AdminResourceEditor mode="save-bar" dirty onSave={vi.fn()}>
        <input aria-label="Name" />
      </AdminResourceEditor>,
    )
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument()
    rerender(
      <AdminResourceEditor mode="save-bar" saving onSave={vi.fn()}>
        <input aria-label="Name" />
      </AdminResourceEditor>,
    )
    expect(screen.getByText('Saving…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    rerender(
      <AdminResourceEditor mode="save-bar" saved onSave={vi.fn()}>
        <input aria-label="Name" />
      </AdminResourceEditor>,
    )
    expect(screen.getByText('Saved')).toBeInTheDocument()
  })

  it('instant mode has no save or cancel controls', () => {
    render(
      <AdminResourceEditor mode="instant" title="Live settings" dirty>
        <input aria-label="Name" />
      </AdminResourceEditor>,
    )
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument()
  })

  it('renders validation and error slots with a retry action', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <AdminResourceEditor
        mode="card"
        onSave={vi.fn()}
        error="Could not save."
        onRetry={onRetry}
        validation={<ErrorBanner message="Name is required." />}
      >
        <input aria-label="Name" />
      </AdminResourceEditor>,
    )
    expect(screen.getByText('Name is required.')).toBeInTheDocument()
    expect(screen.getByText('Could not save.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('submits the form from the keyboard when dirty', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(
      <AdminResourceEditor mode="save-bar" dirty onSave={onSave}>
        <input aria-label="Name" />
      </AdminResourceEditor>,
    )
    screen.getByLabelText('Name').focus()
    await user.keyboard('{Enter}')
    expect(onSave).toHaveBeenCalled()
  })

  it('renders under dir=rtl and passes axe in every mode', async () => {
    const { container, rerender } = render(
      <div dir="rtl">{editor()}</div>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Task assignment' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    rerender(
      <div dir="rtl">
        <AdminResourceEditor mode="instant" title="Live" dirty>
          <input aria-label="Name" />
        </AdminResourceEditor>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
    rerender(
      <div dir="rtl">
        <AdminResourceEditor mode="save-bar" dirty onSave={vi.fn()} error="Boom" onRetry={vi.fn()}>
          <input aria-label="Name" />
        </AdminResourceEditor>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
