---
"@neuronection/assistant-ui": minor
---

Add the persona UI kit: `persona-switcher` (`PersonaSwitcher`,
`PersonaTrigger`, `PersonaAvatar`, `PersonaScopeBadge`, `PersonaPickerScreen` —
grouped searchable picker with scope/default/pending/archived markers,
row-level defaults and duplicate, locked rows, popover/inline variants and
loading/empty/error states), `template-prompt-field` (`TemplatePromptField` —
plain-text prompt editor with `{{variable}}` chips inserted at the caret,
contract-aligned validation (unknown tokens, unclosed/unsupported syntax,
100-substitution cap, UTF-8 byte soft/hard budgets, invalid encoding) and a
preview slot) and `tool-access-matrix` (`ToolAccessMatrix` — grouped tool
switches with risk and approval badges, named unavailable reasons, fixed
always-on rows, an indeterminate group select-all and an
“Unavailable — remove” row for selected keys no longer in the catalog).
Presentational and controlled only — apps keep persona APIs, resolution, authz,
routing and i18n.
