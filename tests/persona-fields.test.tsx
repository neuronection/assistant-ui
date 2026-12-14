import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'

import {
  PersonaAvatarPicker,
  PersonaImageError,
  PersonaTagChip,
  PersonaTagEditor,
  encodeImageFile,
  type PersonaTag,
} from '../src/components/persona-fields'

const avatarDataUrl = 'data:image/webp;base64,AAAA'
const logoDataUrl = 'data:image/png;base64,BBBB'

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
})
