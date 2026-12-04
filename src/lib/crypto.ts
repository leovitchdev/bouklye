import { argon2id } from 'hash-wasm'

const encoder = new TextEncoder()
const verifierText = 'NEXT_BOUKLYE_VAULT_VERIFIER_V1'

export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  return buffer
}

export const VAULT_KDF = Object.freeze({
  algorithm: 'argon2id' as const,
  version: '1.3' as const,
  memorySizeKiB: 19 * 1024,
  iterations: 2,
  parallelism: 1,
  hashLength: 32,
})

export interface EncryptedBytes {
  iv: Uint8Array
  ciphertext: Uint8Array
}

export interface VaultSettings {
  format: 'next-bouklye-vault'
  version: 1
  salt: Uint8Array
  verifierIv: Uint8Array
  verifierCiphertext: Uint8Array
  kdf: typeof VAULT_KDF
}

export function randomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length))
}

export async function deriveVaultKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const passwordBytes = encoder.encode(password)
  let rawKey: Uint8Array | undefined
  try {
    rawKey = await argon2id({
      password: passwordBytes,
      salt,
      memorySize: VAULT_KDF.memorySizeKiB,
      iterations: VAULT_KDF.iterations,
      parallelism: VAULT_KDF.parallelism,
      hashLength: VAULT_KDF.hashLength,
      outputType: 'binary',
    })
    const rawKeyBuffer = toArrayBuffer(rawKey)
    try {
      return await crypto.subtle.importKey('raw', rawKeyBuffer, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
    } finally {
      new Uint8Array(rawKeyBuffer).fill(0)
    }
  } finally {
    passwordBytes.fill(0)
    rawKey?.fill(0)
  }
}

export async function encryptBytes(
  key: CryptoKey,
  plaintext: Uint8Array,
  context: string,
): Promise<EncryptedBytes> {
  const iv = randomBytes(12)
  const plaintextBuffer = toArrayBuffer(plaintext)
  const contextBytes = encoder.encode(context)
  const additionalData = toArrayBuffer(contextBytes)
  try {
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv), additionalData, tagLength: 128 },
      key,
      plaintextBuffer,
    )
    return { iv, ciphertext: new Uint8Array(ciphertext) }
  } finally {
    new Uint8Array(plaintextBuffer).fill(0)
    contextBytes.fill(0)
    new Uint8Array(additionalData).fill(0)
  }
}

export async function decryptBytes(
  key: CryptoKey,
  encrypted: EncryptedBytes,
  context: string,
): Promise<Uint8Array> {
  const plaintext = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(encrypted.iv),
      additionalData: toArrayBuffer(encoder.encode(context)),
      tagLength: 128,
    },
    key,
    toArrayBuffer(encrypted.ciphertext),
  )
  return new Uint8Array(plaintext)
}

export async function createVaultSettings(password: string): Promise<{ key: CryptoKey; settings: VaultSettings }> {
  if (password.length < 12) throw new Error('passphrase_too_short')
  const salt = randomBytes(16)
  const key = await deriveVaultKey(password, salt)
  const verifierPlaintext = encoder.encode(verifierText)
  let verifier: EncryptedBytes
  try {
    verifier = await encryptBytes(key, verifierPlaintext, 'next-bouklye:v1:verifier')
  } finally {
    verifierPlaintext.fill(0)
  }
  return {
    key,
    settings: {
      format: 'next-bouklye-vault',
      version: 1,
      salt,
      verifierIv: verifier.iv,
      verifierCiphertext: verifier.ciphertext,
      kdf: VAULT_KDF,
    },
  }
}

export async function unlockVault(password: string, settings: VaultSettings): Promise<CryptoKey> {
  if (settings.format !== 'next-bouklye-vault' || settings.version !== 1) {
    throw new Error('Unsupported vault format')
  }
  const key = await deriveVaultKey(password, settings.salt)
  const value = await decryptBytes(
    key,
    { iv: settings.verifierIv, ciphertext: settings.verifierCiphertext },
    'next-bouklye:v1:verifier',
  )
  try {
    if (new TextDecoder().decode(value) !== verifierText) throw new Error('Incorrect passphrase')
    return key
  } finally {
    value.fill(0)
  }
}

export function encodeBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

export function decodeBase64(value: string): Uint8Array {
  const binary = atob(value)
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}
