---
"@neuronection/assistant-ui": minor
---

Add the shared admin-surface kit: `SettingsPageHeader` with a user-facing
scope-label slot, `AdminResourceTable` (controlled search/sort/filter/page,
status/scope/default badges, row actions, bulk selection with a cap,
empty/loading/error states) and `AdminResourceEditor` (`instant` / `save-bar` /
`card` modes). `SettingsShell` gains `navAriaLabel`, and `ConfirmationModal`
gains a typed-echo variant for irreversible actions. Presentational only —
apps keep fetching, authz, stores, routing and i18n.
