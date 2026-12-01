/**
 * Shared language catalog: an ISO 639-1 superset (43 entries)
 * with English name + nativeName (endonym — the default picker label)
 * and an optional `flag` or `badge` (presentational only; omitted where
 * no uncontroversial primary exists — ar, ca, sw, ta). Exact locale
 * variants (`zh-Hans`, `pt-BR`) live outside `LANGUAGES` in the vendored
 * catalog; `findLanguage` stays base-only, `findLocaleOption` resolves
 * exact tags first. Data-only export (library ADR-006; family ADR-0024).
 * Consumed via the `@neuronection/assistant-ui/languages` subpath.
 *
 * `nb` (Bokmål) and `no` (macro) both exist; STT surfaces may prefer
 * `nb` where the provider distinguishes. Locale-tag lookups use the
 * language subtag (`pt-BR` → `pt`) for `findLanguage`; the label contract
 * (plan 78 UX-1/UX-2) is `findLocaleOption` / `localeLabel`.
 * `pickLanguages` preserves caller order — Greek-first slices stay
 * Greek-first.
 */

import {
  findLocaleOption as findLocaleOptionIn,
  localeLabel as localeLabelIn,
  type CatalogLanguage,
  type LanguageCatalog,
  type LocaleLabel,
} from './locale-label.mjs'
import {
  LANGUAGES as GENERATED_LANGUAGES,
  VARIANTS,
} from './catalogs/languages.generated'
import type { ComboboxOption } from '../components/combobox'

export interface LanguageOption {
  code: string
  name: string
  nativeName: string
  flag?: string
  badge?: string
}

export type { CatalogLanguage, LanguageCatalog, LocaleLabel }

export const LANGUAGES: LanguageOption[] = GENERATED_LANGUAGES

const CATALOG: LanguageCatalog = {
  templateVersion: 2,
  languages: LANGUAGES,
  variants: VARIANTS,
}

export function findLanguage(code?: string): LanguageOption | undefined {
  if (!code) return undefined
  const base = code.trim().toLowerCase().split('-')[0]
  return LANGUAGES.find((entry) => entry.code === base)
}

export function isLanguageCode(code?: string): boolean {
  return findLanguage(code) !== undefined
}

export function pickLanguages(codes: string[]): LanguageOption[] {
  const picked: LanguageOption[] = []
  for (const code of codes) {
    const entry = findLanguage(code)
    if (entry) picked.push(entry)
    else console.warn(`[assistant-ui] pickLanguages: unknown language code ${code}`)
  }
  return picked
}

/** Exact locale variant first (`pt-BR`, `zh-Hans`), then its base
 * language (`pt`, `zh`), else `null`. Labelling only — never selects a
 * UI language (plan 78). */
export function findLocaleOption(code?: string): CatalogLanguage | null {
  if (!code) return null
  return findLocaleOptionIn(CATALOG, code)
}

/** The family label contract for a locale code: `label` is the primary
 * line (`[badge|flag] nativeName`), `description` is the faint English
 * name (`''` when it equals the native name), `ariaLabel` is
 * `English — native`. The badge/flag is decorative — callers hide it
 * from assistive technology. `null` for an unknown code. */
export function localeLabel(code: string): LocaleLabel | null {
  return localeLabelIn(CATALOG, code)
}

/** Ready-made `ComboboxOption[]` for the family `Combobox`: `value` is
 * the catalogue code, `label` the primary `[badge|flag] nativeName` line
 * and `description` the English name (omitted when equal). Pass an
 * ordered code slice; no argument uses the base `LANGUAGES` list.
 * Unknown codes are skipped. */
export function localeOptions(codes?: string[]): ComboboxOption[] {
  const source = codes ?? LANGUAGES.map((entry) => entry.code)
  const options: ComboboxOption[] = []
  for (const code of source) {
    const label = localeLabelIn(CATALOG, code)
    if (!label) {
      console.warn(`[assistant-ui] localeOptions: unknown locale code ${code}`)
      continue
    }
    options.push({
      value: label.code,
      label: label.label,
      ...(label.description ? { description: label.description } : {}),
      ariaLabel: label.ariaLabel,
    })
  }
  return options
}

/** Localized language name via Intl.DisplayNames; falls back to the
 * catalog English name, then the raw code. Never throws. */
export function languageDisplayName(code: string, locale = 'en'): string {
  try {
    const displayed = new Intl.DisplayNames([locale], { type: 'language' }).of(code)
    if (displayed && displayed !== code) return displayed
  } catch {
    // fall through to catalog fallback
  }
  return findLanguage(code)?.name ?? code
}
