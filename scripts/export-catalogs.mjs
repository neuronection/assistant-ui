#!/usr/bin/env node
// ADR-0024 catalog export: emits the backend-facing JSON data files
// (byte-identical copies live in the dev repo under
// templates/data/catalogs/ and in consuming repos; drift-checked by
// the dev repo's verify-wiring.sh).
//
// `languages` is vendored JSON (plan 78) — copy it verbatim so the
// template keeps its exact `variants`; `countries` is still derived from
// the erasable-syntax TypeScript catalog.
//
// Usage: node scripts/export-catalogs.mjs [--out DIR]
// Requires Node >= 22.18 (native TS type stripping) for countries.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const COUNTRIES_TEMPLATE_VERSION = 1

const outDir = resolve(process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'catalogs-export')

const { COUNTRIES } = await import('../src/lib/countries.ts')
const languagesSource = new URL('../src/lib/catalogs/languages.json', import.meta.url)

mkdirSync(outDir, { recursive: true })
writeFileSync(
  resolve(outDir, 'countries.json'),
  `${JSON.stringify({ templateVersion: COUNTRIES_TEMPLATE_VERSION, countries: COUNTRIES }, null, 2)}\n`,
)
writeFileSync(resolve(outDir, 'languages.json'), readFileSync(languagesSource, 'utf8'))
console.log(`exported ${COUNTRIES.length} countries + the vendored languages catalog to ${outDir}`)
