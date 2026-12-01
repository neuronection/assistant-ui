---
"@neuronection/assistant-ui": patch
---

Use the 🇨🇳 region flag for `zh-Hans` (plan 78, amended UX-1). The family ships only Simplified Chinese today, and a flag renders unchanged in every consumer, including the shared `Combobox`, where a script glyph cannot be chipped. The `badge` field and its precedence stay in the catalog and helper, unused, reserved for `zh-Hant` (`简`/`繁`).
