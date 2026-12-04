// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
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
  vi.unstubAllGlobals()
  if (originalCreateObjectURL) Object.defineProperty(URL, 'createObjectURL', originalCreateObjectURL)
  else Reflect.deleteProperty(URL, 'createObjectURL')
  if (originalRevokeObjectURL) Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectURL)
  else Reflect.deleteProperty(URL, 'revokeObjectURL')
})

describe('redaction editor image lifecycle', () => {
  it('ignores a late image error after the editor has unmounted', () => {
    const images: DeferredImage[] = []
    const onMessage = vi.fn()
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:test-image') })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL })
    vi.stubGlobal('Image', class extends DeferredImage {
      constructor() {
        super()
        images.push(this)
      }
    })

    const { unmount } = render(
      <RedactionEditor source={new Blob(['test'])} filename="synthetic.png" t={copy.fr} onMessage={onMessage} />,
    )
    const lateError = images[0].onerror
    unmount()
    lateError?.call(images[0] as unknown as GlobalEventHandlers, new Event('error'))

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test-image')
    expect(onMessage).not.toHaveBeenCalled()
  })
})
