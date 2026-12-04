import { describe, expect, it } from 'vitest'
import { createVaultSettings, decryptBytes, encryptBytes, unlockVault } from './crypto'

describe('local vault cryptography', () => {
  it('creates a key that opens with the correct phrase and rejects an incorrect phrase', async () => {
    const { settings, key } = await createVaultSettings('une phrase secrete longue 2026')
    await expect(unlockVault('une phrase secrete longue 2026', settings)).resolves.toBeInstanceOf(CryptoKey)
    await expect(unlockVault('une autre phrase secrete', settings)).rejects.toThrow()
    expect(key.extractable).toBe(false)
    expect(settings.kdf).toMatchObject({ algorithm: 'argon2id', version: '1.3', memorySizeKiB: 19_456, iterations: 2, parallelism: 1 })
  })

  it('detects ciphertext changes and binds encrypted data to its record purpose', async () => {
    const { key } = await createVaultSettings('une phrase secrete longue 2026')
    const encrypted = await encryptBytes(key, new TextEncoder().encode('image fictive'), 'record:1:image')
    await expect(decryptBytes(key, encrypted, 'record:1:image')).resolves.toEqual(new TextEncoder().encode('image fictive'))
    const altered = { ...encrypted, ciphertext: encrypted.ciphertext.slice() }
    altered.ciphertext[0] ^= 1
    await expect(decryptBytes(key, altered, 'record:1:image')).rejects.toThrow()
    await expect(decryptBytes(key, encrypted, 'record:2:image')).rejects.toThrow()
  })
})
