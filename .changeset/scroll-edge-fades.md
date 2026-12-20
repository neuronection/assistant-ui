---
"@neuronection/assistant-ui": minor
---

Scrollable dropdown/list surfaces (Combobox single and multi, CommandList and MultiSelectPicker type-ahead) now show subtle `--as-surface-raised` gradient fades at the top and bottom edges only when the list can scroll in that direction; the fades are decorative (`aria-hidden`, `pointer-events-none`) with `scroll-fade-top`/`scroll-fade-bottom` styling hooks.
