import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ChatDrawer } from '../src/components/chat-drawer'

describe('ChatDrawer description', () => {
  it('wires an accessible dialog description when provided', () => {
    render(
      <ChatDrawer
        open
        onOpenChange={() => {}}
        title="Assistant"
        description="Chat with your health records assistant."
        panel={<div>Panel</div>}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Assistant' })
    expect(dialog).toHaveAccessibleDescription('Chat with your health records assistant.')
  })
})
