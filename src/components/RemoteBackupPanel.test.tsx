// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { RemoteBackupPanel } from './RemoteBackupPanel'

const t = {
  remoteBackupTitle: 'Sauvegarder sur un autre téléphone',
  remoteBackupBody: 'Seule la copie chiffrée sera envoyée.',
  remoteBackupUnavailable: 'La sauvegarde en ligne n’est pas configurée.',
  remoteBackupCreate: 'Créer un code et sauvegarder',
  remoteBackupWriteCode: 'Recopiez ce code sur papier.',
  remoteBackupConfirmCode: 'Retapez le code écrit sur papier',
  remoteBackupConfirm: 'Confirmer et sauvegarder',
  remoteBackupSaved: 'Copie chiffrée sauvegardée.',
  remoteBackupExisting: 'J’ai déjà un code de sauvegarde',
  remoteBackupExistingHelp: 'Entrez votre ancien code.',
  remoteBackupUseExisting: 'Mettre à jour ma copie',
  remoteBackupCodeMismatch: 'Le code ne correspond pas.',
  remoteBackupUnknown: 'Impossible de terminer.',
  loading: 'Chargement…',
}

afterEach(cleanup)

describe('RemoteBackupPanel', () => {
  it('uses the shared backup WebP icon instead of a text glyph', () => {
    const { container } = render(<RemoteBackupPanel busy={false} configured={false} onUpload={vi.fn()} t={t} />)
    expect(container.querySelector('.backup-icon img')?.getAttribute('src')).toBe('/assets/icons/backup.webp')
    expect(container.querySelector('.backup-icon img')?.getAttribute('alt')).toBe('')
  })

  it('keeps the button visible but unavailable when Firebase is not configured', () => {
    render(<RemoteBackupPanel busy={false} configured={false} onUpload={vi.fn()} t={t} />)
    expect((screen.getByRole('button', { name: t.remoteBackupCreate }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByRole('status').textContent).toContain(t.remoteBackupUnavailable)
  })

  it('requires the person to retype the paper code before uploading', async () => {
    const onUpload = vi.fn().mockResolvedValue(true)
    const { container } = render(<RemoteBackupPanel busy={false} configured onUpload={onUpload} t={t} />)
    fireEvent.click(screen.getByRole('button', { name: t.remoteBackupCreate }))
    const displayedCode = container.querySelector('.remote-recovery-code')?.textContent
    expect(displayedCode).toMatch(/^[0-9A-HJ-KM-NP-TV-Z]{4}-[0-9A-HJ-KM-NP-TV-Z]{4}-[0-9A-HJ-KM-NP-TV-Z]{4}-[0-9A-HJ-KM-NP-TV-Z]{5}$/)

    const codeInputs = screen.getAllByLabelText(t.remoteBackupConfirmCode)
    fireEvent.change(codeInputs[0], { target: { value: 'wrong-code' } })
    fireEvent.click(screen.getByRole('button', { name: t.remoteBackupConfirm }))
    expect(onUpload).not.toHaveBeenCalled()
    expect(container.querySelector('.remote-backup-error')?.textContent).toContain(t.remoteBackupCodeMismatch)

    fireEvent.change(codeInputs[0], { target: { value: displayedCode } })
    fireEvent.click(screen.getByRole('button', { name: t.remoteBackupConfirm }))
    await waitFor(() => expect(onUpload).toHaveBeenCalledWith(displayedCode))
    expect(await screen.findByText(t.remoteBackupSaved)).toBeTruthy()
  })
})
