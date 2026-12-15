# Menu

Radix dropdown-menu compound — `Menu`, `MenuTrigger`, `MenuContent`,
`MenuGroup`, `MenuRadioGroup`, `MenuRadioItem`, `MenuItem`, `MenuSeparator`,
`MenuLabel` — plus `ActionMenu`, a self-contained trigger + items-driven menu.
`MenuItem` supports `icon`, `danger` and `pending` (spinner + disabled);
`MenuRadioItem` supports the same plus `menuitemradio` checked state inside
a `MenuRadioGroup` (`value`/`onValueChange`).

## import

```ts
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuGroup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuItem,
  MenuSeparator,
  MenuLabel,
  ActionMenu,
  type MenuRadioItemProps,
  type ActionMenuItem,
} from '@neuronection/assistant-ui/menu'
```

## props — MenuItem

Extends Radix `DropdownMenu.Item` props.

| prop | type | default | notes |
|---|---|---|---|
| `icon` | `LucideIcon` | — | leading icon |
| `danger` | `boolean` | — | danger tint |
| `pending` | `boolean` | — | spinner icon, disabled + `aria-busy` |
| `disabled` | `boolean` | — | forwarded |
| `onSelect` | `() => void` | — | |

## props — MenuRadioGroup / MenuRadioItem

`MenuRadioGroup` wraps Radix `DropdownMenu.RadioGroup`
(`value`/`onValueChange`). `MenuRadioItem` extends Radix
`DropdownMenu.RadioItem` props with `icon`, `danger`, `pending` and
`disabled`; it renders `role="menuitemradio"` with `aria-checked` and a
check indicator. Use it for locale/tabs-style single choice in an overflow
menu; use [`Combobox`](./combobox.md) for a searchable select field.

## props — MenuContent

Radix `Content` props; `sideOffset` defaults to `6`, `collisionPadding` to
`8`. Portals to the body and stacks via `--as-z-popover`.

## props — ActionMenu

| prop | type | default | notes |
|---|---|---|---|
| `label` | `string` | — | trigger accessible name |
| `trigger` | `ReactNode` | — | icon/content inside the round trigger |
| `items` | `ActionMenuItem[]` | — | `{ key, label, icon?, danger?, disabled?, pending?, onSelect }` |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | |
| `triggerClassName` / `panelClassName` | `string` | — | merges |
| `disabled` | `boolean` | `false` | |

## controlled contract

`Menu` (Root) accepts Radix `open`/`onOpenChange` for controlled use;
`ActionMenu` is uncontrolled. Menus ship `modal={false}` where composed
(`ActionMenu`, [`ContextMenu`](./context-menu.md)) so the rest of the app
stays interactive/announced. Items select on click; the trigger opens on
pointerdown (Radix behavior).

## labels & i18n

Item labels + `label` are app strings; translate at the call site.

## examples

minimal (compound):

```tsx
<Menu>
  <MenuTrigger asChild>
    <Button variant="ghost" size="icon" aria-label="More"><MoreHorizontal /></Button>
  </MenuTrigger>
  <MenuContent>
    <MenuLabel>Note</MenuLabel>
    <MenuItem icon={Pencil} onSelect={rename}>{t('common.rename')}</MenuItem>
    <MenuSeparator />
    <MenuItem icon={Trash2} danger onSelect={remove}>{t('common.delete')}</MenuItem>
  </MenuContent>
</Menu>
```

realistic (items-driven, pending state):

```tsx
<ActionMenu
  label={t('common.actions')}
  trigger={<MoreVertical className="size-4" aria-hidden />}
  items={[
    { key: 'export', label: t('common.export'), icon: Download, onSelect: exportItem },
    { key: 'sync', label: t('common.sync'), icon: RefreshCw, pending: syncing, onSelect: sync },
  ]}
/>
```

## accessibility

See [accessibility.md](../accessibility.md#overlays): `role="menu"` /
`menuitem` (and `menuitemradio` with `aria-checked` for `MenuRadioItem`),
ArrowDown moves focus, Enter selects, Escape closes, disabled items carry
`data-disabled` and are not selectable.

## related

[`ContextMenu`](./context-menu.md), [`AiActionsDropdown`](./ai-actions-dropdown.md).
