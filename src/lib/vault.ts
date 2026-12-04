import { openDB, type IDBPDatabase } from 'idb'
import { strToU8, unzipSync, zipSync } from 'fflate'
import {
  decodeBase64,
  decryptBytes,
  deriveVaultKey,
  encodeBase64,
  encryptBytes,
  unlockVault,
  VAULT_KDF,
  type VaultSettings,
} from './crypto'

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024
export const MAX_IMAGE_PIXELS = 24_000_000
const MAX_BACKUP_BYTES = 250 * 1024 * 1024
const MAX_VAULT_BYTES = 200 * 1024 * 1024
const MAX_VAULT_ITEMS = 100
const DATABASE_NAME = 'next-bouklye-private-vault'
const STORE_VERSION = 1

export interface ImageMetadata {
  name: string
  mimeType: 'image/jpeg' | 'image/png'
  size: number
  createdAt: string
  sha256: string
}

export interface StoredRecord {
  id: string
  metadataIv: Uint8Array
  metadataCiphertext: Uint8Array
  imageIv: Uint8Array
  imageCiphertext: Uint8Array
}

export interface VaultSummary {
  id: string
  metadata: ImageMetadata
}

interface BackupManifest {
  format: 'next-bouklye-backup'
  version: 1
  settings: {
    format: 'next-bouklye-vault'
    version: 1
    salt: string
    verifierIv: string
    verifierCiphertext: string
    kdf: typeof VAULT_KDF
  }
  records: Array<{ id: string; metadataIv: string; imageIv: string }>
}

interface VaultDb {
  settings: VaultSettings
  records: StoredRecord
}

let databasePromise: Promise<IDBPDatabase<VaultDb>> | undefined

function database(): Promise<IDBPDatabase<VaultDb>> {
  databasePromise ??= openDB<VaultDb>(DATABASE_NAME, STORE_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings')
      if (!db.objectStoreNames.contains('records')) db.createObjectStore('records', { keyPath: 'id' })
    },
  })
  return databasePromise
}

export async function getVaultSettings(): Promise<VaultSettings | undefined> {
  return (await database()).get('settings', 'vault')
}

export async function saveVaultSettings(settings: VaultSettings): Promise<void> {
  await (await database()).put('settings', settings, 'vault')
}

export async function createImageRecord(file: File, key: CryptoKey): Promise<string> {
  validateImageFile(file)
  if (!(await validateImageSignature(file))) throw new Error('image_type_invalid')
  const db = await database()
  const existing = await db.getAll('records')
  if (existing.length >= MAX_VAULT_ITEMS) throw new Error('vault_limit')
  const existingMetadata = await Promise.all(existing.map((record) => decryptMetadata(key, record)))
  if (existingMetadata.reduce((total, record) => total + record.size, 0) + file.size > MAX_VAULT_BYTES) {
    throw new Error('vault_size_limit')
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  const id = crypto.randomUUID()
  const sha256 = await digestHex(bytes)
  const metadata: ImageMetadata = {
    name: safeFilename(file.name),
    mimeType: file.type as ImageMetadata['mimeType'],
    size: bytes.length,
    createdAt: new Date().toISOString(),
    sha256,
  }
  try {
    const metadataBytes = strToU8(JSON.stringify(metadata))
    let encryptedMetadata: Awaited<ReturnType<typeof encryptBytes>>
    try {
      encryptedMetadata = await encryptBytes(key, metadataBytes, `next-bouklye:v1:${id}:metadata`)
    } finally {
      metadataBytes.fill(0)
    }
    const encryptedImage = await encryptBytes(key, bytes, `next-bouklye:v1:${id}:image`)
    const record: StoredRecord = {
      id,
      metadataIv: encryptedMetadata.iv,
      metadataCiphertext: encryptedMetadata.ciphertext,
      imageIv: encryptedImage.iv,
      imageCiphertext: encryptedImage.ciphertext,
    }
    await db.put('records', record)
    return id
  } finally {
    bytes.fill(0)
  }
}

export async function listVaultSummaries(key: CryptoKey): Promise<VaultSummary[]> {
  const records = await (await database()).getAll('records')
  const summaries: VaultSummary[] = []
  for (const record of records) {
    try {
      summaries.push({ id: record.id, metadata: await decryptMetadata(key, record) })
    } catch {
      summaries.push({
        id: record.id,
        metadata: {
          name: '',
          mimeType: 'image/png',
          size: 0,
          createdAt: '',
          sha256: '',
        },
      })
    }
  }
  return summaries.sort((a, b) => b.metadata.createdAt.localeCompare(a.metadata.createdAt))
}

export async function readVaultImage(id: string, key: CryptoKey): Promise<{ blob: Blob; metadata: ImageMetadata }> {
  const record = await (await database()).get('records', id)
  if (!record) throw new Error('record_missing')
  const [metadata, bytes] = await Promise.all([
    decryptMetadata(key, record),
    decryptBytes(
      key,
      { iv: record.imageIv, ciphertext: record.imageCiphertext },
      `next-bouklye:v1:${id}:image`,
    ),
  ])
  try {
    if (await digestHex(bytes) !== metadata.sha256) throw new Error('record_integrity')
    return { blob: new Blob([toArrayBuffer(bytes)], { type: metadata.mimeType }), metadata }
  } finally {
    bytes.fill(0)
  }
}

export async function deleteVaultRecord(id: string): Promise<void> {
  await (await database()).delete('records', id)
}

export async function deleteEntireVault(): Promise<void> {
  const db = await database()
  const tx = db.transaction(['settings', 'records'], 'readwrite')
  await Promise.all([tx.objectStore('settings').clear(), tx.objectStore('records').clear()])
  await tx.done
}

export async function exportVaultBackup(): Promise<Blob> {
  const db = await database()
  const settings = await db.get('settings', 'vault')
  if (!settings) throw new Error('vault_missing')
  const records = await db.getAll('records')
  const manifest: BackupManifest = {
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
    records: records.map(({ id, metadataIv, imageIv }) => ({
      id,
      metadataIv: encodeBase64(metadataIv),
      imageIv: encodeBase64(imageIv),
    })),
  }
  const files: Record<string, Uint8Array> = { 'manifest.json': strToU8(JSON.stringify(manifest)) }
  for (const record of records) {
    files[`records/${record.id}.meta.bin`] = record.metadataCiphertext
    files[`records/${record.id}.image.bin`] = record.imageCiphertext
  }
  const archive = zipSync(files, { level: 0 })
  if (archive.byteLength > MAX_BACKUP_BYTES) throw new Error('backup_too_large')
  return new Blob([archive], { type: 'application/vnd.next-bouklye.vault' })
}

export async function restoreVaultBackup(file: File, password: string): Promise<number> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error('backup_too_large')
  let archive: ReturnType<typeof unzipSync>
  try {
    const seen = new Set<string>()
    let totalSize = 0
    archive = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter(entry) {
        if (entry.compression !== 0 || seen.has(entry.name)) throw new Error('backup_invalid')
        seen.add(entry.name)
        const perFileLimit = entry.name === 'manifest.json' ? 256 * 1024 : MAX_IMAGE_BYTES + 64 * 1024
        totalSize += entry.originalSize
        if (entry.originalSize > perFileLimit || totalSize > MAX_BACKUP_BYTES || seen.size > MAX_VAULT_ITEMS * 2 + 1) {
          throw new Error('backup_invalid')
        }
        if (entry.name !== 'manifest.json' && !/^records\/[\da-f-]{36}\.(meta|image)\.bin$/i.test(entry.name)) {
          throw new Error('backup_invalid')
        }
        return true
      },
    })
  } catch {
    throw new Error('backup_invalid')
  }
  const manifestBytes = archive['manifest.json']
  if (!manifestBytes) throw new Error('backup_invalid')
  let manifest: BackupManifest
  try {
    manifest = JSON.parse(new TextDecoder().decode(manifestBytes)) as BackupManifest
  } catch {
    throw new Error('backup_invalid')
  }
  validateManifest(manifest, archive)

  const settings: VaultSettings = {
    format: manifest.settings.format,
    version: manifest.settings.version,
    salt: decodeBase64(manifest.settings.salt),
    verifierIv: decodeBase64(manifest.settings.verifierIv),
    verifierCiphertext: decodeBase64(manifest.settings.verifierCiphertext),
    kdf: manifest.settings.kdf,
  }
  const key = await unlockVault(password, settings)
  const restoredRecords: StoredRecord[] = []
  let restoredSize = 0
  try {
    for (const descriptor of manifest.records) {
      const metadataCiphertext = archive[`records/${descriptor.id}.meta.bin`]
      const imageCiphertext = archive[`records/${descriptor.id}.image.bin`]
      const record: StoredRecord = {
        id: descriptor.id,
        metadataIv: decodeBase64(descriptor.metadataIv),
        metadataCiphertext,
        imageIv: decodeBase64(descriptor.imageIv),
        imageCiphertext,
      }
      const metadata = await decryptMetadata(key, record)
      if (metadata.size > MAX_IMAGE_BYTES || metadata.size < 1) throw new Error('backup_integrity')
      restoredSize += metadata.size
      if (restoredSize > MAX_VAULT_BYTES) throw new Error('vault_size_limit')
      restoredRecords.push(record)
    }
    for (const record of restoredRecords) {
      const metadata = await decryptMetadata(key, record)
      const image = await decryptBytes(key, { iv: record.imageIv, ciphertext: record.imageCiphertext }, `next-bouklye:v1:${record.id}:image`)
      try {
        if (image.length !== metadata.size || await digestHex(image) !== metadata.sha256) throw new Error('backup_integrity')
      } finally {
        image.fill(0)
      }
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'vault_size_limit') throw error
    throw new Error('backup_integrity')
  }

  const db = await database()
  const tx = db.transaction(['settings', 'records'], 'readwrite')
  const done = tx.done
  tx.objectStore('settings').put(settings, 'vault')
  const store = tx.objectStore('records')
  store.clear()
  for (const record of restoredRecords) store.put(record)
  await done
  return restoredRecords.length
}

export async function decryptMetadata(key: CryptoKey, record: StoredRecord): Promise<ImageMetadata> {
  const plaintext = await decryptBytes(
    key,
    { iv: record.metadataIv, ciphertext: record.metadataCiphertext },
    `next-bouklye:v1:${record.id}:metadata`,
  )
  try {
    const value = JSON.parse(new TextDecoder().decode(plaintext)) as ImageMetadata
    if (
      typeof value.name !== 'string' ||
      !['image/png', 'image/jpeg'].includes(value.mimeType) ||
      !Number.isInteger(value.size) ||
      value.size < 1 ||
      typeof value.createdAt !== 'string' ||
      !/^[\da-f]{64}$/.test(value.sha256)
    ) {
      throw new Error('record_metadata_invalid')
    }
    return value
  } finally {
    plaintext.fill(0)
  }
}

export function validateImageFile(file: File): void {
  if (file.size < 1 || file.size > MAX_IMAGE_BYTES) throw new Error('image_size_invalid')
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error('image_type_invalid')
}

export async function validateImageSignature(file: File): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  if (file.type === 'image/png') {
    return header.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte)
  }
  return header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff
}

export async function digestHex(bytes: Uint8Array): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', toArrayBuffer(bytes)))
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  return buffer
}

function safeFilename(name: string): string {
  const leaf = name.split(/[\\/]/).pop() ?? 'preuve'
  const clean = Array.from(leaf).filter((character) => {
    const code = character.charCodeAt(0)
    return code >= 32 && code !== 127
  }).join('').slice(0, 120).trim()
  return clean || 'preuve'
}

function validateManifest(manifest: BackupManifest, archive: Record<string, Uint8Array>): void {
  if (
    manifest.format !== 'next-bouklye-backup' || manifest.version !== 1 ||
    manifest.settings?.format !== 'next-bouklye-vault' || manifest.settings.version !== 1 ||
    manifest.settings.kdf?.algorithm !== 'argon2id' || manifest.settings.kdf.version !== '1.3' ||
    manifest.settings.kdf.memorySizeKiB !== VAULT_KDF.memorySizeKiB ||
    manifest.settings.kdf.iterations !== VAULT_KDF.iterations ||
    manifest.settings.kdf.parallelism !== VAULT_KDF.parallelism ||
    !Array.isArray(manifest.records) || manifest.records.length > MAX_VAULT_ITEMS
  ) throw new Error('backup_invalid')

  const expected = new Set(['manifest.json'])
  const ids = new Set<string>()
  for (const record of manifest.records) {
    if (!/^[\da-f-]{36}$/i.test(record.id) || ids.has(record.id)) throw new Error('backup_invalid')
    ids.add(record.id)
    if (
      decodeBase64(record.metadataIv).length !== 12 ||
      decodeBase64(record.imageIv).length !== 12
    ) throw new Error('backup_invalid')
    expected.add(`records/${record.id}.meta.bin`)
    expected.add(`records/${record.id}.image.bin`)
  }
  const names = Object.keys(archive)
  if (names.some((name) => !expected.has(name)) || [...expected].some((name) => !archive[name])) {
    throw new Error('backup_invalid')
  }
  if (
    decodeBase64(manifest.settings.salt).length !== 16 ||
    decodeBase64(manifest.settings.verifierIv).length !== 12 ||
    decodeBase64(manifest.settings.verifierCiphertext).length < 16
  ) throw new Error('backup_invalid')
}

export async function deriveKeyForBackupTest(password: string, salt: Uint8Array): Promise<CryptoKey> {
  return deriveVaultKey(password, salt)
}
