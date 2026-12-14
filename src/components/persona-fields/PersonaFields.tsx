import * as React from 'react'
import { Plus, Trash2, Upload, UserRound, X, type LucideIcon } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Button } from '../button/Button'
import { Input } from '../input/Input'

export interface PersonaTag {
  label: string
  icon?: string
  imageUrl?: string
}

export const PERSONA_AVATAR_SIZE = 128
export const PERSONA_AVATAR_MAX_BYTES = 96 * 1024
export const PERSONA_TAG_IMAGE_SIZE = 32
export const PERSONA_TAG_IMAGE_MAX_BYTES = 32 * 1024
export const PERSONA_TAG_LABEL_MAX = 32
export const PERSONA_TAG_ICON_MAX = 16
export const PERSONA_MAX_TAGS = 8

export type PersonaImageErrorCode = 'unsupported' | 'too-large' | 'decode'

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
}

type PersonaFieldAccent = 'primary' | 'ai' | 'success' | 'warning' | 'neutral'

const allowedImageTypes = ['image/png', 'image/jpeg', 'image/webp']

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

export async function encodeImageFile(
  file: File,
  options: EncodeImageFileOptions,
): Promise<string> {
  if (!isPersonaImageType(file.type)) throw new PersonaImageError('unsupported')
  const dataUrl = await readFileAsDataUrl(file)
  const image = await loadImage(dataUrl)
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  if (!width || !height) throw new PersonaImageError('decode')
  const canvas = document.createElement('canvas')
  canvas.width = options.size
  canvas.height = options.size
  const context = canvas.getContext('2d')
  if (!context) throw new PersonaImageError('decode')
  const scale = Math.max(options.size / width, options.size / height)
  const drawWidth = width * scale
  const drawHeight = height * scale
  const dx = (options.size - drawWidth) / 2
  const dy = (options.size - drawHeight) / 2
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
        {tag.imageUrl ? (
          <img
            src={tag.imageUrl}
            alt=""
            aria-hidden="true"
            className="size-3 shrink-0 rounded-[3px] object-cover"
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

export interface PersonaAvatarPickerLabels {
  label: string
  upload: string
  remove: string
  hint: string
  errorUnsupportedType: string
  errorTooLarge: string
  errorReadFailed: string
}

const defaultAvatarPickerLabels: PersonaAvatarPickerLabels = {
  label: 'Avatar',
  upload: 'Upload image',
  remove: 'Remove',
  hint: 'PNG, JPEG or WebP. Cropped square at 128×128.',
  errorUnsupportedType: 'Unsupported image type. Use PNG, JPEG or WebP.',
  errorTooLarge: 'Image is too large. Choose a smaller image.',
  errorReadFailed: 'Could not read that image.',
}

const defaultAvatarEncode = (file: File) =>
  encodeImageFile(file, {
    size: PERSONA_AVATAR_SIZE,
    maxBytes: PERSONA_AVATAR_MAX_BYTES,
  })

export interface PersonaAvatarPickerProps
  extends Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> {
  value: string | null
  icon?: LucideIcon
  accent?: PersonaFieldAccent
  onChange: (dataUrl: string | null) => void
  labels?: Partial<PersonaAvatarPickerLabels>
  disabled?: boolean
  encodeImageFile?: (file: File) => Promise<string>
}

export const PersonaAvatarPicker = React.forwardRef<
  HTMLDivElement,
  PersonaAvatarPickerProps
>(function PersonaAvatarPicker(
  {
    value,
    icon: Icon,
    accent = 'neutral',
    onChange,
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
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [failedValue, setFailedValue] = React.useState<string | null>(null)

  const showImage = Boolean(value && failedValue !== value)

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError(null)
    if (!isPersonaImageType(file.type)) {
      setError(labels.errorUnsupportedType)
      return
    }
    setBusy(true)
    try {
      const encoded = await (encodeProp ?? defaultAvatarEncode)(file)
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(encoded)) {
        setError(labels.errorReadFailed)
        return
      }
      if (dataUrlByteLength(encoded) > PERSONA_AVATAR_MAX_BYTES) {
        setError(labels.errorTooLarge)
        return
      }
      onChange(encoded)
    } catch (caught) {
      if (caught instanceof PersonaImageError && caught.code === 'unsupported') {
        setError(labels.errorUnsupportedType)
      } else if (caught instanceof PersonaImageError && caught.code === 'too-large') {
        setError(labels.errorTooLarge)
      } else {
        setError(labels.errorReadFailed)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      ref={ref}
      data-as="persona-avatar-picker"
      role="group"
      aria-labelledby={labelId}
      className={cn('flex flex-col gap-2', className)}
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
              src={value ?? ''}
              alt=""
              className="size-full object-cover"
              onError={() => setFailedValue(value)}
            />
          ) : Icon ? (
            <Icon className="size-6" />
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
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
              disabled={disabled}
              onChange={handleFile}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              loading={busy}
              onClick={() => inputRef.current?.click()}
            >
              <Upload aria-hidden="true" />
              {labels.upload}
            </Button>
            {value ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || busy}
                onClick={() => {
                  setError(null)
                  onChange(null)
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
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
})

export interface PersonaTagEditorLabels {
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
  }
}

function toValueTag(draft: TagDraft): PersonaTag {
  const value: PersonaTag = { label: draft.label.trim() }
  const icon = draft.icon.trim()
  if (icon) value.icon = icon
  if (draft.imageUrl) value.imageUrl = draft.imageUrl
  return value
}

function serializeTags(tags: PersonaTag[]): string {
  return JSON.stringify(
    tags.map((tag) => {
      const value: PersonaTag = { label: tag.label.trim() }
      const icon = (tag.icon ?? '').trim()
      if (icon) value.icon = icon
      if (tag.imageUrl) value.imageUrl = tag.imageUrl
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

const defaultTagLogoEncode = (file: File) =>
  encodeImageFile(file, {
    size: PERSONA_TAG_IMAGE_SIZE,
    maxBytes: PERSONA_TAG_IMAGE_MAX_BYTES,
  })

interface PersonaTagRowProps {
  draft: TagDraft
  index: number
  labels: PersonaTagEditorLabels
  errors?: TagDraftErrors
  disabled: boolean
  encodeImageFile?: (file: File) => Promise<string>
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
  onPatch,
  onRemove,
}: PersonaTagRowProps) {
  const fileRef = React.useRef<HTMLInputElement>(null)
  const [busy, setBusy] = React.useState(false)
  const [logoError, setLogoError] = React.useState<string | null>(null)
  const trimmedLabel = draft.label.trim()
  const trimmedIcon = draft.icon.trim()
  const preview: PersonaTag = {
    label: trimmedLabel || labels.labelField,
    icon: trimmedIcon || undefined,
    imageUrl: draft.imageUrl,
  }

  const handleLogoFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setLogoError(null)
    if (!isPersonaImageType(file.type)) {
      setLogoError(labels.errorLogoUnsupportedType)
      return
    }
    setBusy(true)
    try {
      const encoded = await (encodeProp ?? defaultTagLogoEncode)(file)
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(encoded)) {
        setLogoError(labels.errorLogoReadFailed)
        return
      }
      if (dataUrlByteLength(encoded) > PERSONA_TAG_IMAGE_MAX_BYTES) {
        setLogoError(labels.errorLogoTooLarge)
        return
      }
      onPatch({ imageUrl: encoded })
    } catch (caught) {
      if (caught instanceof PersonaImageError && caught.code === 'unsupported') {
        setLogoError(labels.errorLogoUnsupportedType)
      } else if (caught instanceof PersonaImageError && caught.code === 'too-large') {
        setLogoError(labels.errorLogoTooLarge)
      } else {
        setLogoError(labels.errorLogoReadFailed)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <li
      data-as="persona-tag-row"
      className="rounded-[var(--as-radius-sm)] border border-[var(--as-border)] p-2"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 space-y-2">
          {trimmedLabel || trimmedIcon || draft.imageUrl ? (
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
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
              disabled={disabled || busy}
              onChange={handleLogoFile}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              loading={busy}
              onClick={() => fileRef.current?.click()}
            >
              <Upload aria-hidden="true" />
              {labels.uploadLogo}
            </Button>
            {draft.imageUrl ? (
              <span className="inline-flex items-center gap-1">
                <img
                  src={draft.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="size-6 rounded-[var(--as-radius-sm)] border border-[var(--as-border)] object-cover"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={disabled || busy}
                  aria-label={labels.removeLogo(trimmedLabel)}
                  title={labels.removeLogo(trimmedLabel)}
                  onClick={() => {
                    setLogoError(null)
                    onPatch({ imageUrl: undefined })
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              </span>
            ) : null}
          </div>
          {logoError ? (
            <p role="alert" className="text-xs font-medium text-[var(--as-danger)]">
              {logoError}
            </p>
          ) : null}
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-8 shrink-0 rounded-[var(--as-radius-sm)]"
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
  encodeImageFile?: (file: File) => Promise<string>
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
