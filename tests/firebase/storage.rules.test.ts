import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  assertFails,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { listAll, ref, uploadBytes } from 'firebase/storage'
import {
  deleteEncryptedBackup,
  downloadEncryptedBackup,
  getEncryptedBackupMetadata,
  MAX_REMOTE_ARCHIVE_BYTES,
  REMOTE_ARCHIVE_MIME,
  RemoteBackupError,
  uploadEncryptedBackup,
} from '../../src/lib/remoteBackup'
import { generateRecoveryCode, recoveryCodeObjectKey } from '../../src/lib/recoveryCode'

const PROJECT_ID = 'demo-kobechec'
const STORAGE_HOST = '127.0.0.1'
const STORAGE_PORT = 9199
const SYNTHETIC_ARCHIVE = new Blob([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00])], {
  type: REMOTE_ARCHIVE_MIME,
})

let testEnv: RulesTestEnvironment
let sizeLimitTestEnv: RulesTestEnvironment | undefined

function objectPath(code: string): string {
  return `backups/${recoveryCodeObjectKey(code)}.nbvault`
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    storage: {
      host: STORAGE_HOST,
      port: STORAGE_PORT,
      rules: readFileSync(resolve('storage.rules'), 'utf8'),
    },
  })
})

beforeEach(async () => {
  await testEnv.clearStorage()
})

afterAll(async () => {
  await testEnv.cleanup()
  await sizeLimitTestEnv?.cleanup()
})

describe('Firebase Storage rules and accountless backup API', () => {
  it('uploads, restores, updates, reads metadata, and deletes using only the paper code', async () => {
    const storage = testEnv.unauthenticatedContext().storage()
    const code = generateRecoveryCode()

    await uploadEncryptedBackup(storage, code, SYNTHETIC_ARCHIVE)
    const restored = await downloadEncryptedBackup(storage, code)
    expect(restored.type).toBe(REMOTE_ARCHIVE_MIME)
    expect([...new Uint8Array(await restored.arrayBuffer())]).toEqual(
      [...new Uint8Array(await SYNTHETIC_ARCHIVE.arrayBuffer())],
    )

    const metadata = await getEncryptedBackupMetadata(storage, code)
    expect(metadata.sizeBytes).toBe(SYNTHETIC_ARCHIVE.size)
    expect(Number.isNaN(Date.parse(metadata.createdAt))).toBe(false)
    expect(Number.isNaN(Date.parse(metadata.updatedAt))).toBe(false)

    const replacement = new Blob([new Uint8Array([1, 2, 3])], { type: REMOTE_ARCHIVE_MIME })
    await uploadEncryptedBackup(storage, code, replacement)
    const updated = await downloadEncryptedBackup(storage, code)
    expect([...new Uint8Array(await updated.arrayBuffer())]).toEqual([1, 2, 3])

    await deleteEncryptedBackup(storage, code)
    await expect(downloadEncryptedBackup(storage, code)).rejects.toMatchObject({
      code: 'backup_not_found',
    })
  })

  it('does not expose a way to list backups and a different code cannot retrieve the archive', async () => {
    const storage = testEnv.unauthenticatedContext().storage()
    const savedCode = generateRecoveryCode()
    await uploadEncryptedBackup(storage, savedCode, SYNTHETIC_ARCHIVE)

    await expect(downloadEncryptedBackup(storage, generateRecoveryCode())).rejects.toMatchObject({
      code: 'backup_not_found',
    })
    await assertFails(listAll(ref(storage, 'backups')))
  })

  it('rejects invalid recovery codes before making a Storage request', async () => {
    const storage = testEnv.unauthenticatedContext().storage()
    await expect(downloadEncryptedBackup(storage, 'no-es-un-codigo')).rejects.toBeInstanceOf(
      RemoteBackupError,
    )
    await expect(downloadEncryptedBackup(storage, 'no-es-un-codigo')).rejects.toMatchObject({
      code: 'backup_code_invalid',
    })
  })

  it('rejects empty archives, the wrong MIME type, and archives over the client limit', async () => {
    const storage = testEnv.unauthenticatedContext().storage()
    const code = generateRecoveryCode()
    await expect(
      uploadEncryptedBackup(storage, code, new Blob([], { type: REMOTE_ARCHIVE_MIME })),
    ).rejects.toMatchObject({ code: 'backup_archive_invalid' })
    await expect(
      uploadEncryptedBackup(storage, generateRecoveryCode(), new Blob(['x'], { type: 'image/png' })),
    ).rejects.toMatchObject({ code: 'backup_archive_invalid' })

    const oversized = new Blob(['x'], { type: REMOTE_ARCHIVE_MIME })
    Object.defineProperty(oversized, 'size', { value: MAX_REMOTE_ARCHIVE_BYTES + 1 })
    await expect(uploadEncryptedBackup(storage, generateRecoveryCode(), oversized)).rejects.toMatchObject({
      code: 'backup_too_large',
    })
  })

  it('denies malformed object paths and custom metadata', async () => {
    const storage = testEnv.unauthenticatedContext().storage()
    await assertFails(
      uploadBytes(ref(storage, 'backups/not-a-valid-recovery-code.nbvault'), SYNTHETIC_ARCHIVE),
    )

    await assertFails(
      uploadBytes(ref(storage, objectPath(generateRecoveryCode())), SYNTHETIC_ARCHIVE, {
        contentType: REMOTE_ARCHIVE_MIME,
        customMetadata: { originalName: 'private-evidence.png' },
      }),
    )
  })

  it('enforces the server-side size condition', async () => {
    const productionRules = readFileSync(resolve('storage.rules'), 'utf8')
    const testRules = productionRules.replace(
      'request.resource.size <= 250 * 1024 * 1024',
      'request.resource.size <= 5',
    )
    expect(testRules).not.toBe(productionRules)
    sizeLimitTestEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      storage: { host: STORAGE_HOST, port: STORAGE_PORT, rules: testRules },
    })

    await assertFails(
      uploadBytes(
        ref(sizeLimitTestEnv.unauthenticatedContext().storage(), objectPath(generateRecoveryCode())),
        new Uint8Array(6),
        { contentType: REMOTE_ARCHIVE_MIME },
      ),
    )
  })
})