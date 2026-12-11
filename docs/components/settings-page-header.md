# SettingsPageHeader

Root page header for a settings or admin surface: icon tile, title,
description, an optional **scope label** (the user-facing word — “Personal”,
“Team”, “Instance”) and slots for status badges and actions. Presentational
only; the app supplies every string and control.

Use it inside a settings page or above an out-of-shell admin page. Do not add a
second generic `AdminPageHeader`, and do not render internal “scope” vocabulary
in the scope label — pass the product’s own word.

## import

```ts
import { SettingsPageHeader } from '@neuronection/assistant-ui/settings-page-header'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | — | Decorative icon tile; `aria-hidden`. |
| `title` | `string` | — | Rendered as the page `<h1>`. |
| `description` | `ReactNode` | — | One-line explanation under the title. |
| `scopeLabel` | `ReactNode` | — | Optional scope slot, rendered as an outline badge (e.g. “Personal”, “Instance”). |
| `status` | `ReactNode` | — | Status badges or chips beside the title. |
| `actions` | `ReactNode` | — | Page actions, right-aligned on wide layouts. |
| `className` | `string` | — | Merged onto the root `<header>`. |

Extends `React.ComponentProps<'header'>` (without `title`); `forwardRef` lands
on the header element.

## controlled contract

None. The header renders props and app-composed slots; navigation, permissions
and data stay outside the library.

## labels & i18n

All visible copy arrives through `title`, `description`, `scopeLabel`,
`status` and `actions`; apps translate at the call site. `scopeLabel` is shown
verbatim — pick the product word, not a generic internal scope name.

## examples

minimal:

```tsx
<SettingsPageHeader title={t('users.title')} />
```

scope + actions:

```tsx
<SettingsPageHeader
  icon={ShieldCheck}
  title={t('ai.title')}
  description={t('ai.subtitle')}
  scopeLabel={t('scope.instance')}
  status={<Badge variant="warning">{t('common.readOnly')}</Badge>}
  actions={<Button size="sm">{t('common.edit')}</Button>}
/>
```

## accessibility

Native `<header>` with the page’s `<h1>`; the icon is decorative and the scope
label is text (never color-only). The action slot is app-owned — pass labelled
controls. Axe-clean; see the [matrix row](../accessibility.md#settings-blocks).

## related

[`settings-shell`](./settings-shell.md), [`admin-resource-table`](./admin-resource-table.md),
[`admin-resource-editor`](./admin-resource-editor.md), [`badge`](./badge.md).
