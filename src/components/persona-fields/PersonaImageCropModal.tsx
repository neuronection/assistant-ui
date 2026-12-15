import * as React from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Button } from '../button/Button'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '../modal/Modal'

export interface PersonaImageCrop {
  zoom: number
  offsetX: number
  offsetY: number
}

export interface PersonaImageCropLabels {
  cropTitle: string
  cropDescription: string
  cropArea: string
  cropZoom: string
  cropZoomIn: string
  cropZoomOut: string
  cropReset: string
  cropApply: string
  cropCancel: string
  cropClose: string
}

export interface PersonaImageUploadLabels {
  uploading: string
  uploadProgress: (percent: number) => string
  errorUploadFailed: string
  dropActive: string
}

export const defaultPersonaImageCropLabels: PersonaImageCropLabels = {
  cropTitle: 'Crop image',
  cropDescription: 'Preview the square crop and adjust zoom or position.',
  cropArea: 'Crop preview. Use arrow keys to move and plus or minus to zoom.',
  cropZoom: 'Zoom',
  cropZoomIn: 'Zoom in',
  cropZoomOut: 'Zoom out',
  cropReset: 'Reset crop',
  cropApply: 'Use image',
  cropCancel: 'Cancel',
  cropClose: 'Close crop preview',
}

export const defaultPersonaImageUploadLabels: PersonaImageUploadLabels = {
  uploading: 'Uploading…',
  uploadProgress: (percent) => `Uploading ${percent}%…`,
  errorUploadFailed: 'Could not upload that image. Try again.',
  dropActive: 'Drop the image to use it.',
}

const MIN_ZOOM = 1
const MAX_ZOOM = 3
const ZOOM_STEP = 0.1
const OFFSET_STEP = 0.05
const MAX_OFFSET = 0.5

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function clampZoom(value: number): number {
  return clamp(Math.round(value * 100) / 100, MIN_ZOOM, MAX_ZOOM)
}

function clampOffset(value: number): number {
  return clamp(Math.round(value * 100) / 100, -MAX_OFFSET, MAX_OFFSET)
}

export interface PersonaImageCropModalProps {
  open: boolean
  src: string
  labels: PersonaImageCropLabels
  onCancel: () => void
  onApply: (crop: PersonaImageCrop) => void
}

export function PersonaImageCropModal({
  open,
  src,
  labels,
  onCancel,
  onApply,
}: PersonaImageCropModalProps) {
  const [zoom, setZoom] = React.useState(1)
  const [offsetX, setOffsetX] = React.useState(0)
  const [offsetY, setOffsetY] = React.useState(0)

  React.useEffect(() => {
    if (!open) return
    setZoom(1)
    setOffsetX(0)
    setOffsetY(0)
  }, [open, src])

  const reset = () => {
    setZoom(1)
    setOffsetX(0)
    setOffsetY(0)
  }

  const onAreaKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? OFFSET_STEP * 4 : OFFSET_STEP
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setOffsetX((value) => clampOffset(value - step))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setOffsetX((value) => clampOffset(value + step))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setOffsetY((value) => clampOffset(value - step))
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOffsetY((value) => clampOffset(value + step))
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      setZoom((value) => clampZoom(value + ZOOM_STEP))
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault()
      setZoom((value) => clampZoom(value - ZOOM_STEP))
    } else if (event.key === '0' || event.key === 'Home') {
      event.preventDefault()
      reset()
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel()
      }}
    >
      <ModalContent size="sm" closeLabel={labels.cropClose}>
        <ModalHeader>
          <ModalTitle>{labels.cropTitle}</ModalTitle>
          <ModalDescription>{labels.cropDescription}</ModalDescription>
        </ModalHeader>
        <ModalBody className="mt-4 flex flex-col items-center gap-4">
          <div
            role="group"
            tabIndex={0}
            aria-label={labels.cropArea}
            data-as="persona-crop-area"
            data-zoom={zoom.toFixed(2)}
            data-offset-x={offsetX.toFixed(2)}
            data-offset-y={offsetY.toFixed(2)}
            onKeyDown={onAreaKeyDown}
            className="relative size-48 shrink-0 overflow-hidden rounded-full bg-[var(--as-secondary)] ring-1 ring-[var(--as-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-focus-ring)]"
          >
            {src ? (
              <img
                src={src}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="size-full select-none object-cover transition-transform motion-reduce:transition-none"
                style={{
                  transform: `translate(${offsetX * 50}%, ${offsetY * 50}%) scale(${zoom})`,
                }}
              />
            ) : null}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-inset ring-[color-mix(in_srgb,var(--as-fg)_18%,transparent)]"
            />
          </div>
          <div className="flex w-full items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-9 max-sm:size-11"
              aria-label={labels.cropZoomOut}
              disabled={zoom <= MIN_ZOOM}
              onClick={() => setZoom((value) => clampZoom(value - ZOOM_STEP))}
            >
              <Minus aria-hidden="true" />
            </Button>
            <input
              type="range"
              aria-label={labels.cropZoom}
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.05}
              value={zoom}
              onChange={(event) =>
                setZoom(clampZoom(Number(event.target.value)))
              }
              className="h-11 min-w-0 flex-1 accent-[var(--as-primary)]"
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-9 max-sm:size-11"
              aria-label={labels.cropZoomIn}
              disabled={zoom >= MAX_ZOOM}
              onClick={() => setZoom((value) => clampZoom(value + ZOOM_STEP))}
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
          <p className="text-center text-xs text-[var(--as-muted-fg)]">
            <span className="sr-only">{labels.cropZoom}: </span>
            {Math.round(zoom * 100)}%
          </p>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="max-sm:min-h-11"
            onClick={reset}
          >
            <RotateCcw aria-hidden="true" />
            {labels.cropReset}
          </Button>
        </ModalBody>
        <ModalFooter className="mt-4">
          <Button
            type="button"
            variant="outline"
            className="max-sm:min-h-11 motion-reduce:transition-none"
            onClick={onCancel}
          >
            {labels.cropCancel}
          </Button>
          <Button
            type="button"
            className={cn('max-sm:min-h-11 motion-reduce:transition-none')}
            onClick={() => onApply({ zoom, offsetX, offsetY })}
          >
            {labels.cropApply}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
