# Persona fields

Shared presentational editor fields for persona identity: an avatar picker
that crops and encodes a 128×128 image, a tag editor with icon/logo editing
and inline validation, and `PersonaTagChip` for rendering a persona tag
consistently in the switcher and editors. Presentational and controlled — no
fetches, stores or network calls.

## import

```ts
import {
  PersonaAvatarPicker,
  PersonaTagEditor,
  PersonaTagChip,
  PersonaImageError,
  encodeImageFile,
  dataUrlByteLength,
  isPersonaImageType,
  type PersonaTag,
  type PersonaAvatarPickerLabels,
  type PersonaTagEditorLabels,
  type EncodeImageFileOptions,
} from '@neuronection/assistant-ui/persona-fields'
```

## props

### `PersonaAvatarPicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | — | Current avatar as a `data:image/(png\|jpeg\|webp);base64,...` URL, or `null`. |
| `icon` | `LucideIcon` | `UserRound` | Decorative glyph shown when no avatar is set. |
| `accent` | `'primary' \| 'ai' \| 'success' \| 'warning' \| 'neutral'` | `'neutral'` | Token accent for the empty preview. |
| `onChange` | `(dataUrl: string \| null) => void` | — | Called with the resized data URL after upload, or `null` on Remove. |
| `labels` | `Partial<PersonaAvatarPickerLabels>` | English defaults | Label, upload/remove button text, hint and inline errors. |
| `disabled` | `boolean` | `false` | Disables upload and remove controls. |
| `encodeImageFile` | `(file: File) => Promise<string>` | built-in 128×128 resize | Injectable encoder for hosts needing a custom pipeline and for tests. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-avatar-picker"`). |

The built-in pipeline accepts `image/png`, `image/jpeg` and `image/webp`,
reads the file with `FileReader`, center-crops to 128×128 on a canvas, emits
`image/webp` when supported (falling back to PNG/JPEG), and enforces the
96 KiB decoded-byte cap. Unsupported types, unreadable images and over-cap
results emit an inline `role="alert"` error and never call `onChange`.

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

### helpers & constants

| Export | Description |
| --- | --- |
| `encodeImageFile(file, options)` | Browser-only canvas resize helper (`{ size, maxBytes, quality? }`), returning a data URL or rejecting with `PersonaImageError`. |
| `PersonaImageError` | Error with `code: 'unsupported' \| 'too-large' \| 'decode'`. |
| `dataUrlByteLength(dataUrl)` | Approximate decoded byte length of a base64 data URL. |
| `isPersonaImageType(type)` | True for `image/png`, `image/jpeg`, `image/webp`. |
| `PERSONA_AVATAR_SIZE` / `PERSONA_AVATAR_MAX_BYTES` | `128` / `96 * 1024`. |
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
carries `aria-busy`. Clean under jest-axe with all fields visible and with
errors present. See [accessibility.md](../accessibility.md#inputs) and the
switcher's [persona-switcher](./persona-switcher.md).

## related

[`persona-switcher`](./persona-switcher.md), [`input`](./input.md),
[`button`](./button.md), [`badge`](./badge.md).
