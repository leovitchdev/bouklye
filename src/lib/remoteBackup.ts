import {
  deleteObject,
  getBytes,
  getMetadata,
  ref,
  uploadBytes,
  type FirebaseStorage,
} from 'firebase/storage'
import { recoveryCodeObjectKey } from './recoveryCode'

export const REMOTE_ARCHIVE_MIME = 'application/vnd.next-bouklye.vault'
export const MAX_REMOTE_ARCHIVE_BYTES = 250 * 1024 * 1024

export type RemoteBackupErrorCode =
  | 'backup_code_invalid'
  | 'backup_archive_invalid'
  | 'backup_too_large'
  | 'backup_not_found'
  | 'backup_network_error'
  | 'backup_unavailable'
  | 'backup_unknown_error'

export class RemoteBackupError extends Error {
  readonly code: RemoteBackupErrorCode
  constructor(code: RemoteBackupErrorCode) {
    super(code)
    this.name = 'RemoteBackupError'
    this.code = code
  }
}

export interface RemoteBackupMetadata {
  sizeBytes: number
  createdAt: string
  updatedAt: string
}

/**
 * Upload an already encrypted .nbvault archive after an explicit user action.
 * Only the random recovery locator and ciphertext are sent; never pass the
 * vault phrase, derived key, filenames, or plaintext evidence to this module.
 */
export async function uploadEncryptedBackup(
  storage: FirebaseStorage,
  recoveryCode: string,
  archive: Blob,
): Promise<void> {
  const path = objectPath(recoveryCode)
  if (archive.size < 1) throw new RemoteBackupError('backup_archive_invalid')
  if (archive.size > MAX_REMOTE_ARCHIVE_BYTES) throw new RemoteBackupError('backup_too_large')
  if (archive.type !== REMOTE_ARCHIVE_MIME) throw new RemoteBackupError('backup_archive_invalid')

  try {
    await uploadBytes(ref(storage, path), archive, { contentType: REMOTE_ARCHIVE_MIME })
  } catch (error) {
    throw mapStorageError(error)
  }
}

/** Download the ciphertext for local restoration; callers must validate/decrypt locally. */
export async function downloadEncryptedBackup(
  storage: FirebaseStorage,
  recoveryCode: string,
): Promise<Blob> {
  const path = objectPath(recoveryCode)
  try {
    const bytes = await getBytes(ref(storage, path), MAX_REMOTE_ARCHIVE_BYTES)
    return new Blob([bytes], { type: REMOTE_ARCHIVE_MIME })
  } catch (error) {
    throw mapStorageError(error)
  }
}

/** Delete the remote copy only when explicitly requested by the person. */
export async function deleteEncryptedBackup(
  storage: FirebaseStorage,
  recoveryCode: string,
): Promise<void> {
  const path = objectPath(recoveryCode)
  try {
    await deleteObject(ref(storage, path))
  } catch (error) {
    throw mapStorageError(error)
  }
}

/** Return server-generated metadata without exposing the backup contents. */
export async function getEncryptedBackupMetadata(
  storage: FirebaseStorage,
  recoveryCode: string,
): Promise<RemoteBackupMetadata> {
  const path = objectPath(recoveryCode)
  try {
    const metadata = await getMetadata(ref(storage, path))
    return {
      sizeBytes: Number(metadata.size),
      createdAt: metadata.timeCreated,
      updatedAt: metadata.updated,
    }
  } catch (error) {
    throw mapStorageError(error)
  }
}

function objectPath(recoveryCode: string): string {
  try {
    return `backups/${recoveryCodeObjectKey(recoveryCode)}.nbvault`
  } catch {
    throw new RemoteBackupError('backup_code_invalid')
  }
}

function mapStorageError(error: unknown): RemoteBackupError {
  const storageCode =
    typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
      ? error.code
      : ''

  if (storageCode === 'storage/object-not-found') return new RemoteBackupError('backup_not_found')
  if (
    storageCode === 'storage/network-request-failed' ||
    storageCode === 'storage/retry-limit-exceeded' ||
    storageCode === 'storage/canceled'
  ) {
    return new RemoteBackupError('backup_network_error')
  }
  if (
    storageCode === 'storage/unauthorized' ||
    storageCode === 'storage/unauthenticated' ||
    storageCode === 'storage/quota-exceeded' ||
    storageCode === 'storage/bucket-not-found' ||
    storageCode === 'storage/project-not-found'
  ) {
    return new RemoteBackupError('backup_unavailable')
  }
  return new RemoteBackupError('backup_unknown_error')
}