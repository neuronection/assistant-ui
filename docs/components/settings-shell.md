# SettingsShell

Two-pane settings layout: sticky section nav (icon, label, description per
entry) + content pane. Fully controlled navigation; the router/page state
stays app-side. The layout responds to the shell's **own width** (container
query), not the viewport — beside a docked side panel the page column can be
narrow on a wide screen, and the shell adapts to what it actually gets.

## import

```ts
import {
  SettingsShell,
  type SettingsNavItem,
  type SettingsShellBack,
} from '@neuronection/assistant-ui/settings-shell'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `nav` | `SettingsNavItem[]` | — | `{ id, label, description?, icon?, trailing?, section? }` |
| `active` | `string` | — | active nav id |
| `onNavigate` | `(id: string) => void` | — | |
| `header` | `{ icon?: LucideIcon; title: string }` | — | small header above the nav (rail mode only) |
| `back` | `{ label: string; onBack: () => void; icon?: LucideIcon }` | — | optional controlled Back control rendered at the top of the nav rail/header (both rail and narrow chip modes); no router dependency. Omitted ⇒ layout unchanged. |
| `children` | `ReactNode` | — | content pane (3 of 4 columns in rail mode) |
| `className` | `string` | — | on the outer shell (the size container; the grid lives in component CSS) |
| `navClassName` | `string` | — | on the nav card (e.g. sticky offset) |
| `navAriaLabel` | `string` | `'Settings sections'` | accessible name of the `<nav>`; pass the app-localized string |
| `navTestId` | `string` | — | test hook for the `<nav>` element |

`trailing` is a ReactNode rendered at the entry's trailing edge — use it for
status dots, counts or badges that belong to the nav entry itself rather
than its description. In chip mode the trailing node sits right after the
label; in rail mode it is pushed to the row edge.

`section` renders a group label before the **first** entry carrying it
(SidebarNav's `section` idiom): a muted uppercase divider in rail mode,
hidden in chip mode so the chips keep flowing. Keep entries in contiguous
runs per section — the divider derives from item order, and empty groups
(items filtered out app-side) render nothing.

## layout & theming

All layout is owned by component CSS on `[data-as]` hooks (root
`settings-shell`, body grid `settings-shell-body`, nav `settings-shell-nav`,
nav card `settings-shell-navbox`, entries `settings-shell-navitem`, content
`settings-shell-content`). Host apps compile their own utilities **after**
the library stylesheet, so utility-based column rules would silently
collide — component CSS removes that.

Two modes, switched by a container query on the root:

- **Narrow** (shell < `48rem` wide — small windows, phones, or a docked
  side panel squeezing the page): the nav renders as a **wrapping chip row**
  (icons + labels, descriptions and header hidden) above the full-width
  content pane.
- **Rail** (shell ≥ `48rem`): the classic 1+3 grid — sticky vertical nav
  card with descriptions on the left, content pane on the right.

Browsers without container-query support render the narrow layout (usable
everywhere). Apps should not restyle the grid; the mode hooks exist for
tests and exceptional overrides via app CSS targeting `[data-as]`.

## controlled contract

`active` + `onNavigate` — the library renders no routes. Content pane
switching is app-side (`active === 'models' ? <ModelsTab/> : …`). `back` is
optional and controlled: the host supplies the localized label and handler
(for example history-aware Back to app) and the library only renders the
button; the default arrow icon can be overridden with `back.icon`.

## labels & i18n

`header.title`, nav labels/descriptions and `navAriaLabel` are app strings; the
nav defaults to the English `aria-label="Settings sections"` — pass a
translated `navAriaLabel` when the app localizes its chrome.

## examples

minimal:

```tsx
<SettingsShell
  nav={[{ id: 'general', label: 'General' }]}
  active={tab}
  onNavigate={setTab}
>
  {tab === 'general' && <GeneralTab />}
</SettingsShell>
```

realistic (study `SettingsPage.tsx` shape):

```tsx
<SettingsShell
  nav={[
    { id: 'providers', label: t('settings.providers'), icon: Plug, description: t('settings.providersHint') },
    { id: 'models', label: t('settings.models'), icon: Boxes },
    { id: 'tasks', label: t('settings.tasks'), icon: ListChecks },
  ]}
  active={tab}
  onNavigate={setTab}
  header={{ icon: KeyRound, title: t('settings.title') }}
>
  {tab === 'providers' ? <ProvidersTab /> : tab === 'models' ? <ModelsTab /> : <TasksTab />}
</SettingsShell>
```

sectioned (career's settings rail shape):

```tsx
<SettingsShell
  nav={[
    { id: 'account', label: t('nav.account'), section: t('nav.personal') },
    { id: 'notifications', label: t('nav.notifications'), section: t('nav.personal') },
    { id: 'ai', label: t('nav.ai'), section: t('nav.aiAndTools') },
    { id: 'users', label: t('nav.users'), section: t('nav.administration') },
  ]}
  active={tab}
  onNavigate={setTab}
  header={{ title: t('nav.settings') }}
>
  {content}
</SettingsShell>
```

## accessibility

See [accessibility.md](../accessibility.md#navigation--structure):
`<nav aria-label>` (default `"Settings sections"`, override with
`navAriaLabel`), active entry `aria-current="page"`, nav entries are native
buttons. The optional `back` control is a native button inside the `<nav>`,
named by its visible `label` (with a decorative icon), keyboard reachable
first and carrying a 44 px `max-sm` target. Section labels are
`role="presentation"` dividers (same as `SidebarNav`) — they do not introduce
list semantics; the entries' own names carry the structure.

## related

[`Breadcrumbs`](./breadcrumbs.md), the
[ai-settings guide](../guides/ai-settings.md) for the tab content.
