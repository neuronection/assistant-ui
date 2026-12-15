# Persona fields

Shared presentational editor fields for persona identity: an avatar picker
that supports guarded client encode or async host upload, square crop/zoom
preview, drag/drop/paste and asset references; a tag editor with icon/logo
editing, async logo upload and inline validation; `PersonaTagChip`; an accent
picker; a generic icon picker; and a response-language field composing
`Combobox` + `localeOptions`. Presentational and controlled — the library
never fetches or writes; hosts supply persistence, upload handlers and i18n.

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
  isPersonaMediaAssetId,
  isSafePersonaHref,
  isSafePersonaImageUrl,
  isSafePersonaMediaUrl,
  personaAvatarFromContract,
  personaAvatarToContract,
  personaMediaAssetId,
  personaMediaPath,
  personaMediaSrc,
  personaTagImageFromContract,
  personaTagImageSrc,
  personaTagImageToContract,
  resolvePersonaAvatarSrc,
  safePersonaDataUrl,
  safePersonaHref,
  safePersonaImageUrl,
  safePersonaMediaUrl,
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
  type EncodeImageFileOptions,
  type PersonaAccent,
  type PersonaAvatarContract,
  type PersonaAvatarPickerLabels,
  type PersonaAccentPickerLabels,
  type PersonaIconPickerOption,
  type PersonaImageCrop,
  type PersonaImageCropLabels,
  type PersonaImageUploadLabels,
  type PersonaMediaAsset,
  type PersonaMediaKind,
  type PersonaMediaValue,
  type PersonaResponseLanguageFieldLabels,
  type PersonaTag,
  type PersonaTagEditorLabels,
  type PersonaTagMediaContract,
  type PersonaUploadContext,
  type PersonaUploadHandler,
  type PersonaUploadResult,
} from '@neuronection/assistant-ui/persona-fields'
```

## props

### `PersonaAvatarPicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `PersonaMediaValue` (`string \| PersonaMediaAsset \| null`) | — | Current avatar as a validated data URL, a validated same-origin media URL (`/api/v1/personas/media/<sha256>(/thumb)?`), an absolute same-origin media URL, desktop's safe local `persona-media://asset/<sha256>(/thumb)?` protocol, or `{ asset_id?, url?, thumb_url?, data_url? }`. Remote origins, `javascript:`, SVG, credentials/port/query/fragment/traversal and malformed paths are not rendered. |
| `assetId` / `thumbUrl` | `string \| null` | — | Optional asset reference fields used when `value` is null/empty; derive `/api/v1/personas/media/<sha256>` when only `assetId` is set, or display `thumbUrl` when supplied. |
| `icon` | `LucideIcon` | `UserRound` | Decorative glyph shown when no avatar is set. |
| `name` | `string` | — | Optional name for the initial-letter fallback preview when no icon/value is set. |
| `accent` | `'primary' \| 'ai' \| 'success' \| 'warning' \| 'neutral'` | `'neutral'` | Token accent for the empty preview. |
| `onChange` | `(src: string \| null) => void` | — | Backward-compatible output: the accepted display source (data URL or same-origin media URL), or `null` on Remove. |
| `onChangeAsset` | `(asset: PersonaMediaAsset \| null) => void` | — | Optional full reference output: `{ data_url }` for a locally encoded image, or `{ asset_id, url, thumb_url?, data_url? }` for an uploaded/asset value; `null` on Remove. |
| `onUpload` | `(file: File, context: PersonaUploadContext) => Promise<PersonaUploadResult>` | — | Optional async upload hook. Context carries `{ kind: 'avatar', maxBytes, size, crop, onProgress(percent \| null) }`; result may be a data URL/media URL string or `{ asset_id?, url?, thumb_url?, data_url? }`. Upload failure falls back to the local encoder unless `fallbackToEncode={false}`. |
| `fallbackToEncode` | `boolean` | `true` | On upload failure/unavailable result, retry through `encodeImageFile`/the built-in encoder; `false` surfaces `errorUploadFailed`. |
| `cropPreview` | `boolean` | `true` | Open the square crop/zoom preview dialog before accepting a selected file; `false` skips straight to encoding/upload. |
| `capture` | `boolean \| 'user' \| 'environment'` | — | Forwarded to the file input for mobile camera capture while `accept` stays `image/png,image/jpeg,image/webp`. |
| `labels` | `Partial<PersonaAvatarPickerLabels>` | English defaults | Label, upload/remove text, hint, errors, upload/progress, drag/drop and crop labels. |
| `disabled` | `boolean` | `false` | Disables upload, drag/drop/paste, remove and crop controls. |
| `encodeImageFile` | `(file: File, crop?: PersonaImageCrop) => Promise<string>` | built-in resize | Injectable encoder for hosts needing a custom pipeline and for tests. Existing `(file) => Promise<string>` encoders remain compatible; the crop argument is passed only when non-default. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-avatar-picker"`). |

The built-in pipeline accepts `image/png`, `image/jpeg` and `image/webp`,
checks the raw file size and header dimensions/pixels/animation before
`FileReader`/decode (rejecting oversized or animated files), applies the
selected square crop/zoom, center-crops to 128×128 on a canvas, emits
`image/webp` when supported (falling back to PNG/JPEG), and enforces the
96 KiB decoded-byte cap. Only validated data URLs and same-origin media paths
render; remote URLs are never allowed. Client checks are a convenience —
server-side decode/re-encode, EXIF stripping and asset auth remain the
enforcement boundary.

Upload/input flow: file-picker selection (with optional `capture`), drag/drop
onto the picker, and clipboard paste all validate the image, open the keyboard
accessible crop preview (focusable crop area with Arrow/Shift+Arrow pan,
`+`/`-`/`0` zoom/reset, a labelled Zoom range slider, Zoom in/out and Reset
crop buttons, Use image / Cancel / Close), then call `onUpload` if supplied or
the local encoder. While uploading the upload button is busy/disabled, Remove
is disabled, and a `role="status"` live region announces `uploading` /
`uploadProgress(percent)`. Typed inline errors (`unsupported`, `too-large`,
`read failed`, `upload failed`) use `role="alert"` and never emit a value.

### `PersonaTagEditor`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tags` | `PersonaTag[]` | — | Controlled tag rows (`{ label, icon?, imageUrl?, assetId?, url?, thumbUrl? }`). |
| `onChange` | `(tags: PersonaTag[]) => void` | — | Emits only valid value-form tags (trimmed label, optional non-empty icon/logo fields); uploaded logos include `imageUrl` plus `assetId`/`url`/`thumbUrl` when present. |
| `maxTags` | `number` | `8` | Maximum tags; pressing Add beyond the limit shows an inline error. |
| `labels` | `Partial<PersonaTagEditorLabels>` | English defaults | Headings, field labels, counters, button names, upload/crop labels and inline errors. |
| `disabled` | `boolean` | `false` | Disables inputs, upload, drag/drop/paste and crop actions. |
| `encodeImageFile` | `(file: File, crop?: PersonaImageCrop) => Promise<string>` | built-in 32×32 resize | Injectable logo encoder; built-in enforces the 32 KiB decoded cap and accepts the same crop options. |
| `onUpload` | `PersonaUploadHandler` | — | Same async upload contract with `kind: 'tag'` and the 32 KiB cap; failure falls back to local encode unless `fallbackToEncode={false}`. |
| `fallbackToEncode` | `boolean` | `true` | Fallback-to-encoder switch for logo uploads. |
| `cropPreview` | `boolean` | `true` | Square crop/zoom preview before accepting a tag logo. |
| `capture` | `boolean \| 'user' \| 'environment'` | — | Forwarded to each logo file input. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-tag-editor"`). |

Each row edits `label` (1..32 characters), optional `icon` (≤16 characters)
and optional logo (`imageUrl`, upload replaces, Remove clears `imageUrl`,
`assetId`, `url` and `thumbUrl`, 32×32, ≤32 KiB decoded). Logos accept
drag/drop and paste on the row with the same crop/upload/progress/error
behavior as the avatar picker. Inline validation covers empty labels,
case-insensitive duplicate labels, too-long label/icon values, over-max tags
and logo type/size/upload errors. Invalid drafts stay visible locally for
correction but are excluded from emitted values.

### `PersonaTagChip`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tag` | `PersonaTag` | — | `{ label, icon?, imageUrl?, assetId?, url?, thumbUrl? }`; label is authored data, never translated. |
| `size` | `'sm' \| 'md'` | `'sm'` | Chip density. |
| `className` | `string` | — | Merged onto the root (`data-as="persona-tag-chip"`). |

Logo images resolve from validated data URLs or same-origin media paths
(`imageUrl`/`url`/`thumbUrl`/derived `assetId`), load lazily
(`loading="lazy"`, `decoding="async"`) and fall back to the tag icon on error
or unsafe/remote URLs. Logos and icons are decorative (`alt=""` /
`aria-hidden`); the label carries the text.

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
| `encodeImageFile(file, options)` | Browser-only canvas resize helper (`{ size, maxBytes, quality?, maxSourceBytes?, maxSourceDimension?, maxSourcePixels?, crop? }`), returning a data URL or rejecting with `PersonaImageError`. Checks raw size and image header dimensions/animation before `FileReader`/decode. `crop` is `{ zoom, offsetX, offsetY }` with zoom 1–3 and offsets −0.5..0.5. |
| `PersonaImageError` | Error with `code: 'unsupported' \| 'too-large' \| 'decode' \| 'upload'`. |
| `dataUrlByteLength(dataUrl)` | Approximate decoded byte length of a base64 data URL. |
| `isPersonaImageType(type)` | True for `image/png`, `image/jpeg`, `image/webp`. |
| `isPersonaMediaAssetId(value)` / `personaMediaPath(assetId, thumb?)` | Validate a 64-hex SHA-256 asset id and build `/api/v1/personas/media/<sha256>(/thumb)?`. |
| `isSafePersonaMediaUrl(url)` / `safePersonaMediaUrl(url)` | Accept relative `/api/v1/personas/media/<sha256>(/thumb)?`, absolute same-origin URLs with that path, or desktop's safe local `persona-media://asset/<sha256>(/thumb)?` protocol (exact lowercase scheme/host, 64-hex sha256, optional `/thumb`; no query/hash/userinfo/port/traversal); reject remote hosts, other hosts/schemes, protocol-relative and unsafe schemes. Returns the normalized relative path for API URLs or the canonical `persona-media://` URL for local assets. |
| `isSafePersonaImageUrl(url)` / `safePersonaImageUrl(url)` | Accept validated `data:image/(png\|jpeg\|webp);base64,…`, same-origin media URLs or the safe local `persona-media://asset/<sha256>(/thumb)?` protocol; no remote URLs, SVG, GIF or `javascript:`. |
| `safePersonaDataUrl(url)` | Accept only the validated data-URL form. |
| `personaMediaSrc(value, { thumb? })` / `personaMediaAssetId(value)` | Resolve a `PersonaMediaValue` to a safe display source (preferring media URL, then data URL, then thumb/derived path; `thumb: true` prefers `thumb_url`) and extract its asset id. |
| `resolvePersonaAvatarSrc(persona, { thumb? })` / `personaTagImageSrc(tag, { thumb? })` | Resolve list/switcher/card avatar (`avatarUrl`/`avatarAssetId`/`avatarThumbUrl`) and tag (`imageUrl`/`assetId`/`url`/`thumbUrl`) sources. |
| `personaAvatarFromContract(avatar)` / `personaAvatarToContract(value)` | Map `{ data_url }` or `{ asset_id, url }` contract avatar objects to/from picker values; remote/invalid URLs map to `null`. |
| `personaTagImageFromContract(tag)` / `personaTagImageToContract(tag)` | Map `{ image_url }` or `{ asset_id, url }` tag image contract fields to/from tag media fields. |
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

Both fields are controlled: `value`/`tags` in, `onChange`/`onChangeAsset` out.
The editor keeps transient drafts plus a `lastEmitted` record so invalid local
edits stay visible while valid value-form tags are emitted; when the host
supplies a different `tags` array it replaces the drafts. `onChange` remains
string-compatible: it emits a data URL, same-origin media URL or safe local
`persona-media://asset/<sha256>(/thumb)?` URL (or `null` on remove).
`onChangeAsset` emits the full normalized asset reference for hosts
that store `asset_id`/`url` per the persona contract; use
`personaAvatarToContract`/`personaTagImageToContract` to serialize the
`{ data_url }` vs `{ asset_id, url }` forms and the reverse helpers to map
server DTOs back into picker values.

The library never draws from remote origins or uploads by itself: bytes come
from local files selected/pasted/dropped by the user, the host's `onUpload`
handler, or validated data URLs; the host owns persistence, auth and asset
cleanup. Editor-polish primitives outside media editing (summary rows, JSON
preview, sticky save footer) are intentionally not part of this module; hosts
compose those from the existing library primitives.

## label / i18n contract

All visible strings come from `labels` (partial merge over English defaults).
`PersonaAvatarPickerLabels`: `label`, `upload`, `remove`, `hint`,
`errorUnsupportedType`, `errorTooLarge`, `errorReadFailed`,
`errorUploadFailed`, `uploading`, `uploadProgress(percent)`, `dropActive`,
`cropTitle`, `cropDescription`, `cropArea`, `cropZoom`, `cropZoomIn`,
`cropZoomOut`, `cropReset`, `cropApply`, `cropCancel`, `cropClose`.
`PersonaTagEditorLabels`: `label`, `hint(maxTags)`, `addTag`, `empty`,
`labelField`, `iconField`, `iconPlaceholder`, `logoField`, `uploadLogo`,
`removeLogo(label)`, `removeTag(tag)`, `count(count, maxTags)`,
`errorEmptyLabel`, `errorDuplicateLabel(label)`, `errorLabelTooLong`,
`errorIconTooLong`, `errorMaxTags(maxTags)`, `errorLogoUnsupportedType`,
`errorLogoTooLarge`, `errorLogoReadFailed`, plus the shared upload/crop
labels (`errorUploadFailed`, `uploading`, `uploadProgress`, `dropActive`,
`cropTitle`, `cropDescription`, `cropArea`, `cropZoom`, `cropZoomIn`,
`cropZoomOut`, `cropReset`, `cropApply`, `cropCancel`, `cropClose`).
Tag labels and icons are authored data and are never translated by the
library.

## examples

minimal:

```tsx
<PersonaAvatarPicker
  value={personaAvatarFromContract(persona.avatar)}
  icon={persona.icon}
  accent={persona.accent}
  onChange={(src) => saveAvatar(src ? personaAvatarToContract(src) : null)}
  onChangeAsset={(asset) => saveAvatar(asset)}
/>

<PersonaTagEditor
  tags={persona.tags}
  maxTags={8}
  onChange={(tags) => savePersona({ ...persona, tags })}
/>
```

async upload with contract mapping, progress and local fallback:

```tsx
<PersonaAvatarPicker
  value={personaAvatarFromContract(persona.avatar)}
  icon={persona.icon}
  accent={persona.accent}
  onChange={(src) => setDraftAvatar(src)}
  onChangeAsset={(asset) => setDraftAvatarAsset(asset)}
  onUpload={async (file, { kind, onProgress }) => {
    onProgress(10)
    const form = new FormData()
    form.append('file', file)
    const response = await fetch(`/api/v1/personas/media?kind=${kind}`, {
      method: 'POST',
      body: form,
    })
    if (!response.ok) throw new Error('upload failed')
    onProgress(100)
    return (await response.json()) as {
      asset_id: string
      url: string
      thumb_url?: string
    }
  }}
  labels={{
    upload: t('personas.avatar.upload'),
    errorUploadFailed: t('personas.avatar.uploadFailed'),
    cropTitle: t('personas.avatar.crop'),
  }}
/>
```

realistic (translating labels and composing chips/list rows):

```tsx
<PersonaTagEditor
  tags={tags}
  onChange={setTags}
  onUpload={uploadPersonaTagLogo}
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
Upload/Remove/Add/row controls are native buttons reachable in DOM order with
44 px `max-sm` targets and reduced-motion guards. Inline validation and upload
errors use `role="alert"`; busy uploads expose `aria-busy` on the upload button
and a `role="status"` live progress message; drag/drop announces through an
sr-only status. The crop dialog uses `Modal`/Radix Dialog semantics (named
title/description, focus trap, Escape/Close) with a focusable crop area
(Arrow/Shift+Arrow pan, `+`/`-`/`0` zoom/reset), a labelled Zoom range slider,
named Zoom in/out/Reset buttons and visible Use image/Cancel actions. Card and
chip media render validated data URLs or same-origin asset paths only, load
lazily and fall back to the icon/initial deterministically on error.
`PersonaAccentPicker` and `PersonaIconPicker` are labelled `role="radiogroup"`
sets with `role="radio"`/`aria-checked`, roving tabindex and Arrow/Home/End
navigation; accent options carry visible labels and 44 px targets.
`PersonaResponseLanguageField` inherits the `Combobox` keyboard contract and
always exposes Auto. Clean under jest-axe with all fields visible, errors
present and the crop dialog open. See
[accessibility.md](../accessibility.md#inputs) and the switcher's
[persona-switcher](./persona-switcher.md).

## related

[`persona-switcher`](./persona-switcher.md), [`input`](./input.md),
[`button`](./button.md), [`badge`](./badge.md).
