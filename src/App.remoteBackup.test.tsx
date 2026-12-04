// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
// @ts-expect-error Node's crypto WebCrypto is available to Vitest but excluded from app typings.
import { webcrypto } from 'node:crypto'
import App from './App'
import { createImageRecord, deleteEntireVault, getVaultSettings } from './lib/vault'
import { unlockVault } from './lib/crypto'

const remote = vi.hoisted(() => {
  const objects = new Map<string, Blob>()
  return {
    storage: { testStorage: true },
    objects,
    upload: vi.fn(async (_storage: unknown, code: string, archive: Blob) => {
      objects.set(code, archive)
    }),
    download: vi.fn(async (_storage: unknown, code: string) => {
      const archive = objects.get(code)
      if (!archive) throw Object.assign(new Error('not found'), { code: 'storage/object-not-found' })
      return archive
    }),
  }
})

vi.mock('./lib/firebaseClient', () => ({ remoteBackupStorage: remote.storage }))
vi.mock('./lib/remoteBackup', () => ({
  uploadEncryptedBackup: remote.upload,
  downloadEncryptedBackup: remote.download,
}))

afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  remote.objects.clear()
  remote.upload.mockClear()
  remote.download.mockClear()
  await deleteEntireVault()
})

describe('remote backup journey', () => {
  it('uploads only the encrypted archive and restores it by paper code plus phrase on a fresh device', async () => {
    const passphrase = 'synthetic remote vault phrase 2026'
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true })
    Object.defineProperty(window, 'crypto', { configurable: true, value: webcrypto })
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    const firstDevice = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Coffre' }))
    await screen.findByRole('heading', { name: 'Créer mon coffre' })
    fireEvent.change(screen.getByLabelText('Phrase secrète'), { target: { value: passphrase } })
    fireEvent.change(screen.getByLabelText('Confirmer la phrase secrète'), { target: { value: passphrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Créer le coffre' }))
    await screen.findByRole('button', { name: 'Verrouiller' }, { timeout: 15_000 })

    const settings = await getVaultSettings()
    if (!settings) throw new Error('test_setup_failed')
    const key = await unlockVault(passphrase, settings)
    await createImageRecord(new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4])], 'preuve-synthetique.png', { type: 'image/png' }), key)

    fireEvent.click(screen.getByRole('button', { name: 'Créer un code et sauvegarder' }))
    const code = firstDevice.container.querySelector('.remote-recovery-code')?.textContent
    expect(code).toBeTruthy()
    fireEvent.change(screen.getAllByLabelText('Retapez le code écrit sur papier')[0], { target: { value: code } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer et sauvegarder' }))
    await screen.findByText('Copie chiffrée sauvegardée. Gardez le code et votre phrase secrète.')
    await waitFor(() => expect(remote.upload).toHaveBeenCalledTimes(1))

    const [storageArgument, codeArgument, uploadedArchive] = remote.upload.mock.calls[0]
    expect(storageArgument).toBe(remote.storage)
    expect(codeArgument).toBe(code)
    expect(uploadedArchive).toBeInstanceOf(Blob)
    expect(uploadedArchive.type).toBe('application/vnd.next-bouklye.vault')
    expect(remote.upload.mock.calls[0]).toHaveLength(3)

    firstDevice.unmount()
    await deleteEntireVault()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Coffre' }))
    await screen.findByRole('heading', { name: 'Créer mon coffre' })
    fireEvent.click(screen.getByText('Récupérer avec un code'))
    fireEvent.change(screen.getByLabelText('Code de récupération'), { target: { value: code } })
    fireEvent.change(screen.getByLabelText('Phrase secrète du coffre'), { target: { value: passphrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Télécharger et restaurer' }))

    expect(await screen.findByRole('button', { name: /preuve-synthetique\.png/ }, { timeout: 15_000 })).toBeTruthy()
    expect(remote.download).toHaveBeenCalledWith(remote.storage, code)
  })
})
