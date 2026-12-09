import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { PanelModal } from '../src/components/modal/PanelModal'

describe('PanelModal', () => {
  function renderPanel() {
    return render(
      <PanelModal
        open
        onOpenChange={() => {}}
        title="Edit AI Engineer for this CV"
        description="Edits here apply to this CV only."
        footer={<button type="button">Save for this CV</button>}
      >
        <label>
          Title
          <input defaultValue="AI Engineer" />
        </label>
      </PanelModal>,
    )
  }

  it('uses an auto flex basis for the body so WebKit does not collapse it', () => {
    renderPanel()
    const body = document.querySelector('[data-as="panel-modal-body"]')
    expect(body).not.toBeNull()
    expect(body).toHaveClass('flex-auto')
    expect(body).not.toHaveClass('flex-1')
    expect(screen.getByText('Title')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { baseElement } = renderPanel()
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})
