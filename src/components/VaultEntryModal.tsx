import { useEffect, useRef } from 'react'

interface Props {
  open: boolean
  title: string
  description: string
  backupTitle: string
  backupDescription: string
  recoverTitle: string
  recoverDescription: string
  closeLabel: string
  onClose: () => void
  onBackup: () => void
  onRecover: () => void
}

export function VaultEntryModal(props: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(props.onClose)

  useEffect(() => {
    onCloseRef.current = props.onClose
  }, [props.onClose])

  useEffect(() => {
    if (!props.open) return
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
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
      if (previousFocus.current?.isConnected) previousFocus.current.focus()
    }
  }, [props.open])

  if (!props.open) return null

  return (
    <div className="vault-choice-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) props.onClose() }}>
      <div aria-labelledby="vault-choice-title" aria-describedby="vault-choice-description" aria-modal="true" className="vault-choice-dialog" ref={dialogRef} role="dialog">
        <button aria-label={props.closeLabel} className="vault-choice-close" onClick={props.onClose} ref={closeRef} type="button">×</button>
        <p className="vault-choice-kicker">NEXT_BOUKLYE</p>
        <h2 id="vault-choice-title">{props.title}</h2>
        <p className="vault-choice-description" id="vault-choice-description">{props.description}</p>
        <div className="vault-choice-options">
          <button className="vault-choice-option" onClick={props.onBackup} type="button">
            <span aria-hidden="true" className="vault-choice-icon vault-choice-icon-add">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4m-4 4 4-4 4 4"/><path d="M5 14v5.5h14V14"/><path d="M7 19.5v-2h10v2"/></svg>
            </span>
            <span className="vault-choice-copy"><strong>{props.backupTitle}</strong><small>{props.backupDescription}</small></span>
            <span aria-hidden="true" className="vault-choice-arrow">›</span>
          </button>
          <button className="vault-choice-option" onClick={props.onRecover} type="button">
            <span aria-hidden="true" className="vault-choice-icon vault-choice-icon-recover">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v11m-4-4 4 4 4-4"/><path d="M5 14v5.5h14V14"/></svg>
            </span>
            <span className="vault-choice-copy"><strong>{props.recoverTitle}</strong><small>{props.recoverDescription}</small></span>
            <span aria-hidden="true" className="vault-choice-arrow">›</span>
          </button>
        </div>
      </div>
    </div>
  )
}
