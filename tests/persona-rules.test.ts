import { describe, expect, it } from 'vitest'
import {
  isSafePersonaHref,
  isSafePersonaImageUrl,
  matchesPersonaQuery,
  personaActionRules,
  personaMatchesTags,
  safePersonaHref,
  safePersonaImageUrl,
  uniquePersonaTags,
} from '../src/lib/persona'

const allHandlers = {
  hasSetDefault: true,
  hasDuplicate: true,
  hasDelete: true,
  hasArchive: true,
  hasPublish: true,
  hasLock: true,
  hasUnlock: true,
  hasVersionHistory: true,
}

describe('personaActionRules truth table', () => {
  it('allows unlocked copyable rows to duplicate and default but not delete/archive/publish restrictions', () => {
    const rules = personaActionRules({ ...allHandlers })
    expect(rules).toEqual({
      setDefault: true,
      duplicate: true,
      delete: true,
      archive: true,
      publish: true,
      lock: true,
      unlock: false,
      history: true,
    })
  })

  it('requires explicit copyable on read-only rows and hides delete/archive/publish/lock', () => {
    expect(
      personaActionRules({ ...allHandlers, rowLocked: true }),
    ).toMatchObject({
      duplicate: false,
      delete: false,
      archive: false,
      publish: false,
      lock: false,
      unlock: false,
      history: true,
    })
    expect(
      personaActionRules({ ...allHandlers, rowLocked: true, copyable: true }),
    ).toMatchObject({ duplicate: true })
  })

  it('respects copyable false, locked true unlock, defaultLocked, isDefault, archived and unavailable', () => {
    expect(
      personaActionRules({ ...allHandlers, copyable: false }),
    ).toMatchObject({ duplicate: false })
    expect(
      personaActionRules({ ...allHandlers, locked: true }),
    ).toMatchObject({ lock: false, unlock: true })
    expect(
      personaActionRules({ ...allHandlers, defaultLocked: true }),
    ).toMatchObject({
      setDefault: false,
      delete: false,
      archive: false,
    })
    expect(
      personaActionRules({ ...allHandlers, isDefault: true }),
    ).toMatchObject({ setDefault: false })
    expect(
      personaActionRules({ ...allHandlers, archived: true }),
    ).toMatchObject({
      setDefault: false,
      archive: false,
      publish: false,
    })
    expect(
      personaActionRules({ ...allHandlers, unavailable: true }),
    ).toMatchObject({
      setDefault: false,
      duplicate: false,
      archive: false,
      publish: false,
      lock: false,
    })
  })

  it('requires supplied handlers', () => {
    expect(personaActionRules({})).toEqual({
      setDefault: false,
      duplicate: false,
      delete: false,
      archive: false,
      publish: false,
      lock: false,
      unlock: false,
      history: false,
    })
  })
})

describe('shared persona filter helpers', () => {
  it('dedupes tags case-insensitively and matches any/all', () => {
    const personas = [
      { tags: [{ label: 'Care' }, { label: 'Research' }] },
      { tags: [{ label: 'care' }, { label: 'Writing' }] },
    ]
    expect(uniquePersonaTags(personas).map((tag) => tag.label)).toEqual([
      'Care',
      'Research',
      'Writing',
    ])
    expect(personaMatchesTags(personas[0]!, ['care'], 'any')).toBe(true)
    expect(personaMatchesTags(personas[0]!, ['care', 'writing'], 'all')).toBe(false)
    expect(personaMatchesTags(personas[0]!, ['care', 'research'], 'all')).toBe(true)
  })

  it('matches query over identity, status, tags and reason', () => {
    const persona = {
      name: 'Coach',
      description: 'Interview',
      statusLabel: 'Draft',
      unavailableReason: 'Offline',
      tags: [{ label: 'Care' }],
    }
    expect(matchesPersonaQuery(persona, 'brief')).toBe(false)
    expect(matchesPersonaQuery(persona, 'draft')).toBe(true)
    expect(matchesPersonaQuery(persona, 'offline')).toBe(true)
    expect(matchesPersonaQuery(persona, 'care')).toBe(true)
  })
})

describe('safe persona URLs', () => {
  it('accepts relative and same-origin hrefs and rejects unsafe schemes', () => {
    expect(isSafePersonaHref('/settings/personas/new')).toBe(true)
    expect(isSafePersonaHref('#persona')).toBe(true)
    expect(isSafePersonaHref('?view=grid')).toBe(true)
    expect(isSafePersonaHref(`${window.location.origin}/settings`)).toBe(true)
    expect(isSafePersonaHref('javascript:alert(1)')).toBe(false)
    expect(isSafePersonaHref('data:text/html,hi')).toBe(false)
    expect(isSafePersonaHref('//evil.example/path')).toBe(false)
    expect(isSafePersonaHref('https://evil.example/path')).toBe(false)
    expect(isSafePersonaHref('')).toBe(false)
    expect(safePersonaHref('javascript:alert(1)')).toBeUndefined()
  })

  it('accepts validated png/jpeg/webp data URLs and same-origin media paths', () => {
    const sha = 'a'.repeat(64)
    const media = `/api/v1/personas/media/${sha}`
    expect(isSafePersonaImageUrl('data:image/png;base64,AAAA')).toBe(true)
    expect(isSafePersonaImageUrl('data:image/jpeg;base64,AAAA')).toBe(true)
    expect(isSafePersonaImageUrl('data:image/webp;base64,AAAA')).toBe(true)
    expect(isSafePersonaImageUrl('data:image/svg+xml;base64,AAAA')).toBe(false)
    expect(isSafePersonaImageUrl('https://cdn.example/a.png')).toBe(false)
    expect(isSafePersonaImageUrl(media)).toBe(true)
    expect(isSafePersonaImageUrl(`${media}/thumb`)).toBe(true)
    expect(
      isSafePersonaImageUrl(`${window.location.origin}${media}`),
    ).toBe(true)
    expect(
      isSafePersonaImageUrl(`https://evil.example${media}`),
    ).toBe(false)
    expect(isSafePersonaImageUrl(`//evil.example${media}`)).toBe(false)
    expect(isSafePersonaImageUrl('javascript:alert(1)')).toBe(false)
    expect(isSafePersonaImageUrl(`${media}?download=1`)).toBe(false)
    expect(safePersonaImageUrl(`${media}/thumb`)).toBe(`${media}/thumb`)
    expect(safePersonaImageUrl('data:image/gif;base64,AAAA')).toBeUndefined()
  })
})
