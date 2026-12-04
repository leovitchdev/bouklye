import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { openDB } from 'idb'
import { strToU8, unzipSync, zipSync } from 'fflate'
import { createVaultSettings, encodeBase64, encryptBytes } from './crypto'
import {
  createImageRecord,
  deleteEntireVault,
  exportVaultBackup,
  getVaultSettings,
  listVaultSummaries,
  readVaultImage,
  restoreVaultBackup,
  saveVaultSettings,
  MAX_IMAGE_BYTES,
} from './vault'

interface RawVaultSchema {
  settings: object
  records: {
    id: string
    metadataCiphertext: Uint8Array
    imageCiphertext: Uint8Array
  }
}

function imageFile(name = 'preuve-privee.png') {
  return new File([new Uint8Array([137,80,78,71,13,10,26,10,1,2,3,4])], name, { type: 'image/png' })
}

describe('encrypted local records and backups', () => {
  it('stores image data encrypted, then verifies and restores the original bytes', async () => {
    const { key, settings } = await createVaultSettings('phrase locale de test securisee')
    await saveVaultSettings(settings)
    const file = imageFile()
    const id = await createImageRecord(file, key)
    const rawDb = await openDB<RawVaultSchema>('next-bouklye-private-vault', 1)
    const stored = await rawDb.get('records', id)
    const settingsStored = await rawDb.get('settings', 'vault')
    expect(stored).toBeDefined()
    expect(Array.from(stored!.imageCiphertext)).not.toEqual(Array.from(new Uint8Array(await file.arrayBuffer())))
    expect(new TextDecoder().decode(stored!.metadataCiphertext)).not.toContain(file.name)
    expect(JSON.stringify(settingsStored)).not.toContain('phrase locale de test securisee')
    rawDb.close()
    const summaries = await listVaultSummaries(key)
    expect(summaries).toHaveLength(1)
    expect(summaries[0].metadata.name).toBe(file.name)
    const opened = await readVaultImage(id, key)
    expect(new Uint8Array(await opened.blob.arrayBuffer())).toEqual(new Uint8Array(await file.arrayBuffer()))
    await deleteEntireVault()
  })

  it('exports only ciphertext, restores after password verification, and rejects a wrong phrase without replacing local data', async () => {
    const { key, settings } = await createVaultSettings('phrase locale de test securisee')
    await saveVaultSettings(settings)
    await createImageRecord(imageFile(), key)
    const backup = await exportVaultBackup()
    const archive = unzipSync(new Uint8Array(await backup.arrayBuffer()))
    const manifest = new TextDecoder().decode(archive['manifest.json'])
    expect(manifest).not.toContain('preuve-privee.png')
    expect(Object.keys(archive)).toHaveLength(3)
    await expect(restoreVaultBackup(new File([backup], 'backup.nbvault'), 'mauvaise phrase longue')).rejects.toThrow()
    expect(await listVaultSummaries(key)).toHaveLength(1)
    await deleteEntireVault()
    await expect(restoreVaultBackup(new File([backup], 'backup.nbvault'), 'phrase locale de test securisee')).resolves.toBe(1)
    const restoredSettings = await getVaultSettings()
    expect(restoredSettings).toBeDefined()
    const reopened = await createVaultSettings('autre phrase longue de remplacement')
    expect(encodeBase64(reopened.settings.salt)).not.toBe(encodeBase64(restoredSettings!.salt))
    await deleteEntireVault()
  })

  it('rejects modified ciphertext before writing any restored records', async () => {
    const { key, settings } = await createVaultSettings('phrase locale de test securisee')
    await saveVaultSettings(settings)
    await createImageRecord(imageFile(), key)
    const backup = await exportVaultBackup()
    const entries = unzipSync(new Uint8Array(await backup.arrayBuffer()))
    const imagePath = Object.keys(entries).find((path) => path.endsWith('.image.bin'))!
    entries[imagePath][0] ^= 1
    const tampered = new File([zipSync(entries, { level: 0 })], 'modified.nbvault')
    await deleteEntireVault()
    await expect(restoreVaultBackup(tampered, 'phrase locale de test securisee')).rejects.toThrow('backup_integrity')
    expect(await getVaultSettings()).toBeUndefined()
  })

  it('rejects a backup that exceeds the local vault size limit without replacing existing data', async () => {
    const password = 'phrase locale de test securisee'
    const { key, settings } = await createVaultSettings(password)
    await saveVaultSettings(settings)
    await createImageRecord(imageFile('preuve-existante.png'), key)

    const descriptors: Array<{ id: string; metadataIv: string; imageIv: string }> = []
    const files: Record<string, Uint8Array> = {}
    for (let index = 0; index < 11; index += 1) {
      const id = crypto.randomUUID()
      const metadata = {
        name: `preuve-${index}.png`,
        mimeType: 'image/png',
        size: MAX_IMAGE_BYTES,
        createdAt: new Date().toISOString(),
        sha256: '0'.repeat(64),
      }
      const encryptedMetadata = await encryptBytes(key, strToU8(JSON.stringify(metadata)), `next-bouklye:v1:${id}:metadata`)
      const encryptedImage = await encryptBytes(key, new Uint8Array([1]), `next-bouklye:v1:${id}:image`)
      descriptors.push({ id, metadataIv: encodeBase64(encryptedMetadata.iv), imageIv: encodeBase64(encryptedImage.iv) })
      files[`records/${id}.meta.bin`] = encryptedMetadata.ciphertext
      files[`records/${id}.image.bin`] = encryptedImage.ciphertext
    }
    files['manifest.json'] = strToU8(JSON.stringify({
      format: 'next-bouklye-backup',
      version: 1,
      settings: {
        format: settings.format,
        version: settings.version,
        salt: encodeBase64(settings.salt),
        verifierIv: encodeBase64(settings.verifierIv),
        verifierCiphertext: encodeBase64(settings.verifierCiphertext),
        kdf: settings.kdf,
      },
      records: descriptors,
    }))

    const oversized = new File([zipSync(files, { level: 0 })], 'oversized.nbvault')
    await expect(restoreVaultBackup(oversized, password)).rejects.toThrow('vault_size_limit')
    await expect(listVaultSummaries(key)).resolves.toMatchObject([
      { metadata: { name: 'preuve-existante.png' } },
    ])
    await deleteEntireVault()
  })
})
