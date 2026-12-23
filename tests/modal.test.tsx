import { describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from '../src/components/modal/Modal'
import { PanelModal } from '../src/components/modal/PanelModal'
import { Button } from '../src/components/button/Button'

function DemoModal() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button>Open</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Dialog title</ModalTitle>
          <ModalDescription>Dialog description</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="outline">Dismiss</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

describe('Modal', () => {
  it('opens on trigger click and renders title, description and close button', async () => {
    const user = userEvent.setup()
    render(<DemoModal />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Dialog title' })).toBeInTheDocument()
    expect(screen.getByText('Dialog description')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the trigger (keyboard)', async () => {
    const user = userEvent.setup()
    render(<DemoModal />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes via the built-in close button', async () => {
    const user = userEvent.setup()
    render(<DemoModal />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.click(await screen.findByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opened dialog has no axe violations', async () => {
    const user = userEvent.setup()
    const { container } = render(<DemoModal />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('ModalBody renders a neutral body region and merges className', async () => {
    render(
      <Modal open onOpenChange={() => {}}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>T</ModalTitle>
          </ModalHeader>
          <ModalBody data-testid="body" className="grid gap-2">
            <p>Body content</p>
          </ModalBody>
        </ModalContent>
      </Modal>,
    )
    await screen.findByRole('dialog')
    const body = screen.getByTestId('body')
    expect(body).toHaveAttribute('data-as', 'modal-body')
    expect(body).toHaveClass('grid')
    expect(screen.getByText('Body content')).toBeInTheDocument()
  })

  it('ModalContent is padded by default and the parts carry no padding', async () => {
    render(
      <Modal open onOpenChange={() => {}}>
        <ModalContent data-testid="content">
          <ModalHeader data-testid="header">
            <ModalTitle>T</ModalTitle>
          </ModalHeader>
          <ModalBody data-testid="body">b</ModalBody>
          <ModalFooter data-testid="footer">f</ModalFooter>
        </ModalContent>
      </Modal>,
    )
    await screen.findByRole('dialog')
    const content = screen.getByTestId('content')
    expect(content).toHaveClass('p-6')
    expect(content).toHaveClass('gap-4')
    expect(screen.getByTestId('header').className).not.toMatch(/p-6|px-6|pb-4/)
    expect(screen.getByTestId('body').className).not.toMatch(/p-6|px-6|pb-6/)
    expect(screen.getByTestId('footer').className).not.toMatch(/p-6|pt-0/)
  })

  it('padding="none" opts out for full-bleed dialogs', async () => {
    render(
      <Modal open onOpenChange={() => {}}>
        <ModalContent padding="none" data-testid="content">
          <p>Full-bleed</p>
        </ModalContent>
      </Modal>,
    )
    await screen.findByRole('dialog')
    const content = screen.getByTestId('content')
    expect(content).not.toHaveClass('p-6')
    expect(content).not.toHaveClass('gap-4')
  })
})

describe('PanelModal', () => {
  it('renders title, body and footer with a close button', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="Details" footer={<button>Save</button>}>
        <p>Panel body</p>
      </PanelModal>,
    )
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Details')).toBeInTheDocument()
    expect(screen.getByText('Panel body')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('hideHeader keeps a floating close button', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="Hidden" hideHeader>
        <p>Body</p>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('renders a description and wires it as the dialog description', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="Record" description="Clinical patient records">
        <p>Body</p>
      </PanelModal>,
    )
    const dialog = await screen.findByRole('dialog')
    const description = screen.getByText('Clinical patient records')
    expect(description).toHaveAttribute('data-as', 'modal-description')
    expect(dialog).toHaveAttribute('aria-describedby', description.id)
  })

  it('leaves aria-describedby unset when there is no description', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="No description">
        <p>Body</p>
      </PanelModal>,
    )
    const dialog = await screen.findByRole('dialog')
    expect(dialog).not.toHaveAttribute('aria-describedby')
  })

  it('renders exactly one close control with a header', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="One close">
        <p>Body</p>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    expect(screen.getAllByRole('button', { name: 'Close' })).toHaveLength(1)
  })

  it('bodyFill makes the body the fill region above the footer', async () => {
    render(
      <PanelModal
        open
        onOpenChange={() => {}}
        title="Fill"
        bodyFill
        bodyClassName="p-0"
        footer={<button>Save</button>}
      >
        <div data-testid="child">Form</div>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    const body = screen.getByTestId('child').parentElement!
    expect(body).toHaveClass('min-h-0', 'flex-auto', 'flex', 'flex-col', 'overflow-hidden', 'p-0')
    expect(body).not.toHaveClass('flex-1')
    expect(body).not.toHaveClass('pt-10')
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('keeps the hideHeader top reserve unless bodyFill is used', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="Reserve" hideHeader>
        <div data-testid="child">Body</div>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    expect(screen.getByTestId('child').parentElement).toHaveClass('pt-10')
  })

  it('Escape closes via onOpenChange (keyboard)', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <PanelModal open onOpenChange={onOpenChange} title="Esc">
        <button>Focusable</button>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('headerActions render in the header', async () => {
    render(
      <PanelModal
        open
        onOpenChange={() => {}}
        title="T"
        headerActions={<button type="button">Act</button>}
      >
        <p>b</p>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    expect(screen.getByRole('button', { name: 'Act' })).toBeInTheDocument()
  })

  it('size applies the desktop max-width', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="Wide" size="3xl">
        <p>b</p>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    expect(document.body.querySelector('[data-as="panel-modal"]')).toHaveClass('sm:max-w-4xl')
    // Same size name maps to the same width as ModalContent.
    cleanup()
    render(
      <Modal defaultOpen>
        <ModalContent size="3xl">
          <ModalHeader><ModalTitle>Same scale</ModalTitle></ModalHeader>
        </ModalContent>
      </Modal>,
    )
    expect(document.body.querySelector('[data-as="modal"]')).toHaveClass('max-w-4xl')
  })

  it('open state has no axe violations', async () => {
    render(
      <PanelModal open onOpenChange={() => {}} title="A11y" footer={<button>Ok</button>}>
        <p>body</p>
      </PanelModal>,
    )
    await screen.findByRole('dialog')
    expect(await axe(document.body)).toHaveNoViolations()
  })
})

describe('overlay positioning (TW3 collision guard)', () => {
  it('ModalContent centers via inset + auto margins, not translate utilities', async () => {
    render(
      <Modal open onOpenChange={() => {}}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>T</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    )
    await screen.findByRole('dialog')
    const dialog = document.body.querySelector('[data-as="modal"]')!
    expect(dialog).toHaveClass('inset-0')
    expect(dialog).toHaveClass('m-auto')
    expect(dialog.className).not.toMatch(/translate/)
  })

  it('PanelModal centers via inset + auto margins on desktop, not translate utilities', async () => {
    render(<PanelModal open onOpenChange={() => {}} title="T"><p>b</p></PanelModal>)
    await screen.findByRole('dialog')
    const panel = document.body.querySelector('[data-as="panel-modal"]')!
    expect(panel.className).not.toMatch(/translate/)
    expect(panel.className).toMatch(/sm:m[xy]-auto/)
  })
})


describe('Modal long localized titles', () => {
  it('wraps long titles/descriptions without clipping and stays axe-clean', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Modal>
        <ModalTrigger asChild>
          <Button>Open long</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>
              {'Μια πολύ μακριά τοπικοποιημένη επικεφαλίδα διαλόγου που πρέπει να αναδιπλώνεται σε πολλές γραμμές'}
            </ModalTitle>
            <ModalDescription>
              {'Eine sehr lange lokalisierte Beschreibung, die den Dialog nicht abschneiden darf und umbrechen muss.'}
            </ModalDescription>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    )
    await user.click(screen.getByRole('button', { name: 'Open long' }))
    const heading = await screen.findByRole('heading')
    expect(heading.className).toMatch(/break-words/)
    expect(heading.className).toMatch(/leading-snug/)
    expect(await axe(container)).toHaveNoViolations()
  })
})
