import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import { Star, UserRound } from 'lucide-react'

import {
  PERSONA_ACCENTS,
  PERSONA_DESCRIPTION_MAX,
  PERSONA_IMAGE_MAX_SOURCE_BYTES,
  PERSONA_LANGUAGE_NOTES_MAX,
  PERSONA_LOCALE_DESCRIPTION_MAX,
  PERSONA_LOCALE_LANGUAGE_NOTES_MAX,
  PERSONA_LOCALE_NAME_MAX,
  PERSONA_NAME_MAX,
  PERSONA_PROMPT_HARD_MAX,
  PERSONA_PROMPT_SOFT_MAX,
  PersonaAccentPicker,
  PersonaAvatarPicker,
  PersonaIconPicker,
  PersonaImageError,
  PersonaResponseLanguageField,
  PersonaTagChip,
  PersonaTagEditor,
  encodeImageFile,
  isSafePersonaImageUrl,
  isSafePersonaMediaUrl,
  personaAvatarFromContract,
  personaAvatarToContract,
  personaMediaPath,
  personaMediaSrc,
  personaTagImageFromContract,
  personaTagImageToContract,
  type PersonaTag,
} from '../src/components/persona-fields'

const avatarDataUrl = 'data:image/webp;base64,AAAA'
const logoDataUrl = 'data:image/png;base64,BBBB'
const assetId = 'a'.repeat(64)
const mediaPath = `/api/v1/personas/media/${assetId}`

async function acceptCrop() {
  const apply = await screen.findByRole('button', { name: 'Use image' })
  fireEvent.click(apply)
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('PersonaTagChip', () => {
  it('renders label, icon and logo image variants', () => {
    const { container, rerender } = render(
      <PersonaTagChip tag={{ label: 'Care', icon: '🩺' }} />,
    )
    expect(container.querySelector('[data-as="persona-tag-chip"]')).toHaveTextContent(
      'Care',
    )
    expect(container).toHaveTextContent('🩺')
    rerender(
      <PersonaTagChip tag={{ label: 'Care', imageUrl: logoDataUrl }} />,
    )
    const image = container.querySelector('img')
    expect(image).toHaveAttribute('src', logoDataUrl)
    expect(image).toHaveAttribute('alt', '')
  })
})

describe('PersonaAvatarPicker', () => {
  it('uploads a valid image through the injected encoder and removes it', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const encode = vi.fn().mockResolvedValue(avatarDataUrl)
    const { container } = render(
      <PersonaAvatarPicker
        value={null}
        icon={undefined}
        accent="ai"
        onChange={onChange}
        encodeImageFile={encode}
      />,
    )
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    expect(input).toHaveAttribute('accept', 'image/png,image/jpeg,image/webp')
    const file = new File(['avatar'], 'avatar.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })
    expect(
      await screen.findByRole('dialog', { name: 'Crop image' }),
    ).toBeInTheDocument()
    await acceptCrop()
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(avatarDataUrl),
    )
    expect(encode).toHaveBeenCalledWith(file)
    expect(
      screen.queryByRole('button', { name: 'Remove' }),
    ).not.toBeInTheDocument()

    const { container: filled } = render(
      <PersonaAvatarPicker
        value={avatarDataUrl}
        onChange={onChange}
        labels={{ label: 'Profile photo' }}
      />,
    )
    expect(filled.querySelector('img')).toHaveAttribute('src', avatarDataUrl)
    await user.click(screen.getByRole('button', { name: 'Remove' }))
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('reports unsupported types and too-large images inline without emitting', async () => {
    const onChange = vi.fn()
    const encode = vi.fn().mockResolvedValue(avatarDataUrl)
    const { container, rerender } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        encodeImageFile={encode}
      />,
    )
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const gif = new File(['x'], 'avatar.gif', { type: 'image/gif' })
    fireEvent.change(input, { target: { files: [gif] } })
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unsupported image type. Use PNG, JPEG or WebP.',
    )
    expect(encode).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()

    const failing = vi
      .fn()
      .mockRejectedValue(new PersonaImageError('too-large'))
    rerender(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        encodeImageFile={failing}
      />,
    )
    const png = new File(['x'], 'avatar.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [png] } })
    await acceptCrop()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Image is too large. Choose a smaller image.',
      ),
    )
    expect(onChange).not.toHaveBeenCalled()
  })

  it('is axe-clean with the avatar set, hint and an inline error', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <PersonaAvatarPicker value={avatarDataUrl} onChange={onChange} />,
    )
    expect(await axe(container)).toHaveNoViolations()

    const failing = vi
      .fn()
      .mockRejectedValue(new PersonaImageError('decode'))
    const { container: errorContainer } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        encodeImageFile={failing}
      />,
    )
    const input = errorContainer.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    fireEvent.change(input, {
      target: {
        files: [new File(['x'], 'avatar.png', { type: 'image/png' })],
      },
    })
    await acceptCrop()
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
    expect(await axe(errorContainer)).toHaveNoViolations()
  })
})

describe('PersonaTagEditor', () => {
  it('adds, edits, validates and removes tags emitting only valid value-form items', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<PersonaTagEditor tags={[]} onChange={onChange} />)
    const addButton = screen.getByRole('button', { name: 'Add tag' })
    addButton.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByLabelText('Label 1')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a tag label.')
    expect(onChange).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('Label 1'), '  Research  ')
    expect(onChange).toHaveBeenLastCalledWith([{ label: 'Research' }])
    await user.type(screen.getByLabelText('Icon 1'), 'ai')
    expect(onChange).toHaveBeenLastCalledWith([
      { label: 'Research', icon: 'ai' },
    ])
    expect(screen.getByText('Research')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove Research' }))
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(screen.getByText('No tags yet.')).toBeInTheDocument()
  })

  it('reports empty, duplicate, too-long and over-max validation', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const initialTags: PersonaTag[] = [{ label: 'Care' }]
    const { rerender } = render(
      <PersonaTagEditor
        tags={initialTags}
        onChange={onChange}
        maxTags={1}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Add tag' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'You can add up to 1 tag.',
    )
    expect(screen.queryByLabelText('Label 2')).not.toBeInTheDocument()

    rerender(
      <PersonaTagEditor
        tags={initialTags}
        onChange={onChange}
        maxTags={3}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Add tag' }))
    await user.type(screen.getByLabelText('Label 2'), 'care')
    expect(screen.getByText('“care” is already used.')).toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith([{ label: 'Care' }])

    await user.clear(screen.getByLabelText('Label 2'))
    expect(screen.getByText('Enter a tag label.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Label 2'), 'x'.repeat(33))
    expect(
      screen.getByText('Tag labels must be 32 characters or fewer.'),
    ).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Icon 2'))
    await user.type(screen.getByLabelText('Icon 2'), 'y'.repeat(17))
    expect(
      screen.getByText('Icons must be 16 characters or fewer.'),
    ).toBeInTheDocument()
  })

  it('uploads and removes a tag logo through the injected encoder', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const encode = vi.fn().mockResolvedValue(logoDataUrl)
    const { container } = render(
      <PersonaTagEditor
        tags={[{ label: 'Care', icon: '🩺' }]}
        onChange={onChange}
        encodeImageFile={encode}
      />,
    )
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    expect(input).toHaveAttribute('accept', 'image/png,image/jpeg,image/webp')
    const file = new File(['logo'], 'logo.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })
    await acceptCrop()
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith([
        { label: 'Care', icon: '🩺', imageUrl: logoDataUrl },
      ]),
    )
    expect(container.querySelector('img')).toHaveAttribute('src', logoDataUrl)
    await user.click(
      screen.getByRole('button', { name: 'Remove logo for Care' }),
    )
    expect(onChange).toHaveBeenLastCalledWith([
      { label: 'Care', icon: '🩺' },
    ])
  })

  it('reports logo type and size errors inline', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <PersonaTagEditor
        tags={[{ label: 'Care' }]}
        onChange={onChange}
        encodeImageFile={vi.fn().mockRejectedValue(new PersonaImageError('too-large'))}
      />,
    )
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    fireEvent.change(input, {
      target: { files: [new File(['x'], 'logo.gif', { type: 'image/gif' })] },
    })
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unsupported logo image type. Use PNG, JPEG or WebP.',
    )
    fireEvent.change(input, {
      target: { files: [new File(['x'], 'logo.png', { type: 'image/png' })] },
    })
    await acceptCrop()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Logo image is too large. Choose a smaller image.',
      ),
    )
    expect(onChange).not.toHaveBeenCalled()
  })

  it('reaches avatar and tag editor controls with Tab in DOM order', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <PersonaAvatarPicker value={avatarDataUrl} onChange={vi.fn()} />,
    )
    screen.getByRole('button', { name: 'Upload image' }).focus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Remove' })).toHaveFocus()
    unmount()

    render(<PersonaTagEditor tags={[{ label: 'Care' }]} onChange={vi.fn()} />)
    screen.getByLabelText('Label 1').focus()
    await user.tab()
    expect(screen.getByLabelText('Icon 1')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Upload logo' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Remove Care' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Add tag' })).toHaveFocus()
  })

  it('is axe-clean with all editor fields visible', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <div>
        <PersonaAvatarPicker value={avatarDataUrl} onChange={vi.fn()} />
        <PersonaTagEditor
          tags={[
            { label: 'Care', icon: '🩺', imageUrl: logoDataUrl },
            { label: 'Research' },
          ]}
          onChange={onChange}
        />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('PersonaAvatarPicker async upload and assets', () => {
  it('uploads through onUpload with progress and emits a media asset reference', async () => {
    const onChange = vi.fn()
    const onChangeAsset = vi.fn()
    let resolveUpload: (value: { asset_id: string; url: string; thumb_url: string }) => void =
      () => {}
    let uploadContext:
      | { kind: string; maxBytes: number; size: number }
      | undefined
    const onUpload = vi.fn(
      (
        _file: File,
        context: {
          kind: string
          maxBytes: number
          size: number
          onProgress: (percent: number | null) => void
        },
      ) => {
        uploadContext = context
        context.onProgress(40)
        return new Promise<{ asset_id: string; url: string; thumb_url: string }>(
          (resolve) => {
            resolveUpload = resolve
          },
        )
      },
    )
    const { container } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        onChangeAsset={onChangeAsset}
        onUpload={onUpload}
      />,
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(['avatar'], 'avatar.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })
    await acceptCrop()
    await waitFor(() => expect(onUpload).toHaveBeenCalled())
    expect(uploadContext).toMatchObject({
      kind: 'avatar',
      maxBytes: 96 * 1024,
    })
    expect(onUpload.mock.calls[0]?.[0]).toBe(file)
    expect(screen.getByRole('status')).toHaveTextContent('Uploading 40%…')
    expect(
      screen.getByRole('button', { name: 'Upload image' }),
    ).toHaveAttribute('aria-busy', 'true')
    expect(
      screen.getByRole('button', { name: 'Upload image' }),
    ).toBeDisabled()
    resolveUpload({
      asset_id: assetId,
      url: `${mediaPath}/thumb`,
      thumb_url: mediaPath,
    })
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(`${mediaPath}/thumb`),
    )
    expect(onChangeAsset).toHaveBeenCalledWith({
      asset_id: assetId,
      url: `${mediaPath}/thumb`,
      thumb_url: mediaPath,
    })
  })

  it('accepts uploaded data-url results and falls back to local encode on upload failure', async () => {
    const onChange = vi.fn()
    const onUploadDataUrl = vi.fn().mockResolvedValue(avatarDataUrl)
    const { container, unmount } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        onUpload={onUploadDataUrl}
      />,
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, {
      target: {
        files: [new File(['avatar'], 'avatar.png', { type: 'image/png' })],
      },
    })
    await acceptCrop()
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(avatarDataUrl))
    unmount()

    const onChangeFallback = vi.fn()
    const encode = vi.fn().mockResolvedValue(avatarDataUrl)
    const onUploadFail = vi.fn().mockRejectedValue(new Error('network'))
    const { container: fallbackContainer } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChangeFallback}
        onUpload={onUploadFail}
        encodeImageFile={encode}
      />,
    )
    const fallbackInput = fallbackContainer.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const fallbackFile = new File(['avatar'], 'avatar.png', {
      type: 'image/png',
    })
    fireEvent.change(fallbackInput, { target: { files: [fallbackFile] } })
    await acceptCrop()
    await waitFor(() =>
      expect(onChangeFallback).toHaveBeenCalledWith(avatarDataUrl),
    )
    expect(encode).toHaveBeenCalledWith(fallbackFile)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('surfaces the upload-failed label when fallback is disabled', async () => {
    const onChange = vi.fn()
    const onUpload = vi.fn().mockRejectedValue(new Error('network'))
    const { container } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        onUpload={onUpload}
        fallbackToEncode={false}
      />,
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, {
      target: {
        files: [new File(['avatar'], 'avatar.png', { type: 'image/png' })],
      },
    })
    await acceptCrop()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Could not upload that image. Try again.',
      ),
    )
    expect(onChange).not.toHaveBeenCalled()
  })

  it('accepts drag/drop and paste input and exposes capture on the file input', async () => {
    const onChange = vi.fn()
    const encode = vi.fn().mockResolvedValue(avatarDataUrl)
    const { container, unmount } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChange}
        encodeImageFile={encode}
        capture="user"
      />,
    )
    const root = container.querySelector(
      '[data-as="persona-avatar-picker"]',
    ) as HTMLElement
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).toHaveAttribute('capture', 'user')
    const dropFile = new File(['drop'], 'drop.png', { type: 'image/png' })
    fireEvent.dragOver(root, {
      dataTransfer: { files: [dropFile], dropEffect: 'none' },
    })
    expect(root).toHaveAttribute('data-dragging', 'true')
    fireEvent.drop(root, { dataTransfer: { files: [dropFile] } })
    expect(root).not.toHaveAttribute('data-dragging')
    await screen.findByRole('dialog', { name: 'Crop image' })
    await acceptCrop()
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(avatarDataUrl))
    unmount()

    const onChangePaste = vi.fn()
    const encodePaste = vi.fn().mockResolvedValue(avatarDataUrl)
    const { container: pasteContainer } = render(
      <PersonaAvatarPicker
        value={null}
        onChange={onChangePaste}
        encodeImageFile={encodePaste}
      />,
    )
    const pasteRoot = pasteContainer.querySelector(
      '[data-as="persona-avatar-picker"]',
    ) as HTMLElement
    const pasteFile = new File(['paste'], 'paste.png', { type: 'image/png' })
    fireEvent.paste(pasteRoot, {
      clipboardData: {
        items: [
          {
            kind: 'file',
            type: 'image/png',
            getAsFile: () => pasteFile,
          },
        ],
      },
    })
    await screen.findByRole('dialog', { name: 'Crop image' })
    await acceptCrop()
    await waitFor(() =>
      expect(onChangePaste).toHaveBeenCalledWith(avatarDataUrl),
    )
    expect(onChangePaste).toHaveBeenCalledTimes(1)
  })

  it('supports keyboard crop zoom/pan, cancel and axe-clean dialog markup', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <PersonaAvatarPicker value={null} onChange={onChange} />,
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, {
      target: {
        files: [new File(['avatar'], 'avatar.png', { type: 'image/png' })],
      },
    })
    await screen.findByRole('dialog', { name: 'Crop image' })
    expect(await axe(document.body)).toHaveNoViolations()
    const slider = screen.getByRole('slider', { name: 'Zoom' })
    expect(slider).toHaveAttribute('min', '1')
    expect(slider).toHaveAttribute('max', '3')
    const area = screen.getByRole('group', { name: /Crop preview/ })
    expect(area).toHaveAttribute('data-zoom', '1.00')
    area.focus()
    fireEvent.keyDown(area, { key: 'ArrowRight' })
    expect(area).toHaveAttribute('data-offset-x', '0.05')
    fireEvent.keyDown(area, { key: 'ArrowDown' })
    expect(area).toHaveAttribute('data-offset-y', '0.05')
    fireEvent.keyDown(area, { key: '+' })
    expect(area).toHaveAttribute('data-zoom', '1.10')
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(area).toHaveAttribute('data-zoom', '1.20')
    fireEvent.click(screen.getByRole('button', { name: 'Reset crop' }))
    expect(area).toHaveAttribute('data-zoom', '1.00')
    expect(area).toHaveAttribute('data-offset-x', '0.00')
    expect(
      screen.getByRole('button', { name: 'Use image' }).className,
    ).toContain('motion-reduce:transition-none')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('renders validated asset URLs and object asset values and rejects remote or SVG URLs', () => {
    const onChange = vi.fn()
    const { container, rerender } = render(
      <PersonaAvatarPicker value={mediaPath} onChange={onChange} />,
    )
    expect(container.querySelector('img')).toHaveAttribute('src', mediaPath)
    rerender(
      <PersonaAvatarPicker
        value={`${window.location.origin}${mediaPath}/thumb`}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `${mediaPath}/thumb`,
    )
    rerender(
      <PersonaAvatarPicker
        value={{ asset_id: assetId, url: mediaPath }}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute('src', mediaPath)
    rerender(
      <PersonaAvatarPicker
        value={{ asset_id: assetId }}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute('src', mediaPath)
    rerender(
      <PersonaAvatarPicker
        value={`persona-media://asset/${assetId}`}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `persona-media://asset/${assetId}`,
    )
    rerender(
      <PersonaAvatarPicker
        value={`persona-media://asset/${assetId}/thumb`}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `persona-media://asset/${assetId}/thumb`,
    )
    rerender(
      <PersonaAvatarPicker
        value={{
          asset_id: assetId,
          url: `persona-media://asset/${assetId}`,
        }}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `persona-media://asset/${assetId}`,
    )
    rerender(
      <PersonaAvatarPicker
        value="https://evil.example/api/v1/personas/media/aaaa"
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    rerender(
      <PersonaAvatarPicker
        value={`${window.location.origin}/api/v1/personas/media/${assetId}?x=1`}
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    rerender(
      <PersonaAvatarPicker
        value="javascript:alert(1)"
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    rerender(
      <PersonaAvatarPicker
        value="data:image/svg+xml;base64,AAAA"
        onChange={onChange}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
  })

  it('supports assetId/thumbUrl props and clears both callbacks on remove', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onChangeAsset = vi.fn()
    const { container } = render(
      <PersonaAvatarPicker
        value={null}
        assetId={assetId}
        thumbUrl={`${mediaPath}/thumb`}
        onChange={onChange}
        onChangeAsset={onChangeAsset}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `${mediaPath}/thumb`,
    )
    await user.click(screen.getByRole('button', { name: 'Remove' }))
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(onChangeAsset).toHaveBeenLastCalledWith(null)
  })
})

describe('PersonaTagEditor async upload and assets', () => {
  it('uploads a tag logo through onUpload and resets asset fields on remove', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onUpload = vi.fn().mockResolvedValue({
      asset_id: assetId,
      url: mediaPath,
    })
    const { container } = render(
      <PersonaTagEditor
        tags={[{ label: 'Care', icon: '🩺' }]}
        onChange={onChange}
        onUpload={onUpload}
      />,
    )
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, {
      target: {
        files: [new File(['logo'], 'logo.png', { type: 'image/png' })],
      },
    })
    await acceptCrop()
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith([
        {
          label: 'Care',
          icon: '🩺',
          imageUrl: mediaPath,
          assetId,
          url: mediaPath,
        },
      ]),
    )
    expect(onUpload.mock.calls[0]?.[1]).toMatchObject({
      kind: 'tag',
      maxBytes: 32 * 1024,
    })
    await user.click(
      screen.getByRole('button', { name: 'Remove logo for Care' }),
    )
    expect(onChange).toHaveBeenLastCalledWith([
      { label: 'Care', icon: '🩺' },
    ])
  })

  it('renders tag asset URLs and falls back to the icon when a logo fails', () => {
    const { container, rerender } = render(
      <PersonaTagChip
        tag={{ label: 'Care', icon: '🩺', imageUrl: mediaPath }}
      />,
    )
    const image = container.querySelector('img')
    expect(image).toHaveAttribute('src', mediaPath)
    fireEvent.error(image!)
    expect(container.querySelector('img')).toBeNull()
    expect(container).toHaveTextContent('🩺')
    rerender(
      <PersonaTagChip
        tag={{
          label: 'Care',
          icon: '🩺',
          imageUrl: 'https://evil.example/logo.png',
        }}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(container).toHaveTextContent('🩺')
    rerender(
      <PersonaTagChip
        tag={{ label: 'Care', icon: '🩺', assetId }}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `${mediaPath}/thumb`,
    )
    rerender(
      <PersonaTagChip
        tag={{
          label: 'Care',
          icon: '🩺',
          imageUrl: `persona-media://asset/${assetId}/thumb`,
        }}
      />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      `persona-media://asset/${assetId}/thumb`,
    )
  })

  it('accepts a dropped logo with crop preview and regenerates disabled/removable state', async () => {
    const onChange = vi.fn()
    const encode = vi.fn().mockResolvedValue(logoDataUrl)
    const { container } = render(
      <PersonaTagEditor
        tags={[{ label: 'Care' }]}
        onChange={onChange}
        encodeImageFile={encode}
      />,
    )
    const row = container.querySelector('[data-as="persona-tag-row"]') as HTMLElement
    const file = new File(['logo'], 'logo.png', { type: 'image/png' })
    fireEvent.dragOver(row, { dataTransfer: { files: [file] } })
    expect(row).toHaveAttribute('data-dragging', 'true')
    fireEvent.drop(row, { dataTransfer: { files: [file] } })
    await acceptCrop()
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith([
        { label: 'Care', imageUrl: logoDataUrl },
      ]),
    )
  })

  it('accepts tag paste input and upload failure label', async () => {
    const onChange = vi.fn()
    const onUpload = vi.fn().mockRejectedValue(new Error('down'))
    const { container } = render(
      <PersonaTagEditor
        tags={[{ label: 'Care' }]}
        onChange={onChange}
        onUpload={onUpload}
        fallbackToEncode={false}
      />,
    )
    const row = container.querySelector('[data-as="persona-tag-row"]') as HTMLElement
    const file = new File(['logo'], 'logo.png', { type: 'image/png' })
    fireEvent.paste(row, {
      clipboardData: {
        items: [{ kind: 'file', type: 'image/png', getAsFile: () => file }],
      },
    })
    await acceptCrop()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Could not upload that image. Try again.',
      ),
    )
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('persona media contract helpers', () => {
  it('validates same-origin media paths and rejects remote or malformed URLs', () => {
    expect(personaMediaPath(assetId)).toBe(mediaPath)
    expect(personaMediaPath(assetId, true)).toBe(`${mediaPath}/thumb`)
    expect(personaMediaPath('short')).toBeUndefined()
    expect(isSafePersonaMediaUrl(mediaPath)).toBe(true)
    expect(isSafePersonaMediaUrl(`${mediaPath}/thumb`)).toBe(true)
    expect(
      isSafePersonaMediaUrl(`${window.location.origin}${mediaPath}`),
    ).toBe(true)
    expect(
      isSafePersonaMediaUrl(`https://evil.example${mediaPath}`),
    ).toBe(false)
    expect(isSafePersonaMediaUrl(`//evil.example${mediaPath}`)).toBe(false)
    expect(isSafePersonaMediaUrl(`${mediaPath}?v=1`)).toBe(false)
    expect(isSafePersonaMediaUrl(`${mediaPath}/other`)).toBe(false)
    expect(isSafePersonaMediaUrl('javascript:alert(1)')).toBe(false)
    expect(isSafePersonaMediaUrl('data:image/png;base64,AAAA')).toBe(false)
  })

  it('maps avatar values to and from the contract shape', () => {
    expect(personaAvatarToContract(avatarDataUrl)).toEqual({
      data_url: avatarDataUrl,
    })
    expect(personaAvatarToContract(mediaPath)).toEqual({
      asset_id: assetId,
      url: mediaPath,
    })
    expect(
      personaAvatarToContract(`${window.location.origin}${mediaPath}/thumb`),
    ).toEqual({ asset_id: assetId, url: `${mediaPath}/thumb` })
    expect(personaAvatarToContract({ asset_id: assetId, url: mediaPath }))
      .toEqual({ asset_id: assetId, url: mediaPath })
    expect(
      personaAvatarToContract('https://evil.example/a.png'),
    ).toBeNull()
    expect(
      personaAvatarFromContract({ asset_id: assetId, url: mediaPath }),
    ).toMatchObject({ asset_id: assetId, url: mediaPath })
    expect(personaAvatarFromContract({ data_url: avatarDataUrl })).toBe(
      avatarDataUrl,
    )
    expect(
      personaAvatarFromContract({
        data_url: 'https://evil.example/a.png',
      }),
    ).toBeNull()
    expect(personaMediaSrc({ asset_id: assetId })).toBe(mediaPath)
    expect(
      personaMediaSrc({
        asset_id: assetId,
        url: mediaPath,
        thumb_url: `${mediaPath}/thumb`,
      }),
    ).toBe(mediaPath)
    expect(
      personaMediaSrc(
        {
          asset_id: assetId,
          url: mediaPath,
          thumb_url: `${mediaPath}/thumb`,
        },
        { thumb: true },
      ),
    ).toBe(`${mediaPath}/thumb`)
  })

  it('maps tag image values to and from the contract shape', () => {
    expect(
      personaTagImageToContract({ imageUrl: logoDataUrl }),
    ).toEqual({ image_url: logoDataUrl })
    expect(
      personaTagImageToContract({
        imageUrl: mediaPath,
        assetId,
        url: mediaPath,
      }),
    ).toEqual({ asset_id: assetId, url: mediaPath })
    expect(
      personaTagImageToContract({ assetId }),
    ).toEqual({ asset_id: assetId, url: mediaPath })
    expect(
      personaTagImageToContract({
        imageUrl: 'https://evil.example/logo.png',
      }),
    ).toBeNull()
    expect(
      personaTagImageFromContract({ asset_id: assetId, url: mediaPath }),
    ).toMatchObject({ asset_id: assetId, url: mediaPath })
    expect(
      personaTagImageFromContract({ image_url: logoDataUrl }),
    ).toBe(logoDataUrl)
  })
})

describe('encodeImageFile', () => {
  it('rejects unsupported image types', async () => {
    const file = new File(['x'], 'avatar.gif', { type: 'image/gif' })
    await expect(
      encodeImageFile(file, { size: 128, maxBytes: 96 * 1024 }),
    ).rejects.toMatchObject({ code: 'unsupported' })
  })

  it('center-crops to size and encodes webp under the cap', async () => {
    class FakeFileReader {
      result: string | null = null
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      readAsDataURL() {
        this.result = 'data:image/png;base64,AAAA'
        queueMicrotask(() => this.onload?.())
      }
    }
    class FakeImage {
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      naturalWidth = 400
      naturalHeight = 200
      width = 400
      height = 200
      set src(_value: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('FileReader', FakeFileReader as unknown as typeof FileReader)
    vi.stubGlobal('Image', FakeImage as unknown as typeof Image)
    const drawImage = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
    } as unknown as CanvasRenderingContext2D)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
      (type?: string) =>
        type === 'image/webp'
          ? 'data:image/webp;base64,AAAA'
          : 'data:image/png;base64,AAAA',
    )
    const file = new File(['avatar'], 'avatar.png', { type: 'image/png' })
    const result = await encodeImageFile(file, {
      size: 128,
      maxBytes: 96 * 1024,
    })
    expect(result).toBe('data:image/webp;base64,AAAA')
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), -64, 0, 256, 128)
  })

  it('rejects oversized raw files before FileReader runs', async () => {
    let readerConstructed = false
    vi.stubGlobal(
      'FileReader',
      class {
        constructor() {
          readerConstructed = true
        }
      } as unknown as typeof FileReader,
    )
    const file = new File(['x'], 'huge.png', { type: 'image/png' })
    Object.defineProperty(file, 'size', {
      value: PERSONA_IMAGE_MAX_SOURCE_BYTES + 1,
    })
    await expect(
      encodeImageFile(file, { size: 128, maxBytes: 96 * 1024 }),
    ).rejects.toMatchObject({ code: 'too-large' })
    expect(readerConstructed).toBe(false)
  })

  it('rejects oversized dimensions and animated images from the header before decoding', async () => {
    let readerConstructed = false
    vi.stubGlobal(
      'FileReader',
      class {
        constructor() {
          readerConstructed = true
        }
      } as unknown as typeof FileReader,
    )
    const pngBytes = new Uint8Array(24)
    pngBytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    new DataView(pngBytes.buffer).setUint32(16, 5000)
    new DataView(pngBytes.buffer).setUint32(20, 16)
    const hugePng = new File([pngBytes], 'huge.png', { type: 'image/png' })
    await expect(
      encodeImageFile(hugePng, { size: 128, maxBytes: 96 * 1024 }),
    ).rejects.toMatchObject({ code: 'too-large' })

    const webpBytes = new Uint8Array(30)
    const ascii = (start: number, text: string) => {
      for (let i = 0; i < text.length; i++) {
        webpBytes[start + i] = text.charCodeAt(i)
      }
    }
    ascii(0, 'RIFF')
    ascii(8, 'WEBP')
    ascii(12, 'VP8X')
    webpBytes[20] = 0x02
    const animated = new File([webpBytes], 'anim.webp', { type: 'image/webp' })
    await expect(
      encodeImageFile(animated, { size: 128, maxBytes: 96 * 1024 }),
    ).rejects.toMatchObject({ code: 'unsupported' })

    const apngBytes = new Uint8Array(36)
    apngBytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    new DataView(apngBytes.buffer).setUint32(16, 32)
    new DataView(apngBytes.buffer).setUint32(20, 32)
    apngBytes.set([0x61, 0x63, 0x54, 0x4c], 24)
    const apng = new File([apngBytes], 'anim.png', { type: 'image/png' })
    await expect(
      encodeImageFile(apng, { size: 128, maxBytes: 96 * 1024 }),
    ).rejects.toMatchObject({ code: 'unsupported' })
    expect(readerConstructed).toBe(false)
  })
})

describe('persona field contract additions', () => {
  it('exports shared contract constants and accents', () => {
    expect(PERSONA_NAME_MAX).toBe(40)
    expect(PERSONA_DESCRIPTION_MAX).toBe(120)
    expect(PERSONA_LANGUAGE_NOTES_MAX).toBe(500)
    expect(PERSONA_PROMPT_SOFT_MAX).toBe(4000)
    expect(PERSONA_PROMPT_HARD_MAX).toBe(8192)
    expect(PERSONA_LOCALE_NAME_MAX).toBe(40)
    expect(PERSONA_LOCALE_DESCRIPTION_MAX).toBe(120)
    expect(PERSONA_LOCALE_LANGUAGE_NOTES_MAX).toBe(500)
    expect(PERSONA_ACCENTS).toEqual([
      'primary',
      'ai',
      'success',
      'warning',
      'neutral',
    ])
  })

  it('names the avatar fallback from the name and rejects unsafe image URLs', () => {
    const { container, rerender } = render(
      <PersonaAvatarPicker value={null} name="Ada Lovelace" onChange={vi.fn()} />,
    )
    expect(container).toHaveTextContent('A')
    expect(
      container.querySelector('[data-as="persona-avatar-preview"] svg'),
    ).toBeNull()
    rerender(
      <PersonaAvatarPicker
        value="https://evil.example/avatar.png"
        name="Ada Lovelace"
        onChange={vi.fn()}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(isSafePersonaImageUrl('https://evil.example/a.png')).toBe(false)
    expect(isSafePersonaImageUrl('data:image/png;base64,AAAA')).toBe(true)
    rerender(
      <PersonaAvatarPicker
        value="data:image/svg+xml;base64,AAAA"
        onChange={vi.fn()}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
  })

  it('rejects unsafe tag logo images', () => {
    const { container } = render(
      <PersonaTagChip tag={{ label: 'Care', imageUrl: 'javascript:alert(1)' }} />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(container).toHaveTextContent('Care')
  })

  it('selects an accent with radiogroup keyboard navigation and 44px targets', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(
      <PersonaAccentPicker value="primary" onChange={onChange} />,
    )
    const group = screen.getByRole('radiogroup', { name: 'Accent' })
    const radios = within(group).getAllByRole('radio')
    expect(radios).toHaveLength(5)
    expect(radios[0]).toHaveAttribute('aria-checked', 'true')
    expect(radios[0]!.className).toContain('min-h-11')
    radios[0]!.focus()
    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('ai')
    await user.keyboard('{End}')
    expect(onChange).toHaveBeenLastCalledWith('neutral')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('renders a generic icon picker with radio semantics and clear', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(
      <PersonaIconPicker
        value="star"
        onChange={onChange}
        options={[
          { key: 'user', icon: UserRound, label: 'Person' },
          { key: 'star', icon: Star, label: 'Star' },
        ]}
      />,
    )
    const group = screen.getByRole('radiogroup', { name: 'Icon' })
    const star = within(group).getByRole('radio', { name: 'Star' })
    expect(star).toHaveAttribute('aria-checked', 'true')
    await user.click(within(group).getByRole('radio', { name: 'Person' }))
    expect(onChange).toHaveBeenCalledWith('user')
    star.focus()
    await user.keyboard('{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith('user')
    await user.click(screen.getByRole('button', { name: 'Clear icon' }))
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('composes the response-language field with Auto and falls back for unsupported tags', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { unmount } = render(
      <PersonaResponseLanguageField value="el" onChange={onChange} />,
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveTextContent('Ελληνικά')
    await user.click(trigger)
    const listbox = await screen.findByRole('listbox')
    expect(listbox).toHaveTextContent('Auto')
    await user.click(screen.getByRole('option', { name: 'Auto' }))
    expect(onChange).toHaveBeenCalledWith('auto')
    unmount()

    render(
      <PersonaResponseLanguageField value="xx-unsupported" onChange={onChange} />,
    )
    expect(screen.getByRole('combobox')).toHaveTextContent('Auto')
  })
})
