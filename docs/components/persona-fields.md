# Persona fields

Shared presentational editor fields for persona identity: an avatar picker
that crops and encodes a 128×128 image, a tag editor with icon/logo editing
and inline validation, `PersonaTagChip`, an accent picker, a generic icon
picker, and a response-language field composing `Combobox` + `localeOptions`.
Presentational and controlled — no fetches, stores or network calls.

## import

```ts
import {
  PersonaAccentPicker,
  PersonaAvatarPicker,
  PersonaIconPicker,
  PersonaResponseLanguageField,
  PersonaTagEditor,
  PersonaTagChip,
  PersonaImageError,
  encodeImageFile,
  dataUrlByteLength,
  isPersonaImageType,
  isSafePersonaHref,
  isSafePersonaImageUrl,
  safePersonaHref,
  safePersonaImageUrl,
  PERSONA_ACCENTS,
  PERSONA_AVATAR_MAX_BYTES,
  PERSONA_AVATAR_SIZE,
  PERSONA_DESCRIPTION_MAX,
  PERSONA_NAME_MAX,
  PERSONA_LANGUAGE_NOTES_MAX,
  PERSONA_PROMPT_SOFT_MAX,
  PERSONA_PROMPT_HARD_MAX,
  PERSONA_LOCALE_NAME_MAX,
  PERSONA_LOCALE_DESCRIPTION_MAX,
  PERSONA_LOCALE_LANGUAGE_NOTES_MAX,
  type PersonaAccent,
  type PersonaTag,
  type PersonaAvatarPickerLabels,
  type PersonaAccentPickerLabels,
  type PersonaIconPickerOption,
  type PersonaResponseLanguageFieldLabels,
  type PersonaTagEditorLabels,
  type EncodeImageFileOptions,
} from '@neuronection/assistant-ui/persona-fields'
```

## props

### `PersonaAvatarPicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | — | Current avatar as a validated `data:image/(png\|jpeg\|webp);base64,...` URL, or `null`. Unsafe/remote URLs are not rendered. |
| `icon` | `LucideIcon` | `UserRound` | Decorative glyph shown when no avatar is set. |
| `name` | `string` | — | Optional name for the initial-letter fallback preview when no icon/value is set. |
| `accent` | `'primary' \| 'ai' \| 'success' \| 'warning' \| 'neutral'` | `'neutral'` | Token accent for the empty preview. |
| `onChange` | `(dataUrl: string \| null) => void` | — | Called with the resized data URL after upload, or `null` on Remove. |
| `labels` | `Partial<PersonaAvatarPickerLabels>` | English defaults | Label, upload/remove button text, hint and inline errors. |
| `disabled` | `boolean` | `false` | Disables upload and remove controls. |
| `encodeImageFile` | `(file: File) => Promise<string>` | built-in 128×128 resize | Injectable encoder for hosts needing a custom pipeline and for tests. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-avatar-picker"`). |

The built-in pipeline accepts `image/png`, `image/jpeg` and `image/webp`,
checks the raw file size and header dimensions/pixels before `FileReader`/
image decode (rejecting oversized or animated files), center-crops to 128×128
on a canvas, emits `image/webp` when supported (falling back to PNG/JPEG),
and enforces the 96 KiB decoded-byte cap. Unsupported types, unreadable
images and over-cap results emit an inline `role="alert"` error and never
call `onChange`. Only validated data URLs render; remote URLs are never
allowed. Client checks are a convenience — server-side decode/re-encode and
EXIF stripping remain the enforcement boundary.

### `PersonaTagEditor`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tags` | `PersonaTag[]` | — | Controlled tag rows. |
| `onChange` | `(tags: PersonaTag[]) => void` | — | Emits only valid value-form tags (trimmed label, optional non-empty icon/imageUrl) after edits. |
| `maxTags` | `number` | `8` | Maximum tags; pressing Add beyond the limit shows an inline error. |
| `labels` | `Partial<PersonaTagEditorLabels>` | English defaults | Headings, field labels, counters, button names and inline errors. |
| `disabled` | `boolean` | `false` | Disables inputs and actions. |
| `encodeImageFile` | `(file: File) => Promise<string>` | built-in 32×32 resize | Injectable logo encoder; built-in enforces the 32 KiB decoded cap. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-tag-editor"`). |

Each row edits `label` (1..32 characters), optional `icon` (≤16 characters)
and optional logo (`imageUrl`, upload removes/replaces, 32×32, ≤32 KiB
decoded). Inline validation covers empty labels, case-insensitive duplicate
labels, too-long label/icon values, over-max tags and logo type/size errors.
Invalid drafts stay visible locally for correction but are excluded from
emitted values.

### `PersonaTagChip`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tag` | `PersonaTag` | — | `{ label, icon?, imageUrl? }`; label is authored data, never translated. |
| `size` | `'sm' \| 'md'` | `'sm'` | Chip density. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-tag-chip"`). |

`PersonaTag` is `{ label: string; icon?: string; imageUrl?: string }`.
Logo images and icons are decorative (`alt=""` / `aria-hidden`); the label
carries the text.

### `PersonaAccentPicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `PersonaAccent` | — | Controlled accent (`primary`, `ai`, `success`, `warning`, `neutral`). |
| `onChange` | `(accent: PersonaAccent) => void` | — | Emits the selected accent. |
| `labels` | `Partial<PersonaAccentPickerLabels> & { accents?: Partial<Record<PersonaAccent, string>> }` | English defaults | Group label and per-accent visible labels. |
| `disabled` | `boolean` | `false` | Disables all swatches. |
| `className` | `string` | — | Merged onto the `role="radiogroup"` root. |

Swatches show a token mark plus label, are `role="radio"` with `aria-checked`
and roving tabindex, support Arrow/Home/End selection and carry 44 px minimum
targets.

### `PersonaIconPicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `PersonaIconPickerOption[]` | — | `{ key, icon: LucideIcon, label }[]` supplied by the host palette. |
| `value` | `string \| null` | — | Selected key or `null`. |
| `onChange` | `(key: string \| null) => void` | — | Emits the selected key or `null` from clear. |
| `labels` | `Partial<PersonaIconPickerLabels>` | English defaults | `label` and `clear`. |
| `disabled` | `boolean` | `false` | Disables options and clear. |
| `clearable` | `boolean` | `true` | Shows the clear button when a value is selected. |

Generic radiogroup keyboard contract (Arrow/Home/End; native click/Space/
Enter) over the host-provided palette, with icon-only options named from
`option.label` plus a labelled Clear action.

### `PersonaResponseLanguageField`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | — | Stored language tag; `'auto'`, empty, `null` or an unsupported tag resolves to Auto. |
| `onChange` | `(value: string) => void` | — | Emits a catalog locale code or `'auto'` (including clear). |
| `label` / `hideLabel` | `string` / `boolean` | `'Reply language'` / `false` | Visible/accessible field label. |
| `disabled` / `clearable` | `boolean` / `boolean` | `false` / `true` | Disables the trigger or offers clear (only when not Auto). |
| `codes` | `string[]` | base catalog | Optional ordered locale slice passed to `localeOptions`. |
| `labels` | `Partial<PersonaResponseLanguageFieldLabels>` | English defaults | Label, Auto label, placeholders, clear/empty/search labels. |

Composes [`Combobox`](./combobox.md) with `localeOptions()`; options show the
endonym as the primary line and English as the secondary description, with
Auto prepended. Unsupported stored tags display Auto instead of an unknown
value.

### helpers & constants

| Export | Description |
| --- | --- |
| `encodeImageFile(file, options)` | Browser-only canvas resize helper (`{ size, maxBytes, quality?, maxSourceBytes?, maxSourceDimension?, maxSourcePixels? }`), returning a data URL or rejecting with `PersonaImageError`. Checks raw size and image header dimensions/animation before `FileReader`/decode. |
| `PersonaImageError` | Error with `code: 'unsupported' \| 'too-large' \| 'decode'`. |
| `dataUrlByteLength(dataUrl)` | Approximate decoded byte length of a base64 data URL. |
| `isPersonaImageType(type)` | True for `image/png`, `image/jpeg`, `image/webp`. |
| `isSafePersonaImageUrl(url)` / `safePersonaImageUrl(url)` | Accepts only validated `data:image/(png\|jpeg\|webp);base64,…` URLs; no remote URLs. |
| `isSafePersonaHref(href)` / `safePersonaHref(href)` | Accepts relative links and same-origin http(s) URLs; rejects `javascript:`, `data:`, protocol-relative and other unsafe schemes. |
| `PERSONA_ACCENTS` | The five contract accents. |
| `PERSONA_NAME_MAX` / `PERSONA_DESCRIPTION_MAX` / `PERSONA_LANGUAGE_NOTES_MAX` | `40` / `120` / `500`. |
| `PERSONA_LOCALE_NAME_MAX` / `PERSONA_LOCALE_DESCRIPTION_MAX` / `PERSONA_LOCALE_LANGUAGE_NOTES_MAX` | `40` / `120` / `500` (locale fields). |
| `PERSONA_PROMPT_SOFT_MAX` / `PERSONA_PROMPT_HARD_MAX` | `4000` / `8192`. |
| `PERSONA_AVATAR_SIZE` / `PERSONA_AVATAR_MAX_BYTES` | `128` / `96 * 1024`. |
| `PERSONA_IMAGE_MAX_SOURCE_BYTES` / `PERSONA_IMAGE_MAX_SOURCE_DIMENSION` / `PERSONA_IMAGE_MAX_SOURCE_PIXELS` | `5 MiB` / `4096` / `16,000,000`. |
| `PERSONA_TAG_IMAGE_SIZE` / `PERSONA_TAG_IMAGE_MAX_BYTES` | `32` / `32 * 1024`. |
| `PERSONA_TAG_LABEL_MAX` / `PERSONA_TAG_ICON_MAX` / `PERSONA_MAX_TAGS` | `32` / `16` / `8`. |

## controlled contract

Both fields are controlled: `value`/`tags` in, `onChange` out. The editor
keeps transient drafts plus a `lastEmitted` record so invalid local edits
stay visible while valid value-form tags are emitted; when the host supplies a
different `tags` array it replaces the drafts. The avatar picker never uploads
anything — the host receives a data URL and owns persistence. The library
never draws from the network; the only image bytes are the host's own data
URLs and local files selected by the user.

## label / i18n contract

All visible strings come from `labels` (partial merge over English defaults).
`PersonaAvatarPickerLabels`: `label`, `upload`, `remove`, `hint`,
`errorUnsupportedType`, `errorTooLarge`, `errorReadFailed`.
`PersonaTagEditorLabels`: `label`, `hint(maxTags)`, `addTag`, `empty`,
`labelField`, `iconField`, `iconPlaceholder`, `logoField`, `uploadLogo`,
`removeLogo(label)`, `removeTag(tag)`, `count(count, maxTags)`,
`errorEmptyLabel`, `errorDuplicateLabel(label)`, `errorLabelTooLong`,
`errorIconTooLong`, `errorMaxTags(maxTags)`, `errorLogoUnsupportedType`,
`errorLogoTooLarge`, `errorLogoReadFailed`. Tag labels and icons are
authored data and are never translated by the library.

## examples

minimal:

```tsx
<PersonaAvatarPicker
  value={persona.avatar?.data_url ?? null}
  icon={persona.icon}
  accent={persona.accent}
  onChange={(dataUrl) =>
    savePersona({ ...persona, avatar: dataUrl ? { data_url: dataUrl } : null })
  }
/>

<PersonaTagEditor
  tags={persona.tags}
  maxTags={8}
  onChange={(tags) => savePersona({ ...persona, tags })}
/>
```

realistic (translating labels and using the shared chip in a preview):

```tsx
<PersonaTagEditor
  tags={tags}
  onChange={setTags}
  labels={{
    label: t('personas.tags'),
    addTag: t('personas.tags.add'),
    errorDuplicateLabel: (label) => t('personas.tags.duplicate', { label }),
    errorMaxTags: (max) => t('personas.tags.max', { max }),
  }}
/>
<div className="flex flex-wrap gap-1">
  {tags.map((tag) => (
    <PersonaTagChip key={tag.label} tag={tag} />
  ))}
</div>
```

## accessibility

Both editors are labelled `role="group"` regions (`aria-labelledby`); the
hidden file inputs are non-focusable and `aria-hidden`, while the visible
Upload buttons are native buttons and labelled inputs are reachable in DOM
order. Inline validation errors use `role="alert"`; the processing button
carries `aria-busy`. `PersonaAccentPicker` and `PersonaIconPicker` are
labelled `role="radiogroup"` sets with `role="radio"`/`aria-checked`, roving
tabindex and Arrow/Home/End navigation; accent options carry visible labels
and 44 px targets. `PersonaResponseLanguageField` inherits the `Combobox`
keyboard contract and always exposes Auto. Clean under jest-axe with all
fields visible and with errors present. See
[accessibility.md](../accessibility.md#inputs) and the switcher's
[persona-switcher](./persona-switcher.md).

## related

[`persona-switcher`](./persona-switcher.md), [`input`](./input.md),
[`button`](./button.md), [`badge`](./badge.md).
