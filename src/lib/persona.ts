export interface PersonaActionRuleInput {
  rowLocked?: boolean
  copyable?: boolean
  defaultLocked?: boolean
  isDefault?: boolean
  archived?: boolean
  unavailable?: boolean
  locked?: boolean
  hasSetDefault?: boolean
  hasDuplicate?: boolean
  hasDelete?: boolean
  hasArchive?: boolean
  hasPublish?: boolean
  hasLock?: boolean
  hasUnlock?: boolean
  hasVersionHistory?: boolean
}

export interface PersonaActionRules {
  setDefault: boolean
  duplicate: boolean
  delete: boolean
  archive: boolean
  publish: boolean
  lock: boolean
  unlock: boolean
  history: boolean
}

export function personaActionRules(input: PersonaActionRuleInput): PersonaActionRules {
  const locked = input.rowLocked === true
  const unavailable = input.unavailable === true
  const archived = input.archived === true
  const defaultLocked = input.defaultLocked === true
  const copyable = input.copyable === true || (!locked && input.copyable !== false)
  return {
    setDefault:
      Boolean(input.hasSetDefault) &&
      input.isDefault !== true &&
      !defaultLocked &&
      !archived &&
      !unavailable,
    duplicate: Boolean(input.hasDuplicate) && !unavailable && copyable,
    delete: Boolean(input.hasDelete) && !locked && !defaultLocked,
    archive:
      Boolean(input.hasArchive) &&
      !locked &&
      !archived &&
      !defaultLocked &&
      !unavailable,
    publish: Boolean(input.hasPublish) && !locked && !archived && !unavailable,
    lock: Boolean(input.hasLock) && !locked && input.locked !== true && !unavailable,
    unlock: Boolean(input.hasUnlock) && !locked && input.locked === true,
    history: Boolean(input.hasVersionHistory),
  }
}

export interface PersonaTagLike {
  label: string
  icon?: string
  imageUrl?: string
}

export function personaIsSelectable(persona: {
  archived?: boolean
  unavailable?: boolean
}): boolean {
  return persona.archived !== true && persona.unavailable !== true
}

export function uniquePersonaTags<T extends PersonaTagLike>(
  personas: Array<{ tags?: T[] }>,
): T[] {
  const seen = new Set<string>()
  const tags: T[] = []
  for (const persona of personas) {
    for (const tag of persona.tags ?? []) {
      const label = tag.label.trim()
      if (!label) continue
      const key = label.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      tags.push({ ...tag, label })
    }
  }
  return tags
}

export function personaMatchesTags(
  persona: { tags?: PersonaTagLike[] },
  selectedLower: string[],
  mode: 'any' | 'all' = 'any',
): boolean {
  if (selectedLower.length === 0) return true
  const labels = new Set(
    (persona.tags ?? []).map((tag) => tag.label.trim().toLowerCase()),
  )
  if (mode === 'all') return selectedLower.every((label) => labels.has(label))
  return selectedLower.some((label) => labels.has(label))
}

export function matchesPersonaQuery(
  persona: {
    name: string
    description?: string
    replyLanguage?: string
    statusLabel?: string
    meta?: string
    unavailableReason?: string
    tags?: PersonaTagLike[]
  },
  term: string,
): boolean {
  if (!term) return true
  const tags = (persona.tags ?? []).map((tag) => tag.label).join(' ')
  return [
    persona.name,
    persona.description ?? '',
    persona.replyLanguage ?? '',
    persona.statusLabel ?? '',
    persona.meta ?? '',
    persona.unavailableReason ?? '',
    tags,
  ]
    .join(' ')
    .toLowerCase()
    .includes(term.toLowerCase())
}

const SAFE_IMAGE_DATA_URL =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/

export function isSafePersonaImageUrl(url?: string | null): boolean {
  if (!url) return false
  return SAFE_IMAGE_DATA_URL.test(url.trim())
}

export function safePersonaImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const value = url.trim()
  return SAFE_IMAGE_DATA_URL.test(value) ? value : undefined
}

export function isSafePersonaHref(href?: string | null): boolean {
  if (!href) return false
  const value = href.trim()
  if (!value) return false
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)
    if (code <= 0x1f || code === 0x7f) return false
  }
  if (value.startsWith('//') || value.includes('\\')) return false
  const scheme = value.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/)
  if (!scheme) return true
  const name = scheme[1]?.toLowerCase()
  if (name !== 'http' && name !== 'https') return false
  try {
    const parsed = new URL(value)
    return typeof window !== 'undefined' && parsed.origin === window.location.origin
  } catch {
    return false
  }
}

export function safePersonaHref(href?: string | null): string | undefined {
  if (!href) return undefined
  const value = href.trim()
  return isSafePersonaHref(value) ? value : undefined
}
