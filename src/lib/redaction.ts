import { MAX_IMAGE_BYTES, MAX_IMAGE_PIXELS } from './vault'

export interface RedactionRect {
  x: number
  y: number
  width: number
  height: number
}

export function validateImageDimensions(width: number, height: number): void {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    throw new Error('image_dimensions_invalid')
  }
  if (width * height > MAX_IMAGE_PIXELS) throw new Error('image_dimensions_too_large')
}

export function applyOpaqueMasks(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  rectangles: RedactionRect[],
): Uint8ClampedArray {
  if (source.length !== width * height * 4) throw new Error('image_pixels_invalid')
  const result = new Uint8ClampedArray(source)
  for (const rect of rectangles) {
    const left = Math.max(0, Math.min(width, Math.floor(rect.x)))
    const top = Math.max(0, Math.min(height, Math.floor(rect.y)))
    const right = Math.max(left, Math.min(width, Math.ceil(rect.x + rect.width)))
    const bottom = Math.max(top, Math.min(height, Math.ceil(rect.y + rect.height)))
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const index = (y * width + x) * 4
        result[index] = 0
        result[index + 1] = 0
        result[index + 2] = 0
        result[index + 3] = 255
      }
    }
  }
  return result
}

export async function createRedactedPng(
  source: Blob,
  rectangles: RedactionRect[],
): Promise<Blob> {
  if (source.size > MAX_IMAGE_BYTES) throw new Error('image_size_invalid')
  if (rectangles.length === 0) throw new Error('redaction_required')
  const bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' })
  let canvas: HTMLCanvasElement | undefined
  try {
    validateImageDimensions(bitmap.width, bitmap.height)
    canvas = document.createElement('canvas')
    const outputCanvas = canvas
    outputCanvas.width = bitmap.width
    outputCanvas.height = bitmap.height
    const context = outputCanvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('canvas_unavailable')
    context.drawImage(bitmap, 0, 0)
    context.fillStyle = '#000000'
    for (const rect of rectangles) {
      const x = clamp(rect.x, 0, 100) / 100 * bitmap.width
      const y = clamp(rect.y, 0, 100) / 100 * bitmap.height
      const width = clamp(rect.width, 0, 100) / 100 * bitmap.width
      const height = clamp(rect.height, 0, 100) / 100 * bitmap.height
      context.fillRect(x, y, width, height)
    }
    const output = await new Promise<Blob | null>((resolve) => outputCanvas.toBlob(resolve, 'image/png'))
    if (!output || output.type !== 'image/png') throw new Error('png_export_failed')
    return output
  } finally {
    bitmap.close()
    if (canvas) {
      canvas.width = 0
      canvas.height = 0
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
