---
"@neuronection/assistant-ui": patch
---

`PersonaSwitcher` and `PersonaPickerScreen`: hide the search field behind a header search toggle by default (`searchCollapsible`, `searchInitiallyOpen`), clear the query when the search collapses, and raise the picker max height to `min(78vh, 560px)` so more personas fit.

- Picker footer removed; Manage moved to a header icon button beside search; New persona action no longer rendered (`onCreate` retained as a compatibility no-op).
- Picker rows no longer render per-row Duplicate/copy action buttons (duplicate stays in the Manage personas card list/editor); `onDuplicate` retained as a compatibility no-op.
- Picker description copy is now hidden behind an info button in the header instead of always occupying a line.
