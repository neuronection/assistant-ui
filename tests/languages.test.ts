import { describe, expect, it } from 'vitest'

import {
  LANGUAGES,
  findLanguage,
  findLocaleOption,
  isLanguageCode,
  languageDisplayName,
  localeLabel,
  localeOptions,
  pickLanguages,
} from '../src/lib/languages'
import { localeLabel as localeLabelWithCatalog } from '../src/lib/locale-label.mjs'

describe('languages', () => {
  it('has unique ISO 639-1 codes with names and endonyms', () => {
    const codes = new Set(LANGUAGES.map((entry) => entry.code))
    expect(codes.size).toBe(LANGUAGES.length)
    expect(LANGUAGES).toHaveLength(43)
    expect(LANGUAGES.some((entry) => entry.code.includes('-'))).toBe(false)
    for (const entry of LANGUAGES) {
      expect(entry.code).toMatch(/^[a-z]{2}$/)
      expect(entry.name.length).toBeGreaterThan(0)
      expect(entry.nativeName.length).toBeGreaterThan(0)
      expect(entry.nativeName).not.toBe(entry.code)
    }
  })

  it('keeps both Norwegian codes and resolves subtags', () => {
    expect(findLanguage('nb')?.name).toBe('Norwegian Bokmål')
    expect(findLanguage('no')?.name).toBe('Norwegian')
    expect(findLanguage('pt-BR')?.code).toBe('pt')
    expect(findLanguage(' EL ')?.code).toBe('el')
  })

  it('validates codes including locale tags', () => {
    expect(isLanguageCode('el')).toBe(true)
    expect(isLanguageCode('pt-BR')).toBe(true)
    expect(isLanguageCode('xx')).toBe(false)
    expect(isLanguageCode(undefined)).toBe(false)
  })

  it('picks a slice preserving caller order and skipping unknown codes', () => {
    const picked = pickLanguages(['el', 'en', 'de', 'xx'])
    expect(picked.map((entry) => entry.code)).toEqual(['el', 'en', 'de'])
    expect(picked[0]?.nativeName).toBe('Ελληνικά')
  })

  it('displays localized names with catalog and raw-code fallbacks', () => {
    expect(languageDisplayName('el', 'en')).toBe('Greek')
    expect(languageDisplayName('el', 'el')).toBe('Ελληνικά')
    expect(languageDisplayName('xx', 'en')).toBe('xx')
  })

  it('marks flags optional and only where a primary country exists', () => {
    expect(findLanguage('de')?.flag).toBe('🇩🇪')
    expect(findLanguage('ar')?.flag).toBeUndefined()
    expect(findLanguage('ca')?.flag).toBeUndefined()
  })
})

describe('locale labels (plan 78)', () => {
  it('resolves exact variants first and keeps findLanguage base-only', () => {
    const ptBr = findLocaleOption('pt-BR')
    expect(ptBr?.code).toBe('pt-BR')
    expect(ptBr?.flag).toBe('🇧🇷')
    expect(ptBr?.nativeName).toBe('português (Brasil)')

    const simplified = findLocaleOption('zh-Hans')
    expect(simplified?.code).toBe('zh-Hans')
    expect(simplified?.flag).toBe('🇨🇳')
    expect(simplified?.badge).toBeUndefined()
    expect(simplified?.base).toBe('zh')

    expect(findLocaleOption('zh-CN')?.code).toBe('zh')
    expect(findLocaleOption('el')?.code).toBe('el')
    expect(findLocaleOption('xx')).toBeNull()
    expect(findLocaleOption(undefined)).toBeNull()

    expect(findLanguage('pt-BR')?.code).toBe('pt')
    expect(findLanguage('zh-Hans')?.code).toBe('zh')
  })

  it('formats the primary label, English description and aria name', () => {
    expect(localeLabel('en')).toMatchObject({
      label: '🇬🇧 English',
      description: '',
      ariaLabel: 'English',
    })

    expect(localeLabel('el')).toMatchObject({
      label: '🇬🇷 Ελληνικά',
      description: 'Greek',
      ariaLabel: 'Greek — Ελληνικά',
    })

    expect(localeLabel('zh-Hans')).toMatchObject({
      label: '🇨🇳 简体中文',
      description: 'Chinese (Simplified)',
      ariaLabel: 'Chinese (Simplified) — 简体中文',
      flag: '🇨🇳',
    })
    expect(localeLabel('zh-Hans')?.badge).toBeUndefined()

    expect(localeLabel('pt-BR')).toMatchObject({
      label: '🇧🇷 português (Brasil)',
      description: 'Portuguese (Brazil)',
      ariaLabel: 'Portuguese (Brazil) — português (Brasil)',
    })
    expect(localeLabel('pt-BR')?.base).toBe('pt')
  })

  it('returns null for an unknown code', () => {
    expect(localeLabel('xx')).toBeNull()
    expect(localeLabel('')).toBeNull()
  })

  it('builds Combobox options with the label, description and aria label', () => {
    expect(localeOptions(['en', 'el', 'zh-Hans', 'pt-BR'])).toEqual([
      { value: 'en', label: '🇬🇧 English', ariaLabel: 'English' },
      {
        value: 'el',
        label: '🇬🇷 Ελληνικά',
        description: 'Greek',
        ariaLabel: 'Greek — Ελληνικά',
      },
      {
        value: 'zh-Hans',
        label: '🇨🇳 简体中文',
        description: 'Chinese (Simplified)',
        ariaLabel: 'Chinese (Simplified) — 简体中文',
      },
      {
        value: 'pt-BR',
        label: '🇧🇷 português (Brasil)',
        description: 'Portuguese (Brazil)',
        ariaLabel: 'Portuguese (Brazil) — português (Brasil)',
      },
    ])
  })

  it('defaults to the base catalog and skips unknown codes', () => {
    const options = localeOptions()
    expect(options).toHaveLength(LANGUAGES.length)
    expect(options.find((option) => option.value === 'en')).toEqual({
      value: 'en',
      label: '🇬🇧 English',
      ariaLabel: 'English',
    })
    expect(localeOptions(['el', 'xx'])).toEqual([
      {
        value: 'el',
        label: '🇬🇷 Ελληνικά',
        description: 'Greek',
        ariaLabel: 'Greek — Ελληνικά',
      },
    ])
  })

  it('a badge beats a flag when both exist', () => {
    const both = {
      languages: [{ code: 'x', name: 'X', nativeName: 'Xx', flag: '🏳️', badge: '简' }],
      variants: [],
    }
    expect(localeLabelWithCatalog(both, 'x')?.label).toBe('简 Xx')
  })
})
