# PersonaLocalesEditor

Controlled localized-versions editor for personas: an active-locale menu
(radio menu) showing endonym + code + state badge, a source-language
`Combobox`, per-locale name/description/language-notes fields with contract
limits, add/remove locale controls, and a reserved AI-generate action slot
with per-locale state. Presentational only — no network or AI calls are made
by the library.

## import

```ts
import {
  PersonaLocalesEditor,
  type PersonaLocaleRow,
  type PersonaLocaleSource,
  type PersonaLocaleStatus,
  type PersonaLocalesEditorLabels,
  type PersonaLocalesEditorProps,
} from '@neuronection/assistant-ui/persona-locales'
import {
  PERSONA_LOCALE_NAME_MAX,
  PERSONA_LOCALE_DESCRIPTION_MAX,
  PERSONA_LOCALE_LANGUAGE_NOTES_MAX,
} from '@neuronection/assistant-ui/persona-fields'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `locales` | `PersonaLocaleRow[]` | — | Controlled locale rows. |
| `activeLocale` | `string` | — | Selected locale code. |
| `onActiveLocaleChange` | `(locale: string) => void` | — | Reports menu selection. |
| `sourceLocale` | `string` | — | Source language code (receives the Source badge). |
| `onSourceLocaleChange` | `(locale: string) => void` | — | When omitted, the source-language `Combobox` renders disabled with a hint. |
| `sourceLocaleOptions` | `ComboboxOption[]` | `localeOptions()` | Optional ordered source-language options. |
| `availableLocales` | `string[]` | — | Codes offerable in the add-locale picker (existing codes are filtered out). |
| `onAddLocale` | `(locale: string) => void` | — | Shows the add-locale controls when provided with `availableLocales`. |
| `onRemoveLocale` | `(locale: string) => void` | — | Shows Remove when the active row is not `removable: false`. |
| `onChange` | `(locale: string, patch: Partial<PersonaLocaleRow>) => void` | — | Field edits (`name`, `description`, `languageNotes`). |
| `generateAction` | `(locale: string) => void` | — | Reserved AI-generate slot; the library never calls AI itself. |
| `generatingLocale` | `string \| null` | `null` | Locale currently generating (button busy; other generation actions disabled while any generation is active). |
| `generationErrors` | `Record<string, string>` | — | Per-locale generation error text rendered as `role="alert"` for the active locale. |
| `generateDisabledReason` | `string` | — | Visible reason + disabled generate action. |
| `maxLengths` | `{ name?: number; description?: number; languageNotes?: number }` | `40` / `120` / `500` | Overrides for contract limits. |
| `disabled` / `readOnly` | `boolean` / `boolean` | `false` | Disables all controls (no visual read-only distinction). |
| `labels` | `Partial<PersonaLocalesEditorLabels>` | English defaults | All visible copy and accessible names. |
| `error` | `string \| null` | `null` | Form-level `role="alert"` message. |

### `PersonaLocaleRow`

| Field | Type | Description |
| --- | --- | --- |
| `locale` | `string` | Locale code (catalog code or variant). |
| `name` / `description` / `languageNotes` | `string` | Authored locale content; fields enforce 40 / 120 / 500. |
| `source` | `'authored' \| 'machine' \| 'source'` | Provenance marker. |
| `status` | `'published' \| 'needs-review' \| string` | Publication/review state. |
| `localized` | `boolean` | `false` marks not-localized when no content exists or explicitly. |
| `removable` | `boolean` | `false` hides Remove for that row (host-controlled, including source rows). |

Badge precedence in the trigger and menu: `source` (source locale or
`source: 'source'`) → `authored`/`machine` → `needs-review` → `not localized`
→ `published`. Endonyms are rendered inside `<bdi>`; locale codes are
rendered `dir="ltr"`. Placeholders in non-source rows show the source row’s
value (`Source: …`).

## controlled contract

Everything is controlled: the host owns `locales`, `activeLocale`,
`sourceLocale`, generation state and persistence. The add-locale picker keeps
its pending selection locally until Add fires `onAddLocale(code)`. Source
rows are removable only when the host leaves `removable` true; the component
does not infer source-row locking.

Contract limit note: the library enforces 40/120/500 for locale name,
description and language notes; product backends that still store older
limits must align with the shared constants when adopting this editor.

## label / i18n contract

`labels` merges over English defaults: `title`, `localeSwitcherLabel`,
`localeOptionLabel(endonym, code, badge?)`, badges (`sourceBadge`,
`authoredBadge`, `machineBadge`, `needsReviewBadge`, `notLocalizedBadge`,
`publishedBadge`), `sourceLanguageLabel`, `sourceLanguagePlaceholder`,
`sourceLanguageDisabledHint`, `nameLabel`, `descriptionLabel`,
`languageNotesLabel`, `sourceFallback(value)`, `nameTooLong(max)`,
`descriptionTooLong(max)`, `languageNotesTooLong(max)`, `generate`,
`generating`, `generateNamed(locale)`, `addLocaleLabel`,
`addLocalePlaceholder`, `addLocale`, `removeLocale`,
`removeNamed(locale)`, `empty`. Locale endonyms/names/content are authored
data, never translated by the library.

## examples

```tsx
<PersonaLocalesEditor
  locales={locales}
  activeLocale={active}
  onActiveLocaleChange={setActive}
  sourceLocale={persona.sourceLocale}
  onSourceLocaleChange={setSourceLocale}
  availableLocales={['it', 'pt', 'zh-Hans']}
  onAddLocale={(locale) => addLocale(locale)}
  onRemoveLocale={(locale) => removeLocale(locale)}
  onChange={(locale, patch) => updateLocale(locale, patch)}
  generateAction={(locale) => requestTranslation(locale)}
  generatingLocale={generatingLocale}
  generationErrors={generationErrors}
  labels={{
    title: t('personas.locales.title'),
    sourceLanguageLabel: t('personas.locales.sourceLanguage'),
    generate: t('personas.locales.generate'),
  }}
/>
```

## accessibility

The active locale is a menu button (`aria-expanded` via the Radix menu
trigger) opening `menuitemradio` items with `aria-checked`; Arrow keys move,
Enter selects, Escape closes and returns focus to the trigger. Field errors
and form/generation errors use `role="alert"`; the generating button carries
`aria-busy` and is disabled. Codes are `dir="ltr"` inside a logical-start
layout, endonyms use `<bdi>`, and controls meet 44 px `max-sm` targets.
Disabled source selection keeps its label and hint visible. Clean under
jest-axe closed/open, RTL, read-only and error states; see
[accessibility.md](../accessibility.md#settings-blocks).

## related

[`persona-fields`](./persona-fields.md), [`persona-list`](./persona-list.md),
[`persona-switcher`](./persona-switcher.md), [`menu`](./menu.md),
[`combobox`](./combobox.md), [`languages`](../guides/utilities.md).
