import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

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

describe('PersonaSwitchStrip', () => {
  it.each(states)('renders the %s state with the right live role', (state) => {
    render(
      <PersonaSwitchStrip state={state} pendingName="Research" activeName="Coach" />,
    )
    const strip = document.querySelector('[data-as="persona-switch-strip"]')!
    expect(strip).toHaveAttribute('data-state', state)
    const isAlert = state === 'blocked' || state === 'error'
    expect(strip).toHaveAttribute('role', isAlert ? 'alert' : 'status')
    expect(strip).toHaveAttribute('aria-live', isAlert ? 'assertive' : 'polite')
    expect(strip.querySelector('bdi')).toBeTruthy()
    expect(strip.textContent).toContain('Research')
  })

  it('wires state-appropriate actions and busy disables them', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    const onStopAndSwitch = vi.fn()
    const onRetry = vi.fn()
    const onDismiss = vi.fn()
    const { rerender } = render(
      <PersonaSwitchStrip
        state="pending"
        pendingName="Research"
        activeName="Coach"
        onUndo={onUndo}
        onStopAndSwitch={onStopAndSwitch}
        onRetry={onRetry}
        onDismiss={onDismiss}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onUndo).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Stop and switch' }))
    expect(onStopAndSwitch).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByRole('button', { name: 'Retry' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)

    rerender(
      <PersonaSwitchStrip
        state="error"
        pendingName="Research"
        onRetry={onRetry}
        onUndo={onUndo}
        busy
      />,
    )
    const retry = screen.getByRole('button', { name: 'Retry' })
    expect(retry).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveAttribute('aria-busy', 'true')
    expect(
      screen.queryByRole('button', { name: 'Undo' }),
    ).not.toBeInTheDocument()
  })

  it('supports labels, reasons, keyboard activation and 44px touch hooks', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <PersonaSwitchStrip
        state="blocked"
        pendingName="Research"
        activeName="Coach"
        reason="Reply is still running."
        onRetry={onRetry}
        labels={{
          blocked: (pending) => `Blocked ${pending}`,
          retryAction: 'Try again',
        }}
      />,
    )
    const strip = screen.getByRole('alert')
    expect(strip).toHaveTextContent('Blocked Research')
    expect(strip).toHaveTextContent('Reply is still running.')
    const retry = screen.getByRole('button', { name: 'Try again' })
    retry.focus()
    await user.keyboard('{Enter}')
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(retry.className).toContain('max-sm:min-h-11')
    expect(strip.className).toContain('motion-reduce:transition-none')
  })

  it('isolates bidi names and is axe-clean in every state and RTL', async () => {
    for (const state of states) {
      const { container, unmount } = render(
        <div dir="rtl">
          <PersonaSwitchStrip
            state={state}
            pendingName="بحث"
            activeName="Coach"
            onUndo={vi.fn()}
            onStopAndSwitch={vi.fn()}
            onRetry={vi.fn()}
            onDismiss={vi.fn()}
          />
        </div>,
      )
      expect(container.querySelector('bdi')).toHaveTextContent('بحث')
      expect(await axe(container)).toHaveNoViolations()
      unmount()
    }
  })

  it('does not create a second live announcement from a trigger-like name prop', () => {
    render(
      <PersonaSwitchStrip state="pending" pendingName="Research" />,
    )
    expect(document.querySelectorAll('[aria-live]')).toHaveLength(1)
    expect(document.querySelector('[data-as="persona-switch-strip"]')).toHaveAttribute(
      'role',
      'status',
    )
  })
})
