---
"@neuronection/assistant-ui": patch
---

Combobox visual grids widen to the trigger width (capped at 36rem) with a taller scroll area (`max-h-[min(60vh,30rem)]`) so multi-row preview tiles have room without scrolling; options accept `triggerPreview` to supply a compact selected-trigger glyph when the tile preview is sized larger.
