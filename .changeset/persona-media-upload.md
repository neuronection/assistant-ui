---
"@neuronection/assistant-ui": patch
---

Persona media upload and asset rendering for plan 253:

- `PersonaAvatarPicker` / `PersonaTagEditor`: optional async `onUpload`
  handler (receives the `File` plus kind/size/crop/`onProgress` context,
  returns a data URL or `{ asset_id, url, thumb_url?, data_url? }`), busy
  `aria-busy` + live progress state, typed inline errors including upload
  failure, local-encode fallback on upload failure/unavailable, drag/drop and
  paste input, keyboard-accessible square crop/zoom preview dialog, optional
  mobile `capture`, 44 px touch targets, and asset-reference values/props
  (`PersonaMediaValue`, `assetId`, `thumbUrl`, `onChangeAsset`).
- Same-origin persona media URL validation and contract mapping helpers
  (`isSafePersonaMediaUrl`/`safePersonaMediaUrl`, `personaMediaPath`,
  `personaMediaSrc`, `personaAvatarFromContract`/`personaAvatarToContract`,
  `personaTagImageFromContract`/`personaTagImageToContract`); remote origins,
  `javascript:`, SVG and malformed paths stay rejected.
- `PersonaSwitcher` avatars and `PersonaCardGrid`/`PersonaTagChip` media render
  validated relative/same-origin asset URLs (plus `avatarAssetId`/
  `avatarThumbUrl` and tag `assetId`/`url`/`thumbUrl`) lazily with
  deterministic icon/initial fallback on error and no external fetch.
- New Ladle stories (`persona-fields--asset-values`,
  `persona-fields--upload-flow`), docs, README, accessibility notes and
  CHANGELOG updates; visual baselines for the two new stories need refreshing.
