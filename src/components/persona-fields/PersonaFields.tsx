import * as React from 'react'
import { Plus, Trash2, Upload, UserRound, X, type LucideIcon } from 'lucide-react'

import { findLocaleOption, localeOptions } from '../../lib/languages'
import {
  isPersonaMediaAssetId,
  personaAvatarToContract,
  personaMediaPath,
  personaMediaSrc,
  personaTagImageSrc,
  safePersonaDataUrl,
  safePersonaMediaUrl,
  safePersonaMediaUrlForId,
  type PersonaMediaAsset,
  type PersonaMediaValue,
  type PersonaTagLike,
} from '../../lib/persona'
import { cn } from '../../lib/utils'
import { Button } from '../button/Button'
import { Combobox, type ComboboxOption } from '../combobox/Combobox'
import { Input } from '../input/Input'
import {
  PersonaImageCropModal,
  defaultPersonaImageCropLabels,
  defaultPersonaImageUploadLabels,
  type PersonaImageCrop,
  type PersonaImageCropLabels,
  type PersonaImageUploadLabels,
} from './PersonaImageCropModal'

export interface PersonaTag extends PersonaTagLike {
  label: string
  icon?: string
  imageUrl?: string
}

export const PERSONA_ACCENTS = [
  'primary',
  'ai',
  'success',
  'warning',
  'neutral',
] as const
export type PersonaAccent = (typeof PERSONA_ACCENTS)[number]

export const PERSONA_NAME_MAX = 40
export const PERSONA_DESCRIPTION_MAX = 120
export const PERSONA_LANGUAGE_NOTES_MAX = 500
export const PERSONA_PROMPT_SOFT_MAX = 4000
export const PERSONA_PROMPT_HARD_MAX = 8192
export const PERSONA_LOCALE_NAME_MAX = 40
export const PERSONA_LOCALE_DESCRIPTION_MAX = 120
export const PERSONA_LOCALE_LANGUAGE_NOTES_MAX = 500

export const PERSONA_AVATAR_SIZE = 128
export const PERSONA_AVATAR_MAX_BYTES = 96 * 1024
export const PERSONA_TAG_IMAGE_SIZE = 32
export const PERSONA_TAG_IMAGE_MAX_BYTES = 32 * 1024
export const PERSONA_TAG_LABEL_MAX = 32
export const PERSONA_TAG_ICON_MAX = 16
export const PERSONA_MAX_TAGS = 8
export const PERSONA_IMAGE_MAX_SOURCE_BYTES = 5 * 1024 * 1024
export const PERSONA_IMAGE_MAX_SOURCE_DIMENSION = 4096
export const PERSONA_IMAGE_MAX_SOURCE_PIXELS = 16_000_000

export type PersonaImageErrorCode = 'unsupported' | 'too-large' | 'decode' | 'upload'

export class PersonaImageError extends Error {
  code: PersonaImageErrorCode

  constructor(code: PersonaImageErrorCode) {
    super(code)
    this.name = 'PersonaImageError'
    this.code = code
  }
}

export interface EncodeImageFileOptions {
  size: number
  maxBytes: number
  quality?: number
  maxSourceBytes?: number
  maxSourceDimension?: number
  maxSourcePixels?: number
  crop?: PersonaImageCrop
}

export type PersonaMediaKind = 'avatar' | 'tag'

export interface PersonaUploadContext {
  kind: PersonaMediaKind
  maxBytes: number
  size: number
  crop?: PersonaImageCrop
  onProgress: (percent: number | null) => void
}

export type PersonaUploadResult = string | PersonaMediaAsset

export type PersonaUploadHandler = (
  file: File,
  context: PersonaUploadContext,
) => Promise<PersonaUploadResult>

export type { PersonaImageCrop, PersonaImageCropLabels, PersonaImageUploadLabels }

type PersonaFieldAccent = PersonaAccent

const allowedImageTypes = ['image/png', 'image/jpeg', 'image/webp']

interface ImageHeaderInfo {
  width: number
  height: number
  animated?: boolean
}

function asciiAt(bytes: Uint8Array, start: number, length: number): string {
  let result = ''
  for (let index = 0; index < length; index++) {
    result += String.fromCharCode(bytes[start + index] ?? 0)
  }
  return result
}

function containsAscii(bytes: Uint8Array, needle: string): boolean {
  for (let index = 0; index <= bytes.length - needle.length; index++) {
    let matched = true
    for (let offset = 0; offset < needle.length; offset++) {
      if (bytes[index + offset] !== needle.charCodeAt(offset)) {
        matched = false
        break
      }
    }
    if (matched) return true
  }
  return false
}

async function readImageHeader(file: File): Promise<ImageHeaderInfo | null> {
  if (typeof file.slice !== 'function') return null
  const head = file.slice(0, 65536)
  if (typeof head.arrayBuffer !== 'function') return null
  let buffer: ArrayBuffer
  try {
    buffer = await head.arrayBuffer()
  } catch {
    return null
  }
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const width = view.getUint32(16)
    const height = view.getUint32(20)
    return { width, height, animated: containsAscii(bytes, 'acTL') }
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset += 1
        continue
      }
      while (offset < bytes.length && bytes[offset] === 0xff) offset += 1
      const marker = bytes[offset] ?? 0
      offset += 1
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue
      }
      if (offset + 1 >= bytes.length) break
      const length = view.getUint16(offset)
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc
      ) {
        if (offset + 6 >= bytes.length) break
        const height = view.getUint16(offset + 3)
        const width = view.getUint16(offset + 5)
        return { width, height }
      }
      if (length < 2) break
      offset += length
    }
  }
  if (
    bytes.length >= 30 &&
    asciiAt(bytes, 0, 4) === 'RIFF' &&
    asciiAt(bytes, 8, 4) === 'WEBP'
  ) {
    const fourcc = asciiAt(bytes, 12, 4)
    if (fourcc === 'VP8X') {
      const flags = bytes[20] ?? 0
      const width = 1 + ((bytes[24] ?? 0) | ((bytes[25] ?? 0) << 8) | ((bytes[26] ?? 0) << 16))
      const height = 1 + ((bytes[27] ?? 0) | ((bytes[28] ?? 0) << 8) | ((bytes[29] ?? 0) << 16))
      return { width, height, animated: (flags & 0x02) !== 0 }
    }
    if (fourcc === 'VP8 ') {
      const width = view.getUint16(26, true) & 0x3fff
      const height = view.getUint16(28, true) & 0x3fff
      return { width, height }
    }
    if (fourcc === 'VP8L' && bytes[20] === 0x2f) {
      const bits = view.getUint32(21, true)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
  }
  return null
}

export function isPersonaImageType(type: string): boolean {
  return allowedImageTypes.includes(type)
}

export function dataUrlByteLength(dataUrl: string): number {
  const comma = dataUrl.indexOf(',')
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding)
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new PersonaImageError('decode'))
    }
    reader.onerror = () => reject(new PersonaImageError('decode'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new PersonaImageError('decode'))
    image.src = src
  })
}

function clampCropValue(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min <= 0 && max >= 0 ? 0 : min
  return Math.min(max, Math.max(min, value))
}

function normalizeCrop(crop?: PersonaImageCrop): PersonaImageCrop {
  return {
    zoom: clampCropValue(crop?.zoom ?? 1, 1, 3),
    offsetX: clampCropValue(crop?.offsetX ?? 0, -0.5, 0.5),
    offsetY: clampCropValue(crop?.offsetY ?? 0, -0.5, 0.5),
  }
}

function isDefaultCrop(crop?: PersonaImageCrop): boolean {
  if (!crop) return true
  const normalized = normalizeCrop(crop)
  return (
    normalized.zoom === 1 &&
    normalized.offsetX === 0 &&
    normalized.offsetY === 0
  )
}

async function cropImageFile(
  file: File,
  previewUrl: string,
  size: number,
  crop: PersonaImageCrop,
): Promise<File | null> {
  try {
    const image = await loadImage(previewUrl)
    const width = image.naturalWidth || image.width
    const height = image.naturalHeight || image.height
    if (!width || !height) return null
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    if (typeof canvas.toBlob !== 'function') return null
    const context = canvas.getContext('2d')
    if (!context) return null
    const normalized = normalizeCrop(crop)
    const scale = Math.max(size / width, size / height) * normalized.zoom
    const drawWidth = width * scale
    const drawHeight = height * scale
    const dx = -(drawWidth - size) * (0.5 + normalized.offsetX)
    const dy = -(drawHeight - size) * (0.5 + normalized.offsetY)
    context.drawImage(image, dx, dy, drawWidth, drawHeight)
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((value) => resolve(value), 'image/webp', 0.9)
    })
    if (!blob) return null
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
    return new File([blob], `${baseName}.webp`, {
      type: blob.type || 'image/webp',
    })
  } catch {
    return null
  }
}

function firstFile(files: ArrayLike<File> | null | undefined): File | null {
  if (!files) return null
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index]
    if (file) return file
  }
  return null
}

function imageFileFromTransfer(data?: DataTransfer | null): File | null {
  if (!data) return null
  const files = data.files ? Array.from(data.files) : []
  const image = files.find((file) => file.type.startsWith('image/'))
  return image ?? files[0] ?? null
}

function imageFileFromClipboard(data?: DataTransfer | null): File | null {
  if (!data) return null
  const items = data.items ? Array.from(data.items) : []
  for (const item of items) {
    if (item.kind !== 'file') continue
    if (item.type && !item.type.startsWith('image/')) continue
    const file = item.getAsFile?.()
    if (file) return file
  }
  const files = data.files ? Array.from(data.files) : []
  return files.find((file) => file.type.startsWith('image/')) ?? files[0] ?? null
}

interface PersonaImageAcceptResult {
  src: string
  asset: PersonaMediaAsset
  dataUrl?: string
}

function acceptDataUrl(encoded: string, maxBytes: number): PersonaImageAcceptResult {
  const dataUrl = safePersonaDataUrl(encoded)
  if (!dataUrl) throw new PersonaImageError('decode')
  if (dataUrlByteLength(dataUrl) > maxBytes) throw new PersonaImageError('too-large')
  return { src: dataUrl, asset: { data_url: dataUrl }, dataUrl }
}

function acceptUploadedResult(
  result: PersonaUploadResult,
  maxBytes: number,
): PersonaImageAcceptResult {
  if (typeof result === 'string') {
    const dataUrl = safePersonaDataUrl(result)
    if (dataUrl) return acceptDataUrl(dataUrl, maxBytes)
    const media = safePersonaMediaUrl(result)
    if (!media) throw new PersonaImageError('upload')
    const ref = personaAvatarToContract(media)
    if (!ref?.asset_id) throw new PersonaImageError('upload')
    const url = ref.url ?? personaMediaPath(ref.asset_id)
    if (!url) throw new PersonaImageError('upload')
    return {
      src: url,
      asset: { asset_id: ref.asset_id, url },
    }
  }
  if (!result || typeof result !== 'object') {
    throw new PersonaImageError('upload')
  }
  const raw = result as PersonaMediaAsset
  const dataUrl = raw.data_url ? safePersonaDataUrl(raw.data_url) : undefined
  if (raw.data_url && !dataUrl) throw new PersonaImageError('upload')
  if (dataUrl && dataUrlByteLength(dataUrl) > maxBytes) {
    throw new PersonaImageError('too-large')
  }
  if (raw.asset_id && !isPersonaMediaAssetId(raw.asset_id)) {
    throw new PersonaImageError('upload')
  }
  const urlPath = raw.url ? safePersonaMediaUrl(raw.url) : undefined
  if (raw.url && !urlPath) throw new PersonaImageError('upload')
  const thumbPath = raw.thumb_url ? safePersonaMediaUrl(raw.thumb_url) : undefined
  if (raw.thumb_url && !thumbPath) throw new PersonaImageError('upload')
  let assetId = isPersonaMediaAssetId(raw.asset_id)
    ? raw.asset_id!.trim()
    : undefined
  if (!assetId && urlPath) {
    assetId = personaAvatarToContract(urlPath)?.asset_id
  }
  if (!assetId && thumbPath) {
    assetId = personaAvatarToContract(thumbPath)?.asset_id
  }
  if (assetId) {
    const url = safePersonaMediaUrlForId(urlPath ?? thumbPath, assetId)
    const resolvedUrl = url ?? personaMediaPath(assetId)
    if (!resolvedUrl) throw new PersonaImageError('upload')
    const asset: PersonaMediaAsset = {
      asset_id: assetId,
      url: resolvedUrl,
    }
    if (thumbPath) {
      const thumb = safePersonaMediaUrlForId(thumbPath, assetId)
      if (thumb) asset.thumb_url = thumb
    }
    if (dataUrl) asset.data_url = dataUrl
    return { src: resolvedUrl, asset, dataUrl }
  }
  if (dataUrl) return acceptDataUrl(dataUrl, maxBytes)
  throw new PersonaImageError('upload')
}

function acceptEncodedResult(
  encoded: string,
  maxBytes: number,
): PersonaImageAcceptResult {
  const dataUrl = safePersonaDataUrl(encoded)
  if (dataUrl) return acceptDataUrl(dataUrl, maxBytes)
  const media = safePersonaMediaUrl(encoded)
  if (media) return acceptUploadedResult(media, maxBytes)
  throw new PersonaImageError('decode')
}

function imageErrorLabel(
  caught: unknown,
  labels: {
    errorUnsupportedType: string
    errorTooLarge: string
    errorReadFailed: string
    errorUploadFailed: string
  },
): string {
  if (caught instanceof PersonaImageError) {
    if (caught.code === 'unsupported') return labels.errorUnsupportedType
    if (caught.code === 'too-large') return labels.errorTooLarge
    if (caught.code === 'upload') return labels.errorUploadFailed
  }
  return labels.errorReadFailed
}

interface PersonaImageFieldHookLabels
  extends PersonaImageCropLabels,
    PersonaImageUploadLabels {
  errorUnsupportedType: string
  errorTooLarge: string
  errorReadFailed: string
}

interface UsePersonaImageFieldOptions {
  kind: PersonaMediaKind
  size: number
  maxBytes: number
  labels: PersonaImageFieldHookLabels
  defaultEncode: (file: File, crop?: PersonaImageCrop) => Promise<string>
  encodeImageFile?: (file: File, crop?: PersonaImageCrop) => Promise<string>
  onUpload?: PersonaUploadHandler
  fallbackToEncode?: boolean
  cropPreview?: boolean
  disabled?: boolean
  onAccept: (result: PersonaImageAcceptResult) => void
}

function usePersonaImageField({
  kind,
  size,
  maxBytes,
  labels,
  defaultEncode,
  encodeImageFile: encodeProp,
  onUpload,
  fallbackToEncode = true,
  cropPreview = true,
  disabled = false,
  onAccept,
}: UsePersonaImageFieldOptions) {
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [progress, setProgress] = React.useState<number | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const [cropState, setCropState] = React.useState<{
    file: File
    preview: string
  } | null>(null)
  const busyRef = React.useRef(false)

  React.useEffect(() => {
    if (!disabled) return
    setCropState(null)
    setDragging(false)
  }, [disabled])

  const active = !disabled && !busy && !cropState

  const runEncode = async (file: File, crop?: PersonaImageCrop) => {
    const encoder = encodeProp ?? defaultEncode
    if (crop && !isDefaultCrop(crop)) return encoder(file, crop)
    return encoder(file)
  }

  const processFile = async (file: File, crop?: PersonaImageCrop) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setProgress(null)
    setError(null)
    try {
      let result: PersonaImageAcceptResult
      if (onUpload) {
        try {
          const normalizedCrop = crop ? normalizeCrop(crop) : undefined
          let uploadFile = file
          if (normalizedCrop && !isDefaultCrop(normalizedCrop)) {
            const preview =
              cropState?.preview ?? (await readFileAsDataUrl(file).catch(() => ''))
            const cropped = preview
              ? await cropImageFile(file, preview, size, normalizedCrop).catch(
                  () => null,
                )
              : null
            if (cropped) uploadFile = cropped
          }
          const uploaded = await onUpload(uploadFile, {
            kind,
            maxBytes,
            size: file.size,
            crop: normalizedCrop,
            onProgress: (value) => {
              if (value === null || !Number.isFinite(value)) {
                setProgress(null)
                return
              }
              setProgress(Math.max(0, Math.min(100, Math.round(value))))
            },
          })
          result = acceptUploadedResult(uploaded, maxBytes)
        } catch (caught) {
          if (caught instanceof PersonaImageError && caught.code !== 'upload') {
            throw caught
          }
          if (!fallbackToEncode) throw new PersonaImageError('upload')
          try {
            const encoded = await runEncode(file, crop)
            result = acceptEncodedResult(encoded, maxBytes)
          } catch (fallbackError) {
            if (
              fallbackError instanceof PersonaImageError &&
              (fallbackError.code === 'unsupported' ||
                fallbackError.code === 'too-large' ||
                fallbackError.code === 'decode')
            ) {
              throw fallbackError
            }
            throw new PersonaImageError('upload')
          }
        }
      } else {
        const encoded = await runEncode(file, crop)
        result = acceptEncodedResult(encoded, maxBytes)
      }
      onAccept(result)
    } catch (caught) {
      setError(imageErrorLabel(caught, labels))
    } finally {
      busyRef.current = false
      setBusy(false)
      setProgress(null)
    }
  }

  const startFile = async (file: File) => {
    if (disabled || busyRef.current || cropState) return
    setError(null)
    if (!isPersonaImageType(file.type)) {
      setError(labels.errorUnsupportedType)
      return
    }
    if (file.size > PERSONA_IMAGE_MAX_SOURCE_BYTES) {
      setError(labels.errorTooLarge)
      return
    }
    const header = await readImageHeader(file)
    if (header) {
      if (header.animated) {
        setError(labels.errorUnsupportedType)
        return
      }
      if (
        !header.width ||
        !header.height ||
        header.width > PERSONA_IMAGE_MAX_SOURCE_DIMENSION ||
        header.height > PERSONA_IMAGE_MAX_SOURCE_DIMENSION ||
        header.width * header.height > PERSONA_IMAGE_MAX_SOURCE_PIXELS
      ) {
        setError(labels.errorTooLarge)
        return
      }
    }
    let preview: string
    try {
      preview = await readFileAsDataUrl(file)
    } catch {
      setError(labels.errorReadFailed)
      return
    }
    if (cropPreview) {
      setCropState({ file, preview })
      return
    }
    await processFile(file, undefined)
  }

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = firstFile(event.target.files)
    event.target.value = ''
    if (!file) return
    void startFile(file)
  }

  const handleDragOver = (event: React.DragEvent<HTMLElement>) => {
    if (!active) return
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
    setDragging(true)
  }

  const handleDragLeave = () => {
    setDragging(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault()
    setDragging(false)
    if (!active) return
    const file = imageFileFromTransfer(event.dataTransfer)
    if (file) void startFile(file)
  }

  const handlePaste = (event: React.ClipboardEvent<HTMLElement>) => {
    if (!active) return
    const file = imageFileFromClipboard(event.clipboardData)
    if (!file) return
    event.preventDefault()
    void startFile(file)
  }

  const applyCrop = (crop: PersonaImageCrop) => {
    const pending = cropState
    if (!pending) return
    setCropState(null)
    setError(null)
    void processFile(pending.file, crop)
  }

  const cancelCrop = () => {
    setCropState(null)
  }

  return {
    busy,
    progress,
    error,
    dragging,
    cropState,
    active,
    startFile,
    handleFileInput,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handlePaste,
    applyCrop,
    cancelCrop,
    clearError: () => setError(null),
    cropModal: (
      <PersonaImageCropModal
        open={Boolean(cropState)}
        src={cropState?.preview ?? ''}
        labels={labels}
        onCancel={cancelCrop}
        onApply={applyCrop}
      />
    ),
  }
}

export async function encodeImageFile(
  file: File,
  options: EncodeImageFileOptions,
): Promise<string> {
  if (!isPersonaImageType(file.type)) throw new PersonaImageError('unsupported')
  const maxSourceBytes = options.maxSourceBytes ?? PERSONA_IMAGE_MAX_SOURCE_BYTES
  const maxSourceDimension =
    options.maxSourceDimension ?? PERSONA_IMAGE_MAX_SOURCE_DIMENSION
  const maxSourcePixels = options.maxSourcePixels ?? PERSONA_IMAGE_MAX_SOURCE_PIXELS
  if (file.size > maxSourceBytes) throw new PersonaImageError('too-large')
  const header = await readImageHeader(file)
  if (header) {
    if (header.animated) throw new PersonaImageError('unsupported')
    if (
      !header.width ||
      !header.height ||
      header.width > maxSourceDimension ||
      header.height > maxSourceDimension ||
      header.width * header.height > maxSourcePixels
    ) {
      throw new PersonaImageError('too-large')
    }
  }
  const dataUrl = await readFileAsDataUrl(file)
  const image = await loadImage(dataUrl)
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  if (!width || !height) throw new PersonaImageError('decode')
  if (
    width > maxSourceDimension ||
    height > maxSourceDimension ||
    width * height > maxSourcePixels
  ) {
    throw new PersonaImageError('too-large')
  }
  const canvas = document.createElement('canvas')
  canvas.width = options.size
  canvas.height = options.size
  const context = canvas.getContext('2d')
  if (!context) throw new PersonaImageError('decode')
  const zoom = clampCropValue(options.crop?.zoom ?? 1, 1, 3)
  const offsetX = clampCropValue(options.crop?.offsetX ?? 0, -0.5, 0.5)
  const offsetY = clampCropValue(options.crop?.offsetY ?? 0, -0.5, 0.5)
  const scale = Math.max(options.size / width, options.size / height) * zoom
  const drawWidth = width * scale
  const drawHeight = height * scale
  const rawDx = -(drawWidth - options.size) * (0.5 + offsetX)
  const rawDy = -(drawHeight - options.size) * (0.5 + offsetY)
  const dx = rawDx === 0 ? 0 : rawDx
  const dy = rawDy === 0 ? 0 : rawDy
  context.drawImage(image, dx, dy, drawWidth, drawHeight)
  const quality = options.quality ?? 0.9
  const webp = canvas.toDataURL('image/webp', quality)
  if (webp.startsWith('data:image/webp')) {
    if (dataUrlByteLength(webp) <= options.maxBytes) return webp
    for (const nextQuality of [0.8, 0.65, 0.5, 0.35]) {
      const attempt = canvas.toDataURL('image/webp', nextQuality)
      if (
        attempt.startsWith('data:image/webp') &&
        dataUrlByteLength(attempt) <= options.maxBytes
      ) {
        return attempt
      }
    }
    throw new PersonaImageError('too-large')
  }
  const png = canvas.toDataURL('image/png')
  if (png.startsWith('data:image/png') && dataUrlByteLength(png) <= options.maxBytes) {
    return png
  }
  for (const nextQuality of [0.9, 0.75, 0.6, 0.45, 0.3]) {
    const jpeg = canvas.toDataURL('image/jpeg', nextQuality)
    if (
      jpeg.startsWith('data:image/jpeg') &&
      dataUrlByteLength(jpeg) <= options.maxBytes
    ) {
      return jpeg
    }
  }
  throw new PersonaImageError('too-large')
}

const accentStyles: Record<PersonaFieldAccent, React.CSSProperties> = {
  primary: {
    backgroundColor: 'color-mix(in srgb, var(--as-primary) 14%, transparent)',
    color: 'var(--as-primary)',
  },
  ai: {
    backgroundColor: 'color-mix(in srgb, var(--as-ai) 14%, transparent)',
    color: 'var(--as-ai)',
  },
  success: {
    backgroundColor: 'color-mix(in srgb, var(--as-success) 14%, transparent)',
    color: 'var(--as-success)',
  },
  warning: {
    backgroundColor: 'color-mix(in srgb, var(--as-warning) 18%, transparent)',
    color: 'var(--as-warning)',
  },
  neutral: {
    backgroundColor: 'var(--as-secondary)',
    color: 'var(--as-muted-fg)',
  },
}

export interface PersonaTagChipProps
  extends Omit<React.ComponentProps<'span'>, 'children'> {
  tag: PersonaTag
  size?: 'sm' | 'md'
}

export const PersonaTagChip = React.forwardRef<HTMLSpanElement, PersonaTagChipProps>(
  function PersonaTagChip({ tag, size = 'sm', className, ...props }, ref) {
    const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
    const safeImageUrl = personaTagImageSrc(tag, { thumb: true })
    const showImage = Boolean(safeImageUrl && failedSrc !== safeImageUrl)
    return (
      <span
        ref={ref}
        data-as="persona-tag-chip"
        data-tag={tag.label}
        className={cn(
          'inline-flex max-w-full items-center gap-1 rounded-full border border-[var(--as-border)] bg-[var(--as-secondary)] px-1.5 text-[10px] leading-4 text-[var(--as-muted-fg)]',
          size === 'md' && 'px-2 text-[11px] leading-5',
          className,
        )}
        {...props}
      >
        {showImage ? (
          <img
            src={safeImageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-3 shrink-0 rounded-[3px] object-cover"
            onError={() => setFailedSrc(safeImageUrl ?? null)}
          />
        ) : tag.icon ? (
          <span
            aria-hidden="true"
            className={cn('shrink-0 leading-none', size === 'md' ? 'text-xs' : 'text-[11px]')}
          >
            {tag.icon}
          </span>
        ) : null}
        <span className="min-w-0 truncate">{tag.label}</span>
      </span>
    )
  },
)

export interface PersonaAvatarPickerLabels
  extends PersonaImageCropLabels,
    PersonaImageUploadLabels {
  label: string
  upload: string
  remove: string
  hint: string
  errorUnsupportedType: string
  errorTooLarge: string
  errorReadFailed: string
}

const defaultAvatarPickerLabels: PersonaAvatarPickerLabels = {
  ...defaultPersonaImageCropLabels,
  ...defaultPersonaImageUploadLabels,
  label: 'Avatar',
  upload: 'Upload image',
  remove: 'Remove',
  hint: 'PNG, JPEG or WebP. Cropped square at 128×128.',
  errorUnsupportedType: 'Unsupported image type. Use PNG, JPEG or WebP.',
  errorTooLarge: 'Image is too large. Choose a smaller image.',
  errorReadFailed: 'Could not read that image.',
}

const defaultAvatarEncode = (file: File, crop?: PersonaImageCrop) =>
  encodeImageFile(file, {
    size: PERSONA_AVATAR_SIZE,
    maxBytes: PERSONA_AVATAR_MAX_BYTES,
    crop,
  })

export interface PersonaAvatarPickerProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> {
  value: PersonaMediaValue
  assetId?: string | null
  thumbUrl?: string | null
  icon?: LucideIcon
  name?: string
  accent?: PersonaFieldAccent
  onChange: (dataUrl: string | null) => void
  onChangeAsset?: (asset: PersonaMediaAsset | null) => void
  onUpload?: PersonaUploadHandler
  fallbackToEncode?: boolean
  cropPreview?: boolean
  capture?: boolean | 'user' | 'environment'
  labels?: Partial<PersonaAvatarPickerLabels>
  disabled?: boolean
  encodeImageFile?: (file: File, crop?: PersonaImageCrop) => Promise<string>
}

export const PersonaAvatarPicker = React.forwardRef<
  HTMLDivElement,
  PersonaAvatarPickerProps
>(function PersonaAvatarPicker(
  {
    value,
    assetId,
    thumbUrl,
    icon: Icon,
    name,
    accent = 'neutral',
    onChange,
    onChangeAsset,
    onUpload,
    fallbackToEncode = true,
    cropPreview = true,
    capture,
    labels: labelsProp,
    disabled = false,
    encodeImageFile: encodeProp,
    className,
    ...props
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultAvatarPickerLabels, ...labelsProp }),
    [labelsProp],
  )
  const uid = React.useId()
  const labelId = `${uid}-label`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)

  const safeValue =
    personaMediaSrc(value) ??
    personaMediaSrc(
      assetId || thumbUrl
        ? {
            asset_id: assetId ?? undefined,
            thumb_url: thumbUrl ?? undefined,
          }
        : null,
    )
  const hasValue = Boolean(value || assetId || thumbUrl)
  const initial = (name ?? '').trim().slice(0, 1).toUpperCase()
  const showImage = Boolean(safeValue && failedSrc !== safeValue)

  const imageField = usePersonaImageField({
    kind: 'avatar',
    size: PERSONA_AVATAR_SIZE,
    maxBytes: PERSONA_AVATAR_MAX_BYTES,
    labels,
    defaultEncode: defaultAvatarEncode,
    encodeImageFile: encodeProp,
    onUpload,
    fallbackToEncode,
    cropPreview,
    disabled,
    onAccept: (result) => {
      setFailedSrc(null)
      onChange(result.src)
      onChangeAsset?.(result.asset)
    },
  })

  return (
    <div
      ref={ref}
      data-as="persona-avatar-picker"
      data-dragging={imageField.dragging || undefined}
      role="group"
      aria-labelledby={labelId}
      className={cn(
        'flex flex-col gap-2 rounded-[var(--as-radius-sm)] transition-colors focus-within:outline-none motion-reduce:transition-none',
        imageField.dragging &&
          'bg-[color-mix(in_srgb,var(--as-primary)_8%,transparent)] outline-2 outline-dashed outline-[var(--as-primary)]',
        className,
      )}
      onDragOver={imageField.handleDragOver}
      onDragLeave={imageField.handleDragLeave}
      onDrop={imageField.handleDrop}
      onPaste={imageField.handlePaste}
      {...props}
    >
      <span id={labelId} className="text-sm font-medium text-[var(--as-fg)]">
        {labels.label}
      </span>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          data-as="persona-avatar-preview"
          className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ring-1 ring-[var(--as-border)]"
          style={accentStyles[accent]}
        >
          {showImage ? (
            <img
              src={safeValue ?? ''}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="size-full object-cover"
              onError={() => setFailedSrc(safeValue ?? null)}
            />
          ) : Icon ? (
            <Icon className="size-6" />
          ) : initial ? (
            <span className="text-lg font-semibold">{initial}</span>
          ) : (
            <UserRound className="size-6" />
          )}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              capture={capture}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
              disabled={disabled || imageField.busy}
              onChange={imageField.handleFileInput}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="max-sm:min-h-11"
              disabled={disabled || imageField.busy}
              loading={imageField.busy}
              onClick={() => inputRef.current?.click()}
            >
              <Upload aria-hidden="true" />
              {labels.upload}
            </Button>
            {hasValue ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="max-sm:min-h-11"
                disabled={disabled || imageField.busy}
                onClick={() => {
                  imageField.clearError()
                  setFailedSrc(null)
                  onChange(null)
                  onChangeAsset?.(null)
                }}
              >
                <X aria-hidden="true" />
                {labels.remove}
              </Button>
            ) : null}
          </div>
          {labels.hint ? (
            <p className="text-xs text-[var(--as-muted-fg)]">{labels.hint}</p>
          ) : null}
          {imageField.busy ? (
            <p
              role="status"
              aria-live="polite"
              className="text-xs text-[var(--as-muted-fg)]"
            >
              {imageField.progress === null
                ? labels.uploading
                : labels.uploadProgress(imageField.progress)}
            </p>
          ) : null}
          {imageField.dragging ? (
            <p role="status" className="sr-only">
              {labels.dropActive}
            </p>
          ) : null}
        </div>
      </div>
      {imageField.error ? (
        <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
          {imageField.error}
        </p>
      ) : null}
      {imageField.cropModal}
    </div>
  )
})

export interface PersonaTagEditorLabels
  extends PersonaImageCropLabels,
    PersonaImageUploadLabels {
  label: string
  hint: (maxTags: number) => string
  addTag: string
  empty: string
  labelField: string
  iconField: string
  iconPlaceholder: string
  logoField: string
  uploadLogo: string
  removeLogo: (label: string) => string
  removeTag: (tag: PersonaTag) => string
  count: (count: number, maxTags: number) => string
  errorEmptyLabel: string
  errorDuplicateLabel: (label: string) => string
  errorLabelTooLong: string
  errorIconTooLong: string
  errorMaxTags: (maxTags: number) => string
  errorLogoUnsupportedType: string
  errorLogoTooLarge: string
  errorLogoReadFailed: string
}

const defaultTagEditorLabels: PersonaTagEditorLabels = {
  ...defaultPersonaImageCropLabels,
  ...defaultPersonaImageUploadLabels,
  label: 'Tags',
  hint: (maxTags) => `Up to ${maxTags} tags. Labels are 1–32 characters.`,
  addTag: 'Add tag',
  empty: 'No tags yet.',
  labelField: 'Label',
  iconField: 'Icon',
  iconPlaceholder: 'Emoji or short text',
  logoField: 'Logo',
  uploadLogo: 'Upload logo',
  removeLogo: (label) => (label ? `Remove logo for ${label}` : 'Remove logo'),
  removeTag: (tag) => (tag.label ? `Remove ${tag.label}` : 'Remove tag'),
  count: (count, maxTags) => `${count} / ${maxTags} tags`,
  errorEmptyLabel: 'Enter a tag label.',
  errorDuplicateLabel: (label) => `“${label}” is already used.`,
  errorLabelTooLong: 'Tag labels must be 32 characters or fewer.',
  errorIconTooLong: 'Icons must be 16 characters or fewer.',
  errorMaxTags: (maxTags) =>
    `You can add up to ${maxTags} ${maxTags === 1 ? 'tag' : 'tags'}.`,
  errorLogoUnsupportedType: 'Unsupported logo image type. Use PNG, JPEG or WebP.',
  errorLogoTooLarge: 'Logo image is too large. Choose a smaller image.',
  errorLogoReadFailed: 'Could not read that logo image.',
}

interface TagDraft {
  key: string
  label: string
  icon: string
  imageUrl?: string
  assetId?: string
  url?: string
  thumbUrl?: string
}

interface TagDraftErrors {
  label?: string
  icon?: string
}

function toDraft(tag: PersonaTag, key: string): TagDraft {
  return {
    key,
    label: tag.label,
    icon: tag.icon ?? '',
    imageUrl: tag.imageUrl,
    assetId: tag.assetId,
    url: tag.url,
    thumbUrl: tag.thumbUrl,
  }
}

function toValueTag(draft: TagDraft): PersonaTag {
  const value: PersonaTag = { label: draft.label.trim() }
  const icon = draft.icon.trim()
  if (icon) value.icon = icon
  if (draft.imageUrl) value.imageUrl = draft.imageUrl
  if (draft.assetId) value.assetId = draft.assetId
  if (draft.url) value.url = draft.url
  if (draft.thumbUrl) value.thumbUrl = draft.thumbUrl
  return value
}

function serializeTags(tags: PersonaTag[]): string {
  return JSON.stringify(
    tags.map((tag) => {
      const value: PersonaTag = { label: tag.label.trim() }
      const icon = (tag.icon ?? '').trim()
      if (icon) value.icon = icon
      if (tag.imageUrl) value.imageUrl = tag.imageUrl
      if (tag.assetId) value.assetId = tag.assetId
      if (tag.url) value.url = tag.url
      if (tag.thumbUrl) value.thumbUrl = tag.thumbUrl
      return value
    }),
  )
}

function validateTagDrafts(
  drafts: TagDraft[],
  labels: PersonaTagEditorLabels,
  maxTags: number,
): {
  errors: Record<string, TagDraftErrors>
  valid: PersonaTag[]
  overMax: boolean
} {
  const errors: Record<string, TagDraftErrors> = {}
  const valid: PersonaTag[] = []
  const seen = new Set<string>()
  for (const draft of drafts) {
    const rowErrors: TagDraftErrors = {}
    const label = draft.label.trim()
    const icon = draft.icon.trim()
    if (label.length === 0) rowErrors.label = labels.errorEmptyLabel
    else if (label.length > PERSONA_TAG_LABEL_MAX) rowErrors.label = labels.errorLabelTooLong
    else if (seen.has(label.toLowerCase())) rowErrors.label = labels.errorDuplicateLabel(label)
    if (icon.length > PERSONA_TAG_ICON_MAX) rowErrors.icon = labels.errorIconTooLong
    if (label.length > 0) seen.add(label.toLowerCase())
    if (rowErrors.label || rowErrors.icon) {
      errors[draft.key] = rowErrors
    } else if (valid.length < maxTags) {
      valid.push(toValueTag(draft))
    }
  }
  return { errors, valid, overMax: drafts.length > maxTags }
}

const defaultTagLogoEncode = (file: File, crop?: PersonaImageCrop) =>
  encodeImageFile(file, {
    size: PERSONA_TAG_IMAGE_SIZE,
    maxBytes: PERSONA_TAG_IMAGE_MAX_BYTES,
    crop,
  })

interface PersonaTagRowProps {
  draft: TagDraft
  index: number
  labels: PersonaTagEditorLabels
  errors?: TagDraftErrors
  disabled: boolean
  encodeImageFile?: (file: File, crop?: PersonaImageCrop) => Promise<string>
  onUpload?: PersonaUploadHandler
  fallbackToEncode?: boolean
  cropPreview?: boolean
  capture?: boolean | 'user' | 'environment'
  onPatch: (patch: Partial<TagDraft>) => void
  onRemove: () => void
}

function PersonaTagRow({
  draft,
  index,
  labels,
  errors,
  disabled,
  encodeImageFile: encodeProp,
  onUpload,
  fallbackToEncode = true,
  cropPreview = true,
  capture,
  onPatch,
  onRemove,
}: PersonaTagRowProps) {
  const fileRef = React.useRef<HTMLInputElement>(null)
  const [failedLogoSrc, setFailedLogoSrc] = React.useState<string | null>(null)
  const trimmedLabel = draft.label.trim()
  const trimmedIcon = draft.icon.trim()
  const preview: PersonaTag = {
    label: trimmedLabel || labels.labelField,
    icon: trimmedIcon || undefined,
    imageUrl: draft.imageUrl,
    assetId: draft.assetId,
    url: draft.url,
    thumbUrl: draft.thumbUrl,
  }
  const hasLogo = Boolean(
    draft.imageUrl || draft.assetId || draft.url || draft.thumbUrl,
  )
  const logoSrc = personaTagImageSrc(draft, { thumb: true })
  const showLogoImage = Boolean(logoSrc && failedLogoSrc !== logoSrc)

  const imageField = usePersonaImageField({
    kind: 'tag',
    size: PERSONA_TAG_IMAGE_SIZE,
    maxBytes: PERSONA_TAG_IMAGE_MAX_BYTES,
    labels: {
      ...labels,
      errorUnsupportedType: labels.errorLogoUnsupportedType,
      errorTooLarge: labels.errorLogoTooLarge,
      errorReadFailed: labels.errorLogoReadFailed,
    },
    defaultEncode: defaultTagLogoEncode,
    encodeImageFile: encodeProp,
    onUpload,
    fallbackToEncode,
    cropPreview,
    disabled,
    onAccept: (result) => {
      setFailedLogoSrc(null)
      if (result.asset.asset_id) {
        onPatch({
          imageUrl: result.src,
          assetId: result.asset.asset_id,
          url: result.asset.url,
          thumbUrl: result.asset.thumb_url,
        })
      } else {
        onPatch({
          imageUrl: result.src,
          assetId: undefined,
          url: undefined,
          thumbUrl: undefined,
        })
      }
    },
  })

  return (
    <li
      data-as="persona-tag-row"
      data-dragging={imageField.dragging || undefined}
      className={cn(
        'rounded-[var(--as-radius-sm)] border border-[var(--as-border)] p-2 transition-colors motion-reduce:transition-none',
        imageField.dragging &&
          'border-[var(--as-primary)] bg-[color-mix(in_srgb,var(--as-primary)_8%,transparent)]',
      )}
      onDragOver={imageField.handleDragOver}
      onDragLeave={imageField.handleDragLeave}
      onDrop={imageField.handleDrop}
      onPaste={imageField.handlePaste}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 space-y-2">
          {trimmedLabel || trimmedIcon || hasLogo ? (
            <PersonaTagChip tag={preview} />
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              label={`${labels.labelField} ${index + 1}`}
              value={draft.label}
              placeholder={labels.labelField}
              error={errors?.label}
              disabled={disabled}
              onChange={(event) => onPatch({ label: event.target.value })}
            />
            <Input
              label={`${labels.iconField} ${index + 1}`}
              value={draft.icon}
              placeholder={labels.iconPlaceholder}
              error={errors?.icon}
              disabled={disabled}
              onChange={(event) => onPatch({ icon: event.target.value })}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--as-muted-fg)]">{labels.logoField}</span>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              capture={capture}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
              disabled={disabled || imageField.busy}
              onChange={imageField.handleFileInput}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="max-sm:min-h-11"
              disabled={disabled || imageField.busy}
              loading={imageField.busy}
              onClick={() => fileRef.current?.click()}
            >
              <Upload aria-hidden="true" />
              {labels.uploadLogo}
            </Button>
            {hasLogo ? (
              <span className="inline-flex items-center gap-1">
                {showLogoImage ? (
                  <img
                    src={logoSrc}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="size-6 rounded-[var(--as-radius-sm)] border border-[var(--as-border)] object-cover"
                    onError={() => setFailedLogoSrc(logoSrc ?? null)}
                  />
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="max-sm:min-h-11 max-sm:min-w-11"
                  disabled={disabled || imageField.busy}
                  aria-label={labels.removeLogo(trimmedLabel)}
                  title={labels.removeLogo(trimmedLabel)}
                  onClick={() => {
                    imageField.clearError()
                    setFailedLogoSrc(null)
                    onPatch({
                      imageUrl: undefined,
                      assetId: undefined,
                      url: undefined,
                      thumbUrl: undefined,
                    })
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              </span>
            ) : null}
          </div>
          {imageField.busy ? (
            <p
              role="status"
              aria-live="polite"
              className="text-xs text-[var(--as-muted-fg)]"
            >
              {imageField.progress === null
                ? labels.uploading
                : labels.uploadProgress(imageField.progress)}
            </p>
          ) : null}
          {imageField.dragging ? (
            <p role="status" className="sr-only">
              {labels.dropActive}
            </p>
          ) : null}
          {imageField.error ? (
            <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
              {imageField.error}
            </p>
          ) : null}
          {imageField.cropModal}
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-8 shrink-0 rounded-[var(--as-radius-sm)] max-sm:size-11"
          disabled={disabled}
          aria-label={labels.removeTag({ label: trimmedLabel })}
          title={labels.removeTag({ label: trimmedLabel })}
          onClick={onRemove}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  )
}

export interface PersonaTagEditorProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> {
  tags: PersonaTag[]
  onChange: (tags: PersonaTag[]) => void
  maxTags?: number
  labels?: Partial<PersonaTagEditorLabels>
  disabled?: boolean
  encodeImageFile?: (file: File, crop?: PersonaImageCrop) => Promise<string>
  onUpload?: PersonaUploadHandler
  fallbackToEncode?: boolean
  cropPreview?: boolean
  capture?: boolean | 'user' | 'environment'
}

export const PersonaTagEditor = React.forwardRef<HTMLDivElement, PersonaTagEditorProps>(
  function PersonaTagEditor(
    {
      tags,
      onChange,
      maxTags = PERSONA_MAX_TAGS,
      labels: labelsProp,
      disabled = false,
      encodeImageFile: encodeProp,
      onUpload,
      fallbackToEncode = true,
      cropPreview = true,
      capture,
      className,
      ...props
    },
    ref,
  ) {
    const labels = React.useMemo(
      () => ({ ...defaultTagEditorLabels, ...labelsProp }),
      [labelsProp],
    )
    const uid = React.useId()
    const labelId = `${uid}-label`
    const keyRef = React.useRef(0)
    const nextKey = () => {
      keyRef.current += 1
      return `${uid}-${keyRef.current}`
    }
    const [drafts, setDrafts] = React.useState<TagDraft[]>(() =>
      tags.map((tag, index) => toDraft(tag, `${uid}-init-${index}`)),
    )
    const lastEmitted = React.useRef<string | null>(serializeTags(tags))
    const [showMaxError, setShowMaxError] = React.useState(false)

    React.useEffect(() => {
      const incoming = serializeTags(tags)
      if (lastEmitted.current === incoming) return
      keyRef.current += 1
      setDrafts(tags.map((tag, index) => toDraft(tag, `${uid}-${keyRef.current}-${index}`)))
      lastEmitted.current = incoming
      setShowMaxError(false)
    }, [tags, uid])

    const validation = React.useMemo(
      () => validateTagDrafts(drafts, labels, maxTags),
      [drafts, labels, maxTags],
    )

    const applyDrafts = (next: TagDraft[]) => {
      setDrafts(next)
      const result = validateTagDrafts(next, labels, maxTags)
      const serialized = JSON.stringify(result.valid)
      if (lastEmitted.current !== serialized) {
        lastEmitted.current = serialized
        onChange(result.valid)
      }
      if (next.length < maxTags) setShowMaxError(false)
    }

    const handleAdd = () => {
      if (drafts.length >= maxTags) {
        setShowMaxError(true)
        return
      }
      setShowMaxError(false)
      applyDrafts([...drafts, { key: nextKey(), label: '', icon: '' }])
    }

    const patchDraft = (key: string, patch: Partial<TagDraft>) => {
      applyDrafts(drafts.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)))
    }

    const removeDraft = (key: string) => {
      setShowMaxError(false)
      applyDrafts(drafts.filter((draft) => draft.key !== key))
    }

    const maxError = showMaxError || validation.overMax

    return (
      <div
        ref={ref}
        data-as="persona-tag-editor"
        role="group"
        aria-labelledby={labelId}
        className={cn('flex flex-col gap-2', className)}
        {...props}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span id={labelId} className="text-sm font-medium text-[var(--as-fg)]">
              {labels.label}
            </span>
            {labels.hint ? (
              <p className="text-xs text-[var(--as-muted-fg)]">{labels.hint(maxTags)}</p>
            ) : null}
          </div>
          <span className="shrink-0 text-[11px] text-[var(--as-muted-fg)]">
            {labels.count(drafts.length, maxTags)}
          </span>
        </div>
        {drafts.length === 0 ? (
          <p className="text-xs text-[var(--as-muted-fg)]">{labels.empty}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {drafts.map((draft, index) => (
              <PersonaTagRow
                key={draft.key}
                draft={draft}
                index={index}
                labels={labels}
                errors={validation.errors[draft.key]}
                disabled={disabled}
                encodeImageFile={encodeProp}
                onUpload={onUpload}
                fallbackToEncode={fallbackToEncode}
                cropPreview={cropPreview}
                capture={capture}
                onPatch={(patch) => patchDraft(draft.key, patch)}
                onRemove={() => removeDraft(draft.key)}
              />
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={handleAdd}
          >
            <Plus aria-hidden="true" />
            {labels.addTag}
          </Button>
        </div>
        {maxError ? (
          <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
            {labels.errorMaxTags(maxTags)}
          </p>
        ) : null}
      </div>
    )
  },
)

export interface PersonaAccentPickerLabels {
  label: string
  accents: Record<PersonaAccent, string>
}

const defaultAccentPickerLabels: PersonaAccentPickerLabels = {
  label: 'Accent',
  accents: {
    primary: 'Primary',
    ai: 'AI',
    success: 'Success',
    warning: 'Warning',
    neutral: 'Neutral',
  },
}

export interface PersonaAccentPickerProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> {
  value: PersonaAccent
  onChange: (accent: PersonaAccent) => void
  labels?: Partial<PersonaAccentPickerLabels> & {
    accents?: Partial<Record<PersonaAccent, string>>
  }
  disabled?: boolean
}

export const PersonaAccentPicker = React.forwardRef<
  HTMLDivElement,
  PersonaAccentPickerProps
>(function PersonaAccentPicker(
  { value, onChange, labels: labelsProp, disabled = false, className, ...props },
  ref,
) {
  const labels = React.useMemo(
    () => ({
      ...defaultAccentPickerLabels,
      ...labelsProp,
      accents: {
        ...defaultAccentPickerLabels.accents,
        ...(labelsProp?.accents ?? {}),
      },
    }),
    [labelsProp],
  )
  const uid = React.useId()
  const labelId = `${uid}-label`
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const selectedIndex = Math.max(0, PERSONA_ACCENTS.indexOf(value))

  const move = (index: number) => {
    if (disabled) return
    const count = PERSONA_ACCENTS.length
    const next = ((index % count) + count) % count
    const accent = PERSONA_ACCENTS[next] ?? 'neutral'
    onChange(accent)
    optionRefs.current[next]?.focus()
  }

  return (
    <div
      ref={ref}
      data-as="persona-accent-picker"
      role="radiogroup"
      aria-labelledby={labelId}
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      <span id={labelId} className="text-sm font-medium text-[var(--as-fg)]">
        {labels.label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {PERSONA_ACCENTS.map((accent, index) => {
          const selected = accent === value
          return (
            <button
              key={accent}
              ref={(node) => {
                optionRefs.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={index === selectedIndex ? 0 : -1}
              data-as="persona-accent-option"
              data-accent={accent}
              disabled={disabled}
              onClick={() => onChange(accent)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  event.preventDefault()
                  move(selectedIndex + 1)
                } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  move(selectedIndex - 1)
                } else if (event.key === 'Home') {
                  event.preventDefault()
                  move(0)
                } else if (event.key === 'End') {
                  event.preventDefault()
                  move(PERSONA_ACCENTS.length - 1)
                } else if (event.key === ' ' || event.key === 'Enter') {
                  event.preventDefault()
                  onChange(accent)
                }
              }}
              className={cn(
                'inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none',
                selected
                  ? 'border-[var(--as-primary)] bg-[color-mix(in_srgb,var(--as-primary)_12%,transparent)] text-[var(--as-fg)]'
                  : 'border-[var(--as-border)] text-[var(--as-muted-fg)] hover:bg-[var(--as-secondary)]',
              )}
            >
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full ring-1 ring-[var(--as-border)]"
                style={accentStyles[accent]}
              />
              {labels.accents[accent]}
            </button>
          )
        })}
      </div>
    </div>
  )
})

export interface PersonaIconPickerOption {
  key: string
  icon: LucideIcon
  label: string
}

export interface PersonaIconPickerLabels {
  label: string
  clear: string
}

const defaultIconPickerLabels: PersonaIconPickerLabels = {
  label: 'Icon',
  clear: 'Clear icon',
}

export interface PersonaIconPickerProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> {
  options: PersonaIconPickerOption[]
  value: string | null
  onChange: (key: string | null) => void
  labels?: Partial<PersonaIconPickerLabels>
  disabled?: boolean
  clearable?: boolean
}

export const PersonaIconPicker = React.forwardRef<
  HTMLDivElement,
  PersonaIconPickerProps
>(function PersonaIconPicker(
  {
    options,
    value,
    onChange,
    labels: labelsProp,
    disabled = false,
    clearable = true,
    className,
    ...props
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultIconPickerLabels, ...labelsProp }),
    [labelsProp],
  )
  const uid = React.useId()
  const labelId = `${uid}-label`
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const selectedIndex = options.findIndex((option) => option.key === value)
  const tabStopIndex = selectedIndex >= 0 ? selectedIndex : 0

  const move = (from: number, delta: number) => {
    if (disabled || options.length === 0) return
    const count = options.length
    const start = from >= 0 ? from : 0
    const next = ((start + delta) % count + count) % count
    const option = options[next]
    if (!option) return
    onChange(option.key)
    optionRefs.current[next]?.focus()
  }

  return (
    <div
      ref={ref}
      data-as="persona-icon-picker"
      role="radiogroup"
      aria-labelledby={labelId}
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      <span id={labelId} className="text-sm font-medium text-[var(--as-fg)]">
        {labels.label}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {options.map((option, index) => {
          const Icon = option.icon
          const selected = option.key === value
          return (
            <button
              key={option.key}
              ref={(node) => {
                optionRefs.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              title={option.label}
              data-as="persona-icon-option"
              data-icon-key={option.key}
              tabIndex={index === tabStopIndex ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(option.key)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  event.preventDefault()
                  move(selectedIndex, 1)
                } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  move(selectedIndex, -1)
                } else if (event.key === 'Home') {
                  event.preventDefault()
                  const first = options[0]
                  if (first) {
                    onChange(first.key)
                    optionRefs.current[0]?.focus()
                  }
                } else if (event.key === 'End') {
                  event.preventDefault()
                  const last = options[options.length - 1]
                  if (last) {
                    onChange(last.key)
                    optionRefs.current[options.length - 1]?.focus()
                  }
                } else if (event.key === ' ' || event.key === 'Enter') {
                  event.preventDefault()
                  onChange(option.key)
                }
              }}
              className={cn(
                'inline-flex size-11 cursor-pointer items-center justify-center rounded-[var(--as-radius)] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none',
                selected
                  ? 'border-[var(--as-primary)] bg-[color-mix(in_srgb,var(--as-primary)_12%,transparent)] text-[var(--as-primary)]'
                  : 'border-[var(--as-border)] text-[var(--as-fg)] hover:bg-[var(--as-secondary)]',
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
            </button>
          )
        })}
        {clearable && value !== null ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => onChange(null)}
          >
            <X aria-hidden="true" />
            {labels.clear}
          </Button>
        ) : null}
      </div>
    </div>
  )
})

export interface PersonaResponseLanguageFieldLabels {
  label: string
  autoLabel: string
  placeholder: string
  searchLabel: string
  searchPlaceholder: string
  clearLabel: string
  emptyLabel: string
}

const defaultResponseLanguageFieldLabels: PersonaResponseLanguageFieldLabels = {
  label: 'Reply language',
  autoLabel: 'Auto',
  placeholder: 'Select a language…',
  searchLabel: 'Search languages',
  searchPlaceholder: 'Search languages…',
  clearLabel: 'Clear',
  emptyLabel: 'No languages match',
}

export interface PersonaResponseLanguageFieldProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> {
  value?: string | null
  onChange: (value: string) => void
  label?: string
  hideLabel?: boolean
  disabled?: boolean
  clearable?: boolean
  codes?: string[]
  labels?: Partial<PersonaResponseLanguageFieldLabels>
  id?: string
}

export const PersonaResponseLanguageField = React.forwardRef<
  HTMLDivElement,
  PersonaResponseLanguageFieldProps
>(function PersonaResponseLanguageField(
  {
    value,
    onChange,
    label,
    hideLabel = false,
    disabled = false,
    clearable = true,
    codes,
    labels: labelsProp,
    id,
    className,
    ...props
  },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultResponseLanguageFieldLabels, ...labelsProp }),
    [labelsProp],
  )
  const options = React.useMemo<ComboboxOption[]>(
    () => [
      { value: 'auto', label: labels.autoLabel },
      ...localeOptions(codes),
    ],
    [codes, labels.autoLabel],
  )
  const supported = Boolean(
    value && value !== 'auto' && findLocaleOption(value),
  )
  const selectedValue = supported ? value ?? 'auto' : 'auto'

  return (
    <div ref={ref} className={cn('w-full', className)} {...props}>
      <Combobox
        id={id}
        options={options}
        value={selectedValue}
        onChange={(next) => onChange(next === '' ? 'auto' : next)}
        label={label ?? labels.label}
        hideLabel={hideLabel}
        placeholder={labels.placeholder}
        searchLabel={labels.searchLabel}
        searchPlaceholder={labels.searchPlaceholder}
        clearLabel={labels.clearLabel}
        emptyLabel={labels.emptyLabel}
        clearable={clearable && selectedValue !== 'auto'}
        disabled={disabled}
      />
    </div>
  )
})
