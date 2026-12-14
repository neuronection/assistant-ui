---
'@neuronection/assistant-ui': minor
---

Consolidated persona/editor additions and fixes:

- `persona-list`: add `PersonaCardGrid` / `PersonaCard` settings card grid
  (responsive card grid via `--as-persona-card-min`, avatar/tags/badges/meta,
  deep-link `hrefFor` with safe relative/same-origin URLs, read-only
  view/open, lifecycle actions with per-action busy state, shared action-rule
  helper, search/tag filters, toolbar/footer slots, badge cap, loading /
  no-results / empty / error precedence).
- `persona-switcher`: `PersonaTrigger` now shows the pending persona identity
  and uses the non-duplicating pending accessible name
  `Persona: {name}. Change persona — Pending, applies from your next message`
  (the badge/tooltip `title` keeps the pending note). The popover is modal
  (`modal`, `aria-modal="true"`, focus trap/restore, background inert), rows
  expose hidden state descriptions, tag filters are compact/collapsible with
  always-available clear + count, unavailable uses warning tone with optional
  `unavailableReason`, and the chevron rotates from expanded state. These are
  deliberate behavior/accessible-name changes for existing consumers.
- `menu`: add additive `MenuRadioGroup` / `MenuRadioItem` radio primitives.
- new `persona-locales`: `PersonaLocalesEditor` (locale menu trigger with
  endonym + ltr code + badge precedence, source-language Combobox, per-locale
  name/description/language-notes fields at 40/120/500, add/remove locale,
  AI-generate slot with per-locale generating/error state).
- `persona-fields`: export shared contract constants and `PERSONA_ACCENTS`,
  add `PersonaAccentPicker`, generic `PersonaIconPicker`,
  `PersonaResponseLanguageField` (Combobox + `localeOptions`, Auto,
  unsupported tag → Auto), avatar `name` fallback, safe URL helpers, and
  client media guards in `encodeImageFile` (raw size, header dimensions/
  pixels, animation rejection before decode; validated data URLs only).
- new `persona-version-history`: `PersonaVersionHistory` and
  `PersonaPublishDialog` (controlled versions/compare/restore/diff slot and
  publish note/required/dirty/submitting/error dialog).
- new `persona-switch-strip`: `PersonaSwitchStrip` covering pending/queued/
  undo/stop-and-switch/blocked/archived/error states with bidi names,
  status/alert roles and dismiss.
- `settings-shell`: additive optional controlled
  `back?: { label, onBack, icon? }` control rendered in the rail/header.
- `chat-drawer`: resize separator now exposes `aria-valuenow`,
  `aria-valuemin` and `aria-valuemax`.
- `tokens`: popover stacking token (`--as-z-popover`) now sits above modal
  (`--as-z-modal`).
- docs: document `Combobox` as the family select primitive (no separate
  `SelectField`).
