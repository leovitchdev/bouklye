// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { copy } from '../i18n'
import { RedactionEditor } from './RedactionEditor'

type ImageHandler = ((this: GlobalEventHandlers, event: Event) => unknown) | null

class DeferredImage {
  naturalWidth = 320
  naturalHeight = 240
  onload: ImageHandler = null
  onerror: ImageHandler = null
  set src(_value: string) {}
}

const originalCreateObjectURL = Object.getOwnPropertyDescriptor(URL, 'createObjectURL')
const originalRevokeObjectURL = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  if (originalCreateObjectURL) Object.defineProperty(URL, 'createObjectURL', originalCreateObjectURL)
  else Reflect.deleteProperty(URL, 'createObjectURL')
  if (originalRevokeObjectURL) Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectURL)
  else Reflect.deleteProperty(URL, 'revokeObjectURL')
})

function renderEditor(onMessage = vi.fn()) {
  const images: DeferredImage[] = []
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:test-image') })
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })
  vi.stubGlobal('Image', class extends DeferredImage {
    constructor() {
      super()
      images.push(this)
    }
  })
  const result = render(
    <RedactionEditor source={new Blob(['test'])} filename="synthetic.png" t={copy.fr} onMessage={onMessage} />,
  )
  act(() => images[0].onload?.call(images[0] as unknown as GlobalEventHandlers, new Event('load')))
  const imageStage = screen.getByRole('group', { name: copy.fr.drawMaskLabel })
  Object.defineProperty(imageStage, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({ left: 0, top: 0, width: 320, height: 240, right: 320, bottom: 240, x: 0, y: 0, toJSON: () => ({}) }),
  })
  return { ...result, imageStage, onMessage }
}

describe('redaction editor touch drawing', () => {
  it('creates an opaque mask by dragging over the image', () => {
    const { imageStage } = renderEditor()
    expect(imageStage.getAttribute('aria-describedby')).toBe('draw-mask-hint')
    expect(document.getElementById('draw-mask-hint')?.textContent).toBe(copy.fr.drawMaskHint)
    fireEvent.pointerDown(imageStage, { pointerId: 1, pointerType: 'touch', button: 0, clientX: 32, clientY: 24 })
    fireEvent.pointerMove(imageStage, { pointerId: 1, pointerType: 'touch', clientX: 160, clientY: 120 })
    fireEvent.pointerUp(imageStage, { pointerId: 1, pointerType: 'touch', clientX: 160, clientY: 120 })

    expect(screen.getByText('1. X 10% · Y 10% · 40% × 40%')).toBeTruthy()
    expect((screen.getByRole('button', { name: copy.fr.downloadRedacted }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('does not create a mask from a tap that is too small', () => {
    const onMessage = vi.fn()
    const { imageStage } = renderEditor(onMessage)
    fireEvent.pointerDown(imageStage, { pointerId: 1, pointerType: 'touch', button: 0, clientX: 32, clientY: 24 })
    fireEvent.pointerUp(imageStage, { pointerId: 1, pointerType: 'touch', clientX: 33, clientY: 25 })

    expect(screen.queryByRole('list', { name: copy.fr.redactionTitle })).toBeNull()
    expect(onMessage).toHaveBeenCalledWith(copy.fr.maskTooSmall)
  })
})
