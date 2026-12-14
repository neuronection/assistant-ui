import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import {
  ActionMenu,
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from '../src/components/menu/Menu'
import { ContextMenu, type ContextMenuEntry } from '../src/components/context-menu/ContextMenu'
import { Trash2, EllipsisVertical } from 'lucide-react'
import { Button } from '../src/components/button/Button'

describe('Menu / ActionMenu', () => {
  it('opens on click and selects an item with the keyboard', async () => {
    const user = userEvent.setup()
    const onRename = vi.fn()
    const onDelete = vi.fn()
    render(
      <ActionMenu
        label="Item actions"
        trigger={<span>open</span>}
        items={[
          { key: 'rename', label: 'Rename', onSelect: onRename },
          { key: 'delete', label: 'Delete', danger: true, onSelect: onDelete },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Item actions' }))
    const rename = await screen.findByRole('menuitem', { name: 'Rename' })
    rename.focus()
    await user.keyboard('{Enter}')
    expect(onRename).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  it('ArrowDown moves focus between items and Escape closes (keyboard)', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(
      <Menu>
        <MenuTrigger asChild>
          <Button variant="outline">Actions</Button>
        </MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={() => {}}>Duplicate</MenuItem>
          <MenuItem danger icon={Trash2} onSelect={onDelete}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>,
    )
    await user.click(screen.getByRole('button', { name: 'Actions' }))
    await screen.findByRole('menuitem', { name: 'Duplicate' })
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onDelete).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  it('disabled items are not selectable', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <ActionMenu
        label="Actions"
        trigger={<span>open</span>}
        items={[{ key: 'x', label: 'Blocked', disabled: true, onSelect }]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Actions' }))
    const item = await screen.findByRole('menuitem', { name: 'Blocked' })
    expect(item).toHaveAttribute('data-disabled')
    await user.click(item)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('open menu has no axe violations', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ActionMenu
        label="Actions"
        trigger={<span>open</span>}
        items={[{ key: 'a', label: 'One', onSelect: () => {} }]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Actions' }))
    await screen.findByRole('menuitem', { name: 'One' })
    await waitFor(() => expect(document.querySelector('[data-as="menu"]')).toBeInTheDocument())
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('ContextMenu', () => {
  it('renders items at coordinates and selects via keyboard', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    const onClose = vi.fn()
    render(
      <ContextMenu
        x={40}
        y={40}
        items={[
          { key: 'open', label: 'Open', onSelect: onOpen },
          { key: 'none', label: 'Unavailable', disabled: true, onSelect: () => {} },
        ]}
        onClose={onClose}
      />,
    )
    const open = await screen.findByRole('menuitem', { name: 'Open' })
    open.focus()
    await user.keyboard('{Enter}')
    expect(onOpen).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('Escape closes and reports onClose (keyboard)', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(
      <ContextMenu
        x={10}
        y={10}
        items={[{ key: 'a', label: 'Act', onSelect: () => {} }]}
        onClose={onClose}
      />,
    )
    await screen.findByRole('menuitem', { name: 'Act' })
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
    rerender(
      <ContextMenu x={10} y={10} items={[]} onClose={onClose} />,
    )
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  it('open state has no axe violations', async () => {
    const { container } = render(
      <ContextMenu
        x={10}
        y={10}
        items={[{ key: 'a', label: 'Act', onSelect: () => {} }]}
        onClose={() => {}}
      />,
    )
    await screen.findByRole('menuitem', { name: 'Act' })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('separator entries render a non-focusable divider between item groups', async () => {
    const user = userEvent.setup()
    const onExclude = vi.fn()
    const onOpenPage = vi.fn()
    const items: ContextMenuEntry[] = [
      { key: 'inc', label: 'Include', onSelect: () => {} },
      { key: 'exc', label: 'Exclude', onSelect: onExclude },
      { key: 'sep', separator: true },
      { key: 'details', label: 'Details', onSelect: () => {} },
      { key: 'page', label: 'Open page', onSelect: onOpenPage },
    ]
    const { rerender } = render(
      <ContextMenu x={10} y={10} items={items} onClose={() => {}} />,
    )
    await screen.findByRole('menuitem', { name: 'Include' })
    const sep = screen.getByRole('separator')
    const exclude = screen.getByRole('menuitem', { name: 'Exclude' })
    const page = screen.getByRole('menuitem', { name: 'Open page' })
    expect(sep).not.toHaveAttribute('tabindex')
    expect(screen.getAllByRole('menuitem')).toHaveLength(4)
    const order = [exclude, sep, page].map((el) => el.compareDocumentPosition(sep) & Node.DOCUMENT_POSITION_FOLLOWING)
    expect(order[0]).toBeTruthy()
    expect(order[2]).toBeFalsy()

    page.focus()
    await user.keyboard('{Enter}')
    expect(onOpenPage).toHaveBeenCalledOnce()
    expect(onExclude).not.toHaveBeenCalled()

    rerender(<ContextMenu x={10} y={10} items={[]} onClose={() => {}} />)
    expect(screen.queryAllByRole('menuitem')).toHaveLength(0)
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })

  it('grouped menu has no axe violations', async () => {
    const { container } = render(
      <ContextMenu
        x={10}
        y={10}
        items={[
          { key: 'a', label: 'Act', onSelect: () => {} },
          { key: 'sep', separator: true },
          { key: 'b', label: 'Navigate', onSelect: () => {} },
        ]}
        onClose={() => {}}
      />,
    )
    await screen.findByRole('menuitem', { name: 'Act' })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('item clicks do not bubble to the host the menu overlays (plan 188)', async () => {
    const user = userEvent.setup()
    const onHostClick = vi.fn()
    render(
      <div onClick={onHostClick}>
        <ContextMenu
          x={10}
          y={10}
          items={[{ key: 'a', label: 'Act', onSelect: () => {} }]}
          onClose={() => {}}
        />
      </div>,
    )
    await user.click(await screen.findByRole('menuitem', { name: 'Act' }))
    expect(onHostClick).not.toHaveBeenCalled()
  })
})

describe('ActionMenu / MenuItem highlight', () => {
  const renderMenu = () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    render(
      <ActionMenu
        label="Actions for Org OpenAI"
        trigger={<EllipsisVertical aria-hidden />}
        items={[
          { key: 'edit', label: 'Edit', onSelect: onEdit },
          { key: 'delete', label: 'Delete', danger: true, onSelect: onDelete },
        ]}
      />,
    )
    return { onEdit, onDelete }
  }

  it('pointer hover sets data-highlighted — the hover tint fires', async () => {
    const user = userEvent.setup()
    renderMenu()
    await user.click(screen.getByRole('button', { name: /actions for/i }))
    const item = await screen.findByRole('menuitem', { name: 'Edit' })
    expect(item).not.toHaveAttribute('data-highlighted')
    await user.hover(item)
    expect(item).toHaveAttribute('data-highlighted')
  })

  it('the danger item tints its own danger highlight on hover', async () => {
    const user = userEvent.setup()
    renderMenu()
    await user.click(screen.getByRole('button', { name: /actions for/i }))
    const item = await screen.findByRole('menuitem', { name: 'Delete' })
    await user.hover(item)
    expect(item).toHaveAttribute('data-highlighted')
    expect(item.className).toContain('data-[highlighted]:bg-[var(--as-danger)]/10')
  })

  it('has no accessibility violations while open', async () => {
    const user = userEvent.setup()
    renderMenu()
    await user.click(screen.getByRole('button', { name: /actions for/i }))
    const menu = await screen.findByRole('menu')
    expect(await axe(menu)).toHaveNoViolations()
  })
})

describe('MenuRadioGroup / MenuRadioItem', () => {
  it('renders menuitemradio checked state and selects with keyboard', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Menu>
        <MenuTrigger asChild>
          <Button variant="outline">Locale</Button>
        </MenuTrigger>
        <MenuContent>
          <MenuRadioGroup value="en" onValueChange={onValueChange}>
            <MenuRadioItem value="en">English</MenuRadioItem>
            <MenuRadioItem value="el">Ελληνικά</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    )
    await user.click(screen.getByRole('button', { name: 'Locale' }))
    const english = await screen.findByRole('menuitemradio', { name: 'English' })
    expect(english).toHaveAttribute('aria-checked', 'true')
    const greek = screen.getByRole('menuitemradio', { name: 'Ελληνικά' })
    expect(greek).toHaveAttribute('aria-checked', 'false')
    greek.focus()
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('el')
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })

  it('supports disabled radio items and arrow navigation', async () => {
    const user = userEvent.setup()
    render(
      <Menu>
        <MenuTrigger asChild>
          <Button variant="outline">Locale</Button>
        </MenuTrigger>
        <MenuContent>
          <MenuRadioGroup value="a" onValueChange={() => {}}>
            <MenuRadioItem value="a">Alpha</MenuRadioItem>
            <MenuRadioItem value="b" disabled>
              Blocked
            </MenuRadioItem>
            <MenuRadioItem value="c">Gamma</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    )
    await user.click(screen.getByRole('button', { name: 'Locale' }))
    await screen.findByRole('menuitemradio', { name: 'Alpha' })
    expect(screen.getByRole('menuitemradio', { name: 'Blocked' })).toHaveAttribute(
      'data-disabled',
    )
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitemradio', { name: 'Alpha' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitemradio', { name: 'Gamma' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
