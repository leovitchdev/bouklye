// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Capacitor } from '@capacitor/core'

const nativeMocks = vi.hoisted(() => ({
  writeFile: vi.fn(),
  appendFile: vi.fn(),
  getUri: vi.fn(),
  deleteFile: vi.fn(),
  share: vi.fn(),
}))

vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Filesystem: {
    writeFile: nativeMocks.writeFile,
    appendFile: nativeMocks.appendFile,
    getUri: nativeMocks.getUri,
    deleteFile: nativeMocks.deleteFile,
  },
}))

vi.mock('@capacitor/share', () => ({ Share: { share: nativeMocks.share } }))

import { exportFile, isShareCancelledError } from './fileExport'

describe('native file export', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    nativeMocks.writeFile.mockReset()
    nativeMocks.appendFile.mockReset()
    nativeMocks.getUri.mockReset()
    nativeMocks.deleteFile.mockReset()
    nativeMocks.share.mockReset()
  })

  it('writes large files in bounded chunks, then opens the system share sheet', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.spyOn(Date, 'now').mockReturnValue(1234)
    nativeMocks.writeFile.mockResolvedValue(undefined)
    nativeMocks.appendFile.mockResolvedValue(undefined)
    nativeMocks.getUri.mockResolvedValue({ uri: 'file:///cache/shares/1234-screenshot_masquee.png' })
    nativeMocks.deleteFile.mockResolvedValue(undefined)
    nativeMocks.share.mockResolvedValue({ activityType: 'file-saver' })
    const bytes = new Uint8Array(1024 * 1024 + 1)
    bytes[bytes.length - 1] = 0xa5

    await expect(exportFile(new Blob([bytes]), '../screenshot masquée.png', 'Enregistrer ou partager le fichier')).resolves.toBe(true)

    expect(nativeMocks.writeFile).toHaveBeenCalledTimes(1)
    const firstChunk = nativeMocks.writeFile.mock.calls[0][0]
    expect(firstChunk.directory).toBe('CACHE')
    expect(firstChunk.path).toBe('shares/1234-screenshot_masqu_e.png')
    expect(firstChunk.data).toHaveLength(4 * Math.ceil((1024 * 1024) / 3))
    expect(nativeMocks.appendFile).toHaveBeenCalledTimes(1)
    expect(nativeMocks.appendFile.mock.calls[0][0].data).toBe('pQ==')
    expect(nativeMocks.share).toHaveBeenCalledWith({
      title: '../screenshot masquée.png',
      url: 'file:///cache/shares/1234-screenshot_masquee.png',
      dialogTitle: 'Enregistrer ou partager le fichier',
    })
    expect(nativeMocks.deleteFile).toHaveBeenCalledWith({ directory: 'CACHE', path: 'shares/1234-screenshot_masqu_e.png' })
  })

  it('treats dismissing the Android share sheet as a cancellation, not a file error', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.spyOn(Date, 'now').mockReturnValue(4321)
    nativeMocks.writeFile.mockResolvedValue(undefined)
    nativeMocks.getUri.mockResolvedValue({ uri: 'file:///cache/shares/test.nbvault' })
    nativeMocks.deleteFile.mockResolvedValue(undefined)
    nativeMocks.share.mockRejectedValue({ message: 'Share canceled' })

    await expect(exportFile(new Blob(['encrypted backup']), 'test.nbvault', 'Share')).resolves.toBe(false)
    expect(isShareCancelledError({ message: 'Share canceled' })).toBe(true)
    expect(isShareCancelledError(new Error('Filesystem unavailable'))).toBe(false)
    expect(nativeMocks.deleteFile).toHaveBeenCalledWith({ directory: 'CACHE', path: 'shares/4321-test.nbvault' })
  })

  it('attempts cache cleanup even when the share activity fails', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.spyOn(Date, 'now').mockReturnValue(5678)
    nativeMocks.writeFile.mockResolvedValue(undefined)
    nativeMocks.getUri.mockResolvedValue({ uri: 'file:///cache/shares/5678-test.png' })
    nativeMocks.deleteFile.mockResolvedValue(undefined)
    nativeMocks.share.mockRejectedValue(new Error('Activity unavailable'))

    await expect(exportFile(new Blob(['synthetic image']), 'test.png', 'Share')).rejects.toThrow('Activity unavailable')
    expect(nativeMocks.deleteFile).toHaveBeenCalledWith({ directory: 'CACHE', path: 'shares/5678-test.png' })
  })
})
