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
  assetId?: string
  url?: string
  thumbUrl?: string
}

export interface PersonaMediaAsset {
  asset_id?: string
  url?: string
  thumb_url?: string
  data_url?: string
}

export type PersonaMediaValue = string | PersonaMediaAsset | null

export interface PersonaAvatarContract {
  data_url?: string
  asset_id?: string
  url?: string
}

export interface PersonaTagMediaContract {
  image_url?: string
  asset_id?: string
  url?: string
}

export interface PersonaMediaAssetOptions {
  thumb?: boolean
}

const SAFE_IMAGE_DATA_URL =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/
const PERSONA_MEDIA_ASSET_ID = /^[0-9a-f]{64}$/
const PERSONA_MEDIA_PATH =
  /^\/api\/v1\/personas\/media\/([0-9a-f]{64})(\/thumb)?$/
const PERSONA_MEDIA_PROTOCOL =
  /^persona-media:\/\/asset\/([0-9a-f]{64})(\/thumb)?$/

interface ParsedPersonaMediaUrl {
  path: string
  assetId: string
  protocol: 'api' | 'persona-media'
  thumb: boolean
}

function personaMediaSchemePath(assetId: string, thumb: boolean): string {
  return `persona-media://asset/${assetId}${thumb ? '/thumb' : ''}`
}

function hasUnsafeUrlChars(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)
    if (code <= 0x1f || code === 0x7f) return true
  }
  return value.includes('\\')
}

function mediaPathFromUrl(url?: string | null): ParsedPersonaMediaUrl | null {
  if (!url) return null
  const value = url.trim()
  if (!value || hasUnsafeUrlChars(value)) return null
  const protocolMatch = PERSONA_MEDIA_PROTOCOL.exec(value)
  if (protocolMatch?.[1]) {
    return {
      path: value,
      assetId: protocolMatch[1],
      protocol: 'persona-media',
      thumb: Boolean(protocolMatch[2]),
    }
  }
  if (value.startsWith('/')) {
    if (value.startsWith('//')) return null
    const match = PERSONA_MEDIA_PATH.exec(value)
    if (!match?.[1]) return null
    return {
      path: value,
      assetId: match[1],
      protocol: 'api',
      thumb: Boolean(match[2]),
    }
  }
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    return null
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
  if (typeof window === 'undefined') return null
  if (parsed.origin !== window.location.origin) return null
  if (parsed.username || parsed.password || parsed.search || parsed.hash) return null
  const match = PERSONA_MEDIA_PATH.exec(parsed.pathname)
  if (!match?.[1]) return null
  return {
    path: parsed.pathname,
    assetId: match[1],
    protocol: 'api',
    thumb: Boolean(match[2]),
  }
}

export function isPersonaMediaAssetId(value?: string | null): boolean {
  if (typeof value !== 'string') return false
  return PERSONA_MEDIA_ASSET_ID.test(value.trim())
}

export function personaMediaPath(assetId?: string | null, thumb = false): string | undefined {
  if (!isPersonaMediaAssetId(assetId)) return undefined
  const id = assetId!.trim()
  return `/api/v1/personas/media/${id}${thumb ? '/thumb' : ''}`
}

export function isSafePersonaMediaUrl(url?: string | null): boolean {
  return mediaPathFromUrl(url) !== null
}

export function safePersonaMediaUrl(url?: string | null): string | undefined {
  const parsed = mediaPathFromUrl(url)
  if (!parsed) return undefined
  return parsed.path
}

export function safePersonaMediaUrlForId(
  url?: string | null,
  assetId?: string | null,
): string | undefined {
  const parsed = mediaPathFromUrl(url)
  if (!parsed) return undefined
  if (assetId && isPersonaMediaAssetId(assetId) && parsed.assetId !== assetId.trim()) {
    const id = assetId.trim()
    return parsed.protocol === 'persona-media'
      ? personaMediaSchemePath(id, parsed.thumb)
      : personaMediaPath(id, parsed.thumb)
  }
  return parsed.path
}

export function safePersonaDataUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const value = url.trim()
  return SAFE_IMAGE_DATA_URL.test(value) ? value : undefined
}

export function isSafePersonaImageUrl(url?: string | null): boolean {
  if (!url) return false
  return isSafePersonaMediaUrl(url) || safePersonaDataUrl(url) !== undefined
}

export function safePersonaImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const media = safePersonaMediaUrl(url)
  if (media) return media
  return safePersonaDataUrl(url)
}

function normalizeMediaAsset(asset: PersonaMediaAsset): PersonaMediaAsset | null {
  const assetId = isPersonaMediaAssetId(asset.asset_id)
    ? asset.asset_id!.trim()
    : undefined
  const url = safePersonaMediaUrlForId(asset.url, assetId)
  const thumbUrl = safePersonaMediaUrlForId(asset.thumb_url, assetId)
  const dataUrl = safePersonaDataUrl(asset.data_url)
  const resolvedId =
    assetId ??
    mediaPathFromUrl(asset.url)?.assetId ??
    mediaPathFromUrl(asset.thumb_url)?.assetId
  if (!resolvedId && !dataUrl) return null
  return {
    ...(resolvedId ? { asset_id: resolvedId } : {}),
    ...(url ? { url } : {}),
    ...(thumbUrl ? { thumb_url: thumbUrl } : {}),
    ...(dataUrl ? { data_url: dataUrl } : {}),
  }
}

export function personaMediaSrc(
  value: PersonaMediaValue | undefined,
  options: PersonaMediaAssetOptions = {},
): string | undefined {
  if (!value) return undefined
  if (typeof value === 'string') return safePersonaImageUrl(value)
  const normalized = normalizeMediaAsset(value)
  if (!normalized) return undefined
  const dataUrl = normalized.data_url
  const media = normalized.url
  const thumb = normalized.thumb_url
  const assetId = normalized.asset_id
  if (options.thumb) {
    return thumb ?? media ?? dataUrl ?? (assetId ? personaMediaPath(assetId, true) : undefined)
  }
  return media ?? dataUrl ?? thumb ?? (assetId ? personaMediaPath(assetId) : undefined)
}

export function personaMediaAssetId(
  value: PersonaMediaValue | undefined,
): string | undefined {
  if (!value) return undefined
  if (typeof value === 'string') return mediaPathFromUrl(value)?.assetId
  return normalizeMediaAsset(value)?.asset_id
}

export function resolvePersonaAvatarSrc(
  persona: {
    avatarUrl?: string
    avatarAssetId?: string
    avatarThumbUrl?: string
  },
  options: PersonaMediaAssetOptions = {},
): string | undefined {
  const explicit = safePersonaImageUrl(persona.avatarUrl)
  const thumb = safePersonaMediaUrl(persona.avatarThumbUrl)
  const assetId = isPersonaMediaAssetId(persona.avatarAssetId)
    ? persona.avatarAssetId!.trim()
    : mediaPathFromUrl(persona.avatarUrl)?.assetId ?? mediaPathFromUrl(persona.avatarThumbUrl)?.assetId
  if (options.thumb) {
    return thumb ?? explicit ?? (assetId ? personaMediaPath(assetId, true) : undefined)
  }
  return explicit ?? thumb ?? (assetId ? personaMediaPath(assetId) : undefined)
}

export function personaTagImageSrc(
  tag: Pick<PersonaTagLike, 'imageUrl' | 'assetId' | 'url' | 'thumbUrl'>,
  options: PersonaMediaAssetOptions = {},
): string | undefined {
  const explicit = safePersonaImageUrl(tag.imageUrl)
  const media = safePersonaMediaUrl(tag.url)
  const thumb = safePersonaMediaUrl(tag.thumbUrl)
  const assetId = isPersonaMediaAssetId(tag.assetId)
    ? tag.assetId!.trim()
    : mediaPathFromUrl(tag.imageUrl)?.assetId ??
      mediaPathFromUrl(tag.url)?.assetId ??
      mediaPathFromUrl(tag.thumbUrl)?.assetId
  if (options.thumb) {
    return thumb ?? explicit ?? media ?? (assetId ? personaMediaPath(assetId, true) : undefined)
  }
  return explicit ?? media ?? thumb ?? (assetId ? personaMediaPath(assetId) : undefined)
}

export function personaAvatarFromContract(
  avatar?: PersonaAvatarContract | null,
): PersonaMediaValue {
  if (!avatar) return null
  const dataUrl = safePersonaDataUrl(avatar.data_url)
  const url = safePersonaMediaUrl(avatar.url)
  const assetId = isPersonaMediaAssetId(avatar.asset_id)
    ? avatar.asset_id!.trim()
    : mediaPathFromUrl(avatar.url)?.assetId
  const resolvedUrl = url ?? (assetId ? personaMediaPath(assetId) : undefined)
  if (assetId || resolvedUrl) {
    return {
      ...(assetId ? { asset_id: assetId } : {}),
      ...(resolvedUrl
        ? { url: safePersonaMediaUrlForId(avatar.url, assetId) ?? resolvedUrl }
        : {}),
      ...(dataUrl ? { data_url: dataUrl } : {}),
    }
  }
  return dataUrl ?? null
}

export function personaAvatarToContract(
  value: PersonaMediaValue | undefined,
): PersonaAvatarContract | null {
  if (!value) return null
  if (typeof value === 'string') {
    const trimmed = value.trim()
    const dataUrl = safePersonaDataUrl(trimmed)
    if (dataUrl) return { data_url: dataUrl }
    const parsed = mediaPathFromUrl(trimmed)
    if (!parsed) return null
    return { asset_id: parsed.assetId, url: parsed.path }
  }
  const dataUrl = safePersonaDataUrl(value.data_url)
  const parsed = mediaPathFromUrl(value.url ?? value.thumb_url)
  const assetId = isPersonaMediaAssetId(value.asset_id)
    ? value.asset_id!.trim()
    : parsed?.assetId
  if (assetId) {
    const url = safePersonaMediaUrlForId(value.url ?? value.thumb_url, assetId)
    return {
      asset_id: assetId,
      ...(url ? { url } : { url: personaMediaPath(assetId) }),
    }
  }
  if (dataUrl) return { data_url: dataUrl }
  return null
}

export function personaTagImageFromContract(
  tag?: (PersonaTagMediaContract & { image_url?: string }) | null,
): PersonaMediaValue {
  if (!tag) return null
  const dataUrl = safePersonaDataUrl(tag.image_url)
  const url = safePersonaMediaUrl(tag.url)
  const assetId = isPersonaMediaAssetId(tag.asset_id)
    ? tag.asset_id!.trim()
    : mediaPathFromUrl(tag.url)?.assetId
  const resolvedUrl = url ?? (assetId ? personaMediaPath(assetId) : undefined)
  if (assetId || resolvedUrl) {
    return {
      ...(assetId ? { asset_id: assetId } : {}),
      ...(resolvedUrl
        ? { url: safePersonaMediaUrlForId(tag.url, assetId) ?? resolvedUrl }
        : {}),
      ...(dataUrl ? { data_url: dataUrl } : {}),
    }
  }
  return dataUrl ?? null
}

export function personaTagImageToContract(
  tag:
    | Pick<PersonaTagLike, 'imageUrl' | 'assetId' | 'url' | 'thumbUrl'>
    | null
    | undefined,
): PersonaTagMediaContract | null {
  if (!tag) return null
  const dataUrl = safePersonaDataUrl(tag.imageUrl)
  const parsed =
    mediaPathFromUrl(tag.imageUrl) ??
    mediaPathFromUrl(tag.url) ??
    mediaPathFromUrl(tag.thumbUrl)
  const assetId = isPersonaMediaAssetId(tag.assetId)
    ? tag.assetId!.trim()
    : parsed?.assetId
  if (assetId) {
    const url = safePersonaMediaUrlForId(
      parsed?.path ?? tag.url ?? tag.thumbUrl,
      assetId,
    )
    return {
      asset_id: assetId,
      url: url ?? personaMediaPath(assetId),
    }
  }
  if (dataUrl) return { image_url: dataUrl }
  return null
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
