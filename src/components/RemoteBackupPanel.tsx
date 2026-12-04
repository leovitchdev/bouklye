import { useState } from 'react'
import { generateRecoveryCode, normalizeRecoveryCode } from '../lib/recoveryCode'

interface RemoteBackupPanelProps {
  t: {
    remoteBackupTitle: string
    remoteBackupBody: string
    remoteBackupUnavailable: string
    remoteBackupCreate: string
    remoteBackupWriteCode: string
    remoteBackupConfirmCode: string
    remoteBackupConfirm: string
    remoteBackupSaved: string
    remoteBackupExisting: string
    remoteBackupExistingHelp: string
    remoteBackupUseExisting: string
    remoteBackupCodeMismatch: string
    remoteBackupUnknown: string
    loading: string
  }
  busy: boolean
  configured: boolean
  onUpload: (code: string) => Promise<boolean>
}

export function RemoteBackupPanel({ t, busy, configured, onUpload }: RemoteBackupPanelProps) {
  const [generatedCode, setGeneratedCode] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [saved, setSaved] = useState(false)
  const [existingCode, setExistingCode] = useState('')
  const [existingSaved, setExistingSaved] = useState(false)
  const [message, setMessage] = useState('')
  const [existingMessage, setExistingMessage] = useState('')

  function prepareNewCode() {
    try {
      setGeneratedCode(generateRecoveryCode())
      setMessage('')
    } catch {
      setMessage(t.remoteBackupUnknown)
    }
  }

  async function confirmNewCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (normalizeRecoveryCode(confirmation) !== normalizeRecoveryCode(generatedCode)) {
      setMessage(t.remoteBackupCodeMismatch)
      return
    }
    setMessage('')
    const success = await onUpload(generatedCode)
    if (success) setSaved(true)
  }

  async function updateExisting(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = normalizeRecoveryCode(existingCode)
    if (!normalized) {
      setExistingMessage(t.remoteBackupCodeMismatch)
      return
    }
    setExistingMessage('')
    setExistingSaved(await onUpload(normalized))
  }

  return (
    <section aria-labelledby="remote-backup-title" className="panel remote-backup-panel">
      <div className="section-heading">
        <div><span className="eyebrow">{t.remoteBackupTitle}</span><h2 id="remote-backup-title">{t.remoteBackupTitle}</h2></div>
        <span aria-hidden="true" className="backup-icon"><img alt="" src="/assets/icons/backup.webp" /></span>
      </div>
      <p className="muted">{t.remoteBackupBody}</p>
      {!configured && <p className="remote-backup-unavailable" role="status">{t.remoteBackupUnavailable}</p>}
      {!generatedCode && (
        <button className="button button-primary" disabled={busy || !configured} onClick={prepareNewCode} type="button">
          {busy ? t.loading : t.remoteBackupCreate}
        </button>
      )}
      {generatedCode && !saved && (
        <form className="remote-backup-code-form" onSubmit={confirmNewCode}>
          <p className="remote-recovery-code" aria-label={t.remoteBackupWriteCode}>{generatedCode}</p>
          <p className="microcopy">{t.remoteBackupWriteCode}</p>
          <label>{t.remoteBackupConfirmCode}<input autoComplete="off" inputMode="text" onChange={(event) => setConfirmation(event.target.value)} required value={confirmation} /></label>
          {message && <p className="remote-backup-error" role="alert">{message}</p>}
          <button className="button button-primary" disabled={busy} type="submit">{busy ? t.loading : t.remoteBackupConfirm}</button>
        </form>
      )}
      {saved && <p className="remote-backup-success" role="status">{t.remoteBackupSaved}</p>}
      {configured && (
        <details className="remote-backup-existing">
          <summary>{t.remoteBackupExisting}</summary>
          <form className="remote-backup-code-form" onSubmit={updateExisting}>
            <p className="microcopy">{t.remoteBackupExistingHelp}</p>
            <label>{t.remoteBackupConfirmCode}<input autoComplete="off" inputMode="text" onChange={(event) => { setExistingCode(event.target.value); setExistingSaved(false); setExistingMessage('') }} required value={existingCode} /></label>
            {existingMessage && <p className="remote-backup-error" role="alert">{existingMessage}</p>}
            <button className="button button-secondary" disabled={busy} type="submit">{busy ? t.loading : t.remoteBackupUseExisting}</button>
            {existingSaved && <p className="remote-backup-success" role="status">{t.remoteBackupSaved}</p>}
          </form>
        </details>
      )}
    </section>
  )
}
