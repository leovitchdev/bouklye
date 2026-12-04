import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyOpaqueMasks, createRedactedPng, validateImageDimensions } from './redaction'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('opaque image masks', () => {
  it('paints selected pixels fully black without mutating the original', () => {
    const original = new Uint8ClampedArray([
      255, 0, 0, 255, 255, 0, 0, 255,
      255, 0, 0, 255, 255, 0, 0, 255,
    ])
    const masked = applyOpaqueMasks(original, 2, 2, [{ x: 0, y: 0, width: 1, height: 1 }])
    expect(Array.from(masked.slice(0, 4))).toEqual([0, 0, 0, 255])
    expect(Array.from(masked.slice(4))).toEqual(Array.from(original.slice(4)))
    expect(Array.from(original.slice(0, 4))).toEqual([255, 0, 0, 255])
  })

  it('rejects invalid or oversized decoded dimensions', () => {
    expect(() => validateImageDimensions(0, 100)).toThrow('image_dimensions_invalid')
    expect(() => validateImageDimensions(6000, 5000)).toThrow('image_dimensions_too_large')
  })
})

describe('redacted PNG export', () => {
  it('decodes locally, paints opaque masks, and exports a newly encoded PNG', async () => {
    const bitmap = { width: 100, height: 200, close: vi.fn() }
    const drawImage = vi.fn()
    const fillRect = vi.fn()
    const context = { drawImage, fillRect, fillStyle: '' }
    const output = new Blob(['synthetic png output'], { type: 'image/png' })
    const toBlob = vi.fn((callback: BlobCallback) => callback(output))
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => context),
      toBlob,
    } as unknown as HTMLCanvasElement
    const createElement = vi.fn(() => canvas)
    const createImageBitmapMock = vi.fn(async () => bitmap)
    vi.stubGlobal('document', { createElement })
    vi.stubGlobal('createImageBitmap', createImageBitmapMock)

    const source = new Blob(['synthetic source'], { type: 'image/jpeg' })
    const result = await createRedactedPng(source, [{ x: 10, y: 20, width: 30, height: 40 }])

    expect(createImageBitmapMock).toHaveBeenCalledWith(source, { imageOrientation: 'from-image' })
    expect(createElement).toHaveBeenCalledWith('canvas')
    expect(canvas.width).toBe(0)
    expect(canvas.height).toBe(0)
    expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0)
    expect(context.fillStyle).toBe('#000000')
    expect(fillRect).toHaveBeenCalledWith(10, 40, 30, 80)
    expect(toBlob).toHaveBeenCalledOnce()
    expect(result).toBe(output)
    expect(result.type).toBe('image/png')
    expect(bitmap.close).toHaveBeenCalledOnce()
  })

  it('rejects a PNG export when there is no mask to apply', async () => {
    const createImageBitmapMock = vi.fn()
    vi.stubGlobal('createImageBitmap', createImageBitmapMock)

    await expect(createRedactedPng(new Blob(['synthetic source']), [])).rejects.toThrow('redaction_required')
    expect(createImageBitmapMock).not.toHaveBeenCalled()
  })
})
