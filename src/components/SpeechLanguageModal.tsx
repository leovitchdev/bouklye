import { useEffect, useRef } from 'react'

export type SpeechInstallerStatus = 'prompt' | 'opening' | 'ready' | 'unavailable' | 'error'

interface Props {
  open: boolean
  isAndroid: boolean
  status: SpeechInstallerStatus
  kicker: string
  title: string
  body: string
  afterFrenchHint: string
  notStartedLabel: string
  installLabel: string
  retryLabel: string
  closeLabel: string
  openingLabel: string
  readyLabel: string
  listenLabel: string
  unavailableLabel: string
  errorLabel: string
  useFrenchLabel: string
  onClose: () => void
  onInstall: () => void
  onRetry: () => void
  onListen: () => void
  onUseFrench: () => void
}

export function SpeechLanguageModal(props: Props) {
  const { open, onClose } = props
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const controls = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled)')]
      if (!controls.length) return
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = oldOverflow
      document.removeEventListener('keydown', onKeyDown)
      previousFocus.current?.focus()
    }
  }, [open, onClose])

  if (!open) return null
  const statusText = props.status === 'opening' ? props.openingLabel
    : props.status === 'ready' ? props.readyLabel
      : props.status === 'unavailable' ? props.unavailableLabel
        : props.status === 'error' ? props.errorLabel : props.notStartedLabel

  return (
    <div className="speech-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) props.onClose() }}>
      <div aria-labelledby="speech-modal-title" aria-modal="true" className="speech-modal-dialog" ref={dialogRef} role="dialog">
        <button aria-label={props.closeLabel} className="speech-modal-close" onClick={props.onClose} ref={closeRef} type="button">×</button>
        <div className="speech-modal-heading">
          <div className="speech-modal-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg></div>
          <p className="speech-modal-kicker">{props.kicker}</p>
          <h2 id="speech-modal-title">{props.title}</h2>
        </div>
        <p className="speech-modal-body">{props.body}</p>
        <div className={`speech-modal-status speech-modal-status-${props.status}`} aria-live="polite" role="status">
          <span aria-hidden="true" className="speech-modal-status-mark">{props.status === 'ready' ? '✓' : '!'}</span>
          <span>{statusText}</span>
        </div>
        <p className="speech-modal-after-hint">{props.afterFrenchHint}</p>
        <div className="speech-modal-actions">
          {props.status === 'ready'
            ? <button className="button button-primary" onClick={props.onListen} type="button">{props.listenLabel}</button>
            : props.isAndroid
              ? <button className="button button-quiet" disabled={props.status === 'opening'} onClick={props.status === 'unavailable' || props.status === 'error' ? props.onRetry : props.onInstall} type="button">{props.status === 'unavailable' || props.status === 'error' ? props.retryLabel : props.installLabel}</button>
              : null}
          <button className={props.status === 'ready' ? 'button button-quiet' : 'button button-primary'} onClick={props.onUseFrench} type="button">{props.useFrenchLabel}</button>
          <button className="button button-quiet" onClick={props.onClose} type="button">{props.closeLabel}</button>
        </div>
      </div>
    </div>
  )
}
