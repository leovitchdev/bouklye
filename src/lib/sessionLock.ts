export const VAULT_IDLE_TIMEOUT_MS = 5 * 60 * 1000

type SessionLockOptions = {
  onLock: () => void
  idleTimeoutMs?: number
  isFilePickerOpen?: () => boolean
  document?: Document
  window?: Window
}

export function watchVaultSession({
  onLock,
  idleTimeoutMs = VAULT_IDLE_TIMEOUT_MS,
  isFilePickerOpen = () => false,
  document: documentTarget = document,
  window: windowTarget = window,
}: SessionLockOptions): () => void {
  let timer: number | undefined
  let locked = false

  const stopTimer = () => {
    if (timer !== undefined) windowTarget.clearTimeout(timer)
    timer = undefined
  }

  const lock = () => {
    if (locked) return
    locked = true
    stopTimer()
    onLock()
  }

  const resetTimer = () => {
    if (locked) return
    stopTimer()
    timer = windowTarget.setTimeout(lock, idleTimeoutMs)
  }

  const handleVisibilityChange = () => {
    if (documentTarget.visibilityState === 'hidden') {
      if (isFilePickerOpen()) {
        documentTarget.documentElement.classList.add('vault-picker-backgrounded')
        return
      }
      lock()
      return
    }
    documentTarget.documentElement.classList.remove('vault-picker-backgrounded')
    resetTimer()
  }

  const activityEvents = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const
  activityEvents.forEach((event) => documentTarget.addEventListener(event, resetTimer, { passive: true }))
  documentTarget.addEventListener('visibilitychange', handleVisibilityChange)
  resetTimer()

  return () => {
    stopTimer()
    documentTarget.documentElement.classList.remove('vault-picker-backgrounded')
    activityEvents.forEach((event) => documentTarget.removeEventListener(event, resetTimer))
    documentTarget.removeEventListener('visibilitychange', handleVisibilityChange)
  }
}
