# utilities

Non-component exports: the fuzzy search scorer, `cn`, the tokens module,
and the shared reference-data catalogs (countries, languages). The former
are re-exported from the root barrel; `fuzzy` and the catalogs ship as
dedicated subpaths (data-only — never rendered by the library).

## countries (`@neuronection/assistant-ui/countries`)

Source: `src/lib/countries.ts`. The complete officially assigned ISO
3166-1 alpha-2 set (249 entries) as `CountryOption { code, name, flag }`
— `GB` (never `UK`), CLDR English short names, flag = the code-derived
regional-indicator emoji (test-asserted against derivation, so a typo
cannot land). One catalog, consumed
everywhere; provider-style residency fields validate `^[A-Z]{2}$` on
write.

```ts
import {
  COUNTRIES, findCountry, pickCountries, getCountryFlag, countryDisplayName,
} from '@neuronection/assistant-ui/countries'

countryDisplayName('de', 'en-GB')          // 'Germany' via Intl.DisplayNames
getCountryFlag('gr')                       // '🇬🇷' — derived from the code
```

`countryDisplayName` localizes via `Intl.DisplayNames` with the catalog's
English `name` as fallback (`ZZ` → the raw input). Enablement is a
per-usage slice (`pickCountries([...])`), never a catalog toggle; labels
render app-side. Python backends consume the
byte-identical JSON copies shipped in the family templates, not this
package.

## languages (`@neuronection/assistant-ui/languages`)

Source: `src/lib/languages.ts` (generated data:
`src/lib/catalogs/languages.generated.ts`, written from
`src/lib/catalogs/languages.json` by
`scripts/generate-languages-ts.mjs`; `pnpm verify` runs `--check` so the
two cannot drift). `LANGUAGES` is an ISO 639-1 superset of every family
list (43 entries) as `LanguageOption { code, name, nativeName, flag?,
badge? }` — all three Norwegian codes (`nb`/`nn`/`no`), `el`/`he`/`id`
(not the legacy `gr`/`iw`/`in`), `nativeName` is the endonym (picker
label default; flags on languages are a UX choice, omitted where no
country maps cleanly).

Exact locale variants live beside the base list in the vendored catalog
(`variants`): `zh-Hans` (`简体中文`, 🇨🇳) and `pt-BR`
(`português (Brasil)`, flag 🇧🇷). They are deliberately **not** in
`LANGUAGES`, so content-language slices and the base-code invariant stay
intact.

```ts
import {
  LANGUAGES, findLanguage, findLocaleOption, localeLabel, localeOptions,
  pickLanguages, languageDisplayName,
} from '@neuronection/assistant-ui/languages'

findLanguage('pt-BR')?.nativeName          // 'português' (base-only)
findLocaleOption('pt-BR')?.nativeName      // 'português (Brasil)' (exact first)
localeLabel('zh-Hans')?.label              // '🇨🇳 简体中文'
localeLabel('zh-Hans')?.description        // 'Chinese (Simplified)'
localeLabel('en')?.description             // '' (duplicate omitted)
```

### label contract (plan 78 UX-1/UX-2)

`localeLabel(code)` is the one label helper for React, Astro and Electron
(vendored pure `.mjs`; the catalog is an argument):

- `label`: `[badge|flag] nativeName` — the primary line for both the
  trigger and the option (`🇬🇷 Ελληνικά`, `🇨🇳 简体中文`).
- `description`: the English name for a faint second line
  (`Greek`, `Chinese (Simplified)`); `''` when it equals the native name
  (`en` → `🇬🇧 English` + no second line).
- `ariaLabel`: `English — nativeName`, or just the native name when the
  two are equal (`en` → `English`). The badge/flag is decorative and must
  be rendered `aria-hidden`; with `Combobox` pass `ariaLabel` on the option
  so it is authoritative for assistive technology.
- a badge (`简`/`繁`, reserved for a future `zh-Hant`) takes precedence over a flag.
- an unknown code returns `null`; the helper **never selects a language**
  (detection/fallback belongs to the app registry, UX-3).

`findLanguage` trims and collapses locale tags to their base language;
`findLocaleOption` tries the exact variant first, then the base;
`languageDisplayName` mirrors `countryDisplayName` (Intl first, catalog
fallback). Same slice-and-app-side-labels rules as countries.

### pickers (`localeOptions` + `Combobox`)

`localeOptions(codes?)` returns ready-made
[`ComboboxOption`](../components/combobox.md)s — `value` is the catalog
code, `label` the primary line (`🇬🇷 Ελληνικά`), `description` the English
name (omitted when equal, so `en` has no second line) and `ariaLabel`
(`Greek — Ελληνικά`). Pass an ordered code slice; with no argument it uses
the base `LANGUAGES` list:

```tsx
import { Combobox } from '@neuronection/assistant-ui/combobox'
import { localeOptions } from '@neuronection/assistant-ui/languages'

<Combobox
  options={localeOptions(['en', 'el', 'zh-Hans', 'pt-BR'])}
  value={locale}
  onChange={setLocale}
  label={t('settings.language')}
  searchLabel={t('common.search')}
/>
```

The flag/badge in `label` is decorative; `ariaLabel` is authoritative for
assistive technology. `Combobox` applies each option's `ariaLabel` to its
row and, once selected, to the single-select trigger — so the emoji is not
announced. The same `Combobox` serves the header menu and the settings
field in every React surface; exact variants (`zh-Hans`, `pt-BR`) are
supplied by the host's shipped-locale slice.

## fuzzy search (`searchScore`, `fuzzyScore`)

Source: `src/lib/fuzzy.ts`, shipped as the `@neuronection/assistant-ui/fuzzy`
subpath. `Combobox`'s default filter runs `searchScore` against each option's
`label`, `value` and `description`, so the behavior below is what users get
in every combobox-driven picker (`ModelPicker`, `ModelRegistry`'s add-model
modal, apps' own `Combobox` usage).

```ts
import { fuzzyScore, searchScore, typoDistance, beautifyId } from '@neuronection/assistant-ui/fuzzy'
```

- `searchScore(query, target)` → `number | null`. The full pipeline:
  structural match first, then bounded typo tolerance. `null` = no match.
- `fuzzyScore(query, target)` → `number | null`. The structural part only
  (no typo tolerance) — the base of `searchScore`.
- `typoDistance(a, b, max)` → bounded Damerau-Levenshtein distance
  (substitutions, insertions, deletions, transpositions) or `null` when the
  distance exceeds `max` (early exit). Exported for app-side reuse.
- `beautifyId(externalId)` → display name: splits on separators, title-cases
  words and upper-cases known acronyms (`gpt`, `vl`, `ocr`, `llm`, …) —
  `'gpt-4o-mini'` → `'GPT 4o Mini'`, `'qwen2.5-vl:7b'` → `'Qwen2.5 VL 7b'`.
  `ModelRegistry` uses it to seed a model's display label from its id.

### ranking model

Both matching and scoring are case-insensitive. Highest tier wins; ties
within a tier are broken by the bonus arithmetic below.

| tier | base score | when |
|---|---|---|
| exact | `100 + query.length` | query equals target |
| substring | `80 + boundary bonus + query.length` | target contains the query |
| token substring | `60 + boundary bonus` | a whitespace-separated query token is a substring of the target |
| token subsequence | `30 + per-character points` | every query token's characters appear in order |
| typo | `20 + query.length - distance (+6 when matched per-word)` | Damerau-Levenshtein within budget |

Boundary and rhythm bonuses refine the scores inside a tier:

- query at target start: `+8`; right after a separator (`-`, `_`, `.`, `/`,
  space, `:`, `@`): `+6`.
- consecutive matched characters: `+4` per extra consecutive character.

### typo tolerance rules

- Only reached when no structural match exists.
- Queries shorter than **3 characters never typo-match** (`'ab'` vs
  `'ollama'` → `null`) — short queries must be accurate.
- Allowed distance scales with query length: 1 edit for queries < 6 chars,
  2 edits for 6+.
- If the whole target is not within budget, each separator-delimited word of
  the target is checked (`'qwen25-vl'` → typo of the word `qwen2.5` inside
  `qwen2.5-vl:7b`); word-level matches get `+6`.

### examples (asserted in `tests/fuzzy-search.test.ts`)

| query | target | why it matches |
|---|---|---|
| `gemini` | `Gemini` | exact beats substring |
| `gemini` | `Gemini 2.5 Pro` | substring |
| `gemni` | `gemini-2.5-pro` | 1 deletion, within budget |
| `gemeni` | `gemini-2.5-pro` | transposition (Damerau), within budget |
| `vicion` | `vision` | 1 substitution |
| `qwen vl` | `qwen2.5-vl:7b` | token subsequence across separators |
| `embed` | `nomic-embed-text` | token substring after `-` boundary |
| `xyz` | `gemini-2.5-pro` | `null` — no structural or typo match |

Result ordering favors precision: prefixes of words rank above distant typos
(`searchScore('embed', 'embeddings-task')` > `searchScore('embed', 'gemma-27b-text')`),
and `Combobox` breaks score ties alphabetically by label.

### app-side reuse

Anywhere the family ranks user input against ids/labels (e.g. searching a
model catalog in app state, a palette, a command menu):

```ts
import { searchScore } from '@neuronection/assistant-ui'

const entries = [{ id: 'qwen2.5-vl:7b', label: 'Qwen 2.5 VL 7B' }]

export function lookup(query: string) {
  return entries
    .flatMap((entry) => {
      const score = Math.max(
        searchScore(query, entry.label) ?? -1,
        searchScore(query, entry.id) ?? -1,
      )
      return score >= 0 ? [{ ...entry, score }] : []
    })
    .sort((a, b) => b.score - a.score)
}
```

Scoring is synchronous and allocation-light; safe to run per keystroke.

## `cn`

```ts
import { cn } from '@neuronection/assistant-ui'

cn('px-2 py-1', cond && 'bg-[var(--as-primary)]', className)
```

`clsx` + `tailwind-merge`: conditional classes plus conflict resolution — a
later `className` prop replaces only the conflicting utilities, never the
component's own. This is the merge contract for every component (`className`
merges, never replaces).

## tokens entry point

`@neuronection/assistant-ui/tokens` (also re-exported from the root) exports
the token name lists and types that `ThemeScope` consumes:

```ts
import {
  rawTokens,        // '--as-tone-0' … '--as-accent', '--as-ai' (private tier)
  semanticTokens,   // '--as-primary' … '--as-shadow-3' (public tier)
} from '@neuronection/assistant-ui/tokens'
```

Types: `RawTokenName`, `SemanticTokenName`, `ThemeTokenName` (union),
`ThemeTokens` = `Partial<Record<ThemeTokenName, string>>`. Use them to
validate a theme object at compile time:

```ts
import type { ThemeTokens } from '@neuronection/assistant-ui/tokens'

const seasonal: ThemeTokens = { '--as-primary': 'oklch(0.6 0.14 40)' }
```

The full token semantics (two-tier architecture, dark mode, z-index tokens)
are documented in [../theming.md](../theming.md).
