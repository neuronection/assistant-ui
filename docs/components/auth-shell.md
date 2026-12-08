# AuthShell

Presentational chrome for **login, register and setup** surfaces: a compact
brand header, interface-language picker, a link back to the main site, a
centered content card and a footer with links and version. No full app
navigation before authentication — the shell is intentionally quiet.

## import

```ts
import { AuthShell, type AuthShellLanguage, type AuthShellLink } from '@neuronection/assistant-ui/auth-shell'
```

## props

| prop | type | default | notes |
|---|---|---|---|
| `children` | `ReactNode` | — | the login/register/setup card |
| `logo` | `ReactNode` | — | brand mark (`CareerMark`/`StudyMark`/`HealthMark` or an icon) |
| `appName` | `string` | — | product name in the header |
| `tagline` | `string` | — | short line under the name |
| `homeHref` | `string` | — | “back to the main site” link |
| `homeLabel` | `string` | `'Home'` | link text |
| `languages` | `AuthShellLanguage[]` | — | `{ id, label, flag?, badge?, description?, ariaLabel? }` |
| `language` | `string` | — | controlled current language id |
| `onLanguageChange` | `(id) => void` | — | selecting a language reports out |
| `languageLabel` | `string` | `'Interface language'` | accessible name when the trigger has no selected `ariaLabel` |
| `languageSearchLabel` / `languageSearchPlaceholder` / `languageEmptyLabel` | `string` | — | forwarded to the combobox |
| `links` | `AuthShellLink[]` | — | footer links; `{ href, label, external?, icon? }` |
| `version` | `string` | — | footer version line (`v…`) |
| `footerNote` | `ReactNode` | — | extra footer line |
| `copyright` | `ReactNode` | — | copyright line |
| `navigationLabel` | `string` | `'Account and help'` | accessible name of the header/footer nav groups |
| `className` / `contentClassName` | `string` | — | shell / card width |

## layout

- **Header:** brand left; language picker and home link right. Wraps on narrow
  screens.
- **Main:** centered, `max-w-md` content by default (`contentClassName` can
  widen it).
- **Footer:** optional link row, version, note and copyright. Renders only when
  at least one footer prop is given.

## controlled contract

Language is fully controlled: `language` in, `onLanguageChange` out. The shell
never persists a locale, fetches, or knows the app's i18n engine. The host
applies the choice to its locale store and passes the current id back.

The language picker reuses the library `Combobox`; `ariaLabel` on each option
becomes the trigger's accessible name once selected (`English — Ελληνικά`),
so pass `localeOptions()` output or the same fields from `localeLabel`.

## labels & i18n

`appName`, `tagline`, `homeLabel`, `links[].label`, footer copy and every
language row are app strings. Only the defaults above are English.

## examples

```tsx
<AuthShell
  logo={<CareerMark size={28} />}
  appName="Career Assistant"
  tagline="Find the work you love"
  homeHref="https://neuronection.com"
  homeLabel={t('auth.mainSite')}
  language={locale}
  onLanguageChange={(next) => void setLocale(next)}
  languages={localeOptions([...SUPPORTED_LOCALES])}
  links={[
    { href: 'https://github.com/neuronection/career-assistant', label: 'GitHub', external: true },
    { href: 'https://neuronection.com/privacy', label: t('auth.privacy'), external: true },
  ]}
  version={packageJson.version}
>
  <div className="rounded-lg border bg-[var(--as-surface)] p-6 shadow-lg">
    <LoginForm … />
  </div>
</AuthShell>
```

## accessibility

Landmarks are `<header>`, `<main>` and `<footer>`; header/footer links sit in
named `<nav>` groups. The language trigger and search field are named; links
are native anchors. The overlay-open axe test is part of the suite. Do not nest
another `<main>` inside `children`.

## related

[`LoginForm`](./login-form.md), [`RegisterForm`](./register-form.md),
[`Combobox`](./combobox.md), [`Logo`](./logo.md).
