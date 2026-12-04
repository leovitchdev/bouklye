import { Capacitor } from '@capacitor/core'

const EXPORT_CHUNK_BYTES = 1024 * 1024

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

export async function exportFile(blob: Blob, filename: string, dialogTitle: string): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
    return true
  }

  const [{ Directory, Filesystem }, { Share }] = await Promise.all([
    import('@capacitor/filesystem'),
    import('@capacitor/share'),
  ])
  const safeName = filename.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._-]+|[._-]+$/g, '') || 'preuve.bin'
  const path = `shares/${Date.now()}-${safeName}`

  try {
    for (let offset = 0; offset < blob.size || (blob.size === 0 && offset === 0); offset += EXPORT_CHUNK_BYTES) {
      const bytes = new Uint8Array(await blob.slice(offset, offset + EXPORT_CHUNK_BYTES).arrayBuffer())
      let data: string
      try {
        data = bytesToBase64(bytes)
      } finally {
        bytes.fill(0)
      }
      if (offset === 0) {
        await Filesystem.writeFile({ directory: Directory.Cache, path, data, recursive: true })
        if (blob.size === 0) break
      } else {
        await Filesystem.appendFile({ directory: Directory.Cache, path, data })
      }
    }

    const { uri } = await Filesystem.getUri({ directory: Directory.Cache, path })
    await Share.share({ title: filename, url: uri, dialogTitle })
    return true
  } catch (error) {
    if (isShareCancelledError(error)) return false
    throw error
  } finally {
    // The chooser result arrives after the share activity finishes. Remove the
    // plaintext export from app cache promptly; Android also clears cache data.
    await Filesystem.deleteFile({ directory: Directory.Cache, path }).catch(() => undefined)
  }
}

export function isShareCancelledError(error: unknown): boolean {
  const message = error instanceof Error
    ? error.message
    : error && typeof error === 'object' && 'message' in error
      ? String(error.message)
      : ''
  return /share canceled/i.test(message)
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const sliceSize = 32 * 1024
  for (let offset = 0; offset < bytes.length; offset += sliceSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + sliceSize))
  }
  return btoa(binary)
}
