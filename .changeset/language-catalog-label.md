---
"@neuronection/assistant-ui": minor
---

Add the family locale label contract to the `languages` subpath and package root (plan 78 UX-1/UX-2): the vendored catalog now carries `variants` (`zh-Hans` badge 简, `pt-BR` flag 🇧🇷), `findLocaleOption` resolves exact tags before the base language, `localeLabel` returns the primary `label` (`badge/flag + native`), the English `description` second line and an `ariaLabel`, and `localeOptions` supplies ready-made `Combobox` options. `findLocaleOption`, `localeLabel` and `localeOptions` are exported from both `@neuronection/assistant-ui/languages` and the package root. A generated `languages.generated.ts` is kept in sync by `pnpm verify`.
