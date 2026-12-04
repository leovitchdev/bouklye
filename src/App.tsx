import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { RedactionEditor } from './components/RedactionEditor'
import { RemoteBackupPanel } from './components/RemoteBackupPanel'
import { SpeechLanguageModal, type SpeechInstallerStatus } from './components/SpeechLanguageModal'
import { VaultEntryModal } from './components/VaultEntryModal'
import { copy, type Language } from './i18n'
import { createVaultSettings, unlockVault, type VaultSettings } from './lib/crypto'
import { exportFile, isNativeApp } from './lib/fileExport'
import { remoteBackupStorage } from './lib/firebaseClient'
import {
  downloadEncryptedBackup,
  uploadEncryptedBackup,
} from './lib/remoteBackup'
import { validateImageDimensions } from './lib/redaction'
import { createShakeDetector } from './lib/shakeLock'
import { findSpeechVoice } from './lib/speech'
import { isAndroidTtsInstallerAvailable, openAndroidTtsInstaller } from './lib/ttsInstaller'
import { VAULT_IDLE_TIMEOUT_MS, watchVaultSession } from './lib/sessionLock'
import {
  createImageRecord,
  deleteEntireVault,
  deleteVaultRecord,
  exportVaultBackup,
  getVaultSettings,
  listVaultSummaries,
  readVaultImage,
  restoreVaultBackup,
  saveVaultSettings,
  validateImageFile,
  validateImageSignature,
  type ImageMetadata,
  type VaultSummary,
} from './lib/vault'
import './App.css'

type Screen = 'home' | 'guide' | 'vault' | 'safety'
type VaultState = 'checking' | 'new' | 'locked' | 'open'
type DockPosition = 'top' | 'bottom'

interface ShortcutPosition { left: number; top: number }
interface ShortcutDrag extends ShortcutPosition {
  pointerId: number
  startX: number
  startY: number
  originLeft: number
  originTop: number
  moved: boolean
}

interface AccessibilityPreferences {
  textSize: 'normal' | 'large' | 'largest'
  highContrast: boolean
  dockPosition: DockPosition
  shakeToLock: boolean
}

const DEFAULT_ACCESSIBILITY: AccessibilityPreferences = { textSize: 'normal', highContrast: false, dockPosition: 'bottom', shakeToLock: false }

interface OpenedRecord {
  id: string
  blob: Blob
  metadata: ImageMetadata
}

type AccessibilityIconName = 'text' | 'contrast' | 'up' | 'down' | 'shake' | 'speaker' | 'stop'

function AccessibilityIcon({ name }: { name: AccessibilityIconName }) {
  const paths: Record<AccessibilityIconName, React.ReactNode> = {
    text: <><path d="M4 19 10 5l6 14M6.5 13h7"/><path d="M18 8v11m-2-8h4"/></>,
    contrast: <><circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18Z"/></>,
    up: <><path d="m5 14 7-7 7 7"/><path d="M12 7v13"/></>,
    down: <><path d="m5 10 7 7 7-7"/><path d="M12 4v13"/></>,
    shake: <><path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="6" y="11" width="12" height="10" rx="2"/><path d="m3 5 2 2m14-2-2 2M3 16l2-1m14 1-2-1"/></>,
    speaker: <><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></>,
    stop: <><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="m17 9 5 6m0-6-5 6"/></>,
  }
  return <svg aria-hidden="true" className="accessibility-control-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function getInitialLanguage(): Language {
  try {
    return localStorage.getItem('next-bouklye:language') === 'ht' ? 'ht' : 'fr'
  } catch {
    return 'fr'
  }
}

function getInitialAccessibility(): AccessibilityPreferences {
  try {
    const saved = localStorage.getItem('next-bouklye:accessibility')
    if (!saved) return DEFAULT_ACCESSIBILITY
    const parsed = JSON.parse(saved) as Partial<AccessibilityPreferences>
    return {
      textSize: parsed.textSize === 'large' || parsed.textSize === 'largest' ? parsed.textSize : 'normal',
      highContrast: parsed.highContrast === true,
      dockPosition: parsed.dockPosition === 'top' ? 'top' : 'bottom',
      shakeToLock: parsed.shakeToLock === true,
    }
  } catch {
    return DEFAULT_ACCESSIBILITY
  }
}

function getInitialShortcutPosition(): ShortcutPosition | undefined {
  try {
    const saved = localStorage.getItem('next-bouklye:accessibility-shortcut')
    if (!saved) return undefined
    const parsed = JSON.parse(saved) as Partial<ShortcutPosition>
    if (typeof parsed.left === 'number' && Number.isFinite(parsed.left) && typeof parsed.top === 'number' && Number.isFinite(parsed.top)) {
      return {
        left: Math.max(12, Math.min(parsed.left, window.innerWidth - 56)),
        top: Math.max(12, Math.min(parsed.top, window.innerHeight - 56)),
      }
    }
  } catch { /* Shortcut placement is optional. */ }
  return undefined
}

function describeError(error: unknown, t: typeof copy.fr): string {
  const message = error instanceof Error ? error.message : ''
  if (message === 'image_size_invalid' || message === 'image_type_invalid' || message === 'image_dimensions_invalid') return t.unsupportedImage
  if (message === 'image_dimensions_too_large') return t.imageTooManyPixels
  if (message === 'vault_limit') return t.vaultLimit
  if (message === 'vault_size_limit') return t.vaultSizeLimit
  if (message === 'backup_too_large' || message === 'backup_invalid') return t.backupInvalid
  if (message === 'backup_code_invalid') return t.remoteBackupCodeMismatch
  if (message === 'backup_not_found') return t.remoteBackupNotFound
  if (message === 'backup_network_error') return t.remoteBackupNetworkError
  if (message === 'backup_unavailable') return t.remoteBackupServiceError
  if (message === 'backup_unknown_error') return t.remoteBackupUnknown
  if (message === 'Incorrect passphrase' || (error instanceof DOMException && error.name === 'OperationError')) return t.passphraseIncorrect
  if (message === 'backup_integrity' || message === 'record_integrity') return t.backupIntegrity
  return t.storageFailed
}

function formatBytes(size: number): string {
  if (size < 1024) return `${size} o`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} Ko`
  return `${(size / (1024 * 1024)).toFixed(1)} Mo`
}

function BrandMark() {
  return (
    <svg aria-hidden="true" className="brand-mark" viewBox="0 0 44 44">
      <rect width="44" height="44" rx="14" fill="currentColor" />
      <path d="M22 7 34 12v8c0 8-5 14-12 18C15 34 10 28 10 20v-8z" fill="#f7f5ed" />
      <path d="M22 12 30 15v5c0 5-3 9-8 12-5-3-8-7-8-12v-5z" fill="#e56f4a" />
      <path d="M22 17v11m-5.5-5.5h11" stroke="#fff" strokeLinecap="round" strokeWidth="2.5" />
    </svg>
  )
}

function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage)
  const [accessibility, setAccessibility] = useState<AccessibilityPreferences>(getInitialAccessibility)
  const [accessibilityShortcutPosition, setAccessibilityShortcutPosition] = useState<ShortcutPosition | undefined>(getInitialShortcutPosition)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechVoices, setSpeechVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speechModalOpen, setSpeechModalOpen] = useState(false)
  const [speechInstallerStatus, setSpeechInstallerStatus] = useState<SpeechInstallerStatus>('prompt')
  const [screen, setScreen] = useState<Screen>('home')
  const [vaultIntent, setVaultIntent] = useState<'backup' | 'restore' | null>(null)
  const [vaultChoiceOpen, setVaultChoiceOpen] = useState(false)
  const [vaultState, setVaultState] = useState<VaultState>('checking')
  const [settings, setSettings] = useState<VaultSettings>()
  const [key, setKey] = useState<CryptoKey>()
  const [records, setRecords] = useState<VaultSummary[]>([])
  const [openedRecord, setOpenedRecord] = useState<OpenedRecord>()
  const [pendingFile, setPendingFile] = useState<File>()
  const [pendingUrl, setPendingUrl] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [updateReady, setUpdateReady] = useState(false)
  const [creatingPassword, setCreatingPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [unlockPassword, setUnlockPassword] = useState('')
  const [restorePassword, setRestorePassword] = useState('')
  const [restoreFile, setRestoreFile] = useState<File>()
  const [remoteRestoreCode, setRemoteRestoreCode] = useState('')
  const imagePickerOpen = useRef(false)
  const imagePickerResetTimer = useRef<number | undefined>(undefined)
  const accessibilityMenuRef = useRef<HTMLDetailsElement>(null)
  const accessibilityShortcutDrag = useRef<ShortcutDrag | undefined>(undefined)
  const suppressAccessibilityShortcutClick = useRef(false)
  const tripleTapSequence = useRef({ count: 0, lastAt: 0, lastX: 0, lastY: 0 })
  const tripleSpaceSequence = useRef({ count: 0, lastAt: 0, scrollTop: 0 })
  const t = copy[language]
  const currentCopy = useRef(t)
  const secureContext = typeof window !== 'undefined' && window.isSecureContext && Boolean(window.crypto?.subtle)

  const tell = useCallback((message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 6000)
  }, [])

  const lockVault = useCallback((automatic = false) => {
    setKey(undefined)
    setRecords([])
    setOpenedRecord(undefined)
    setPendingFile(undefined)
    setPendingUrl('')
    setVaultState(settings ? 'locked' : 'new')
    tell(automatic ? t.autoLocked : t.locked)
  }, [settings, t.autoLocked, t.locked, tell])

  useEffect(() => {
    currentCopy.current = t
  }, [t])

  useEffect(() => {
    const synthesis = window.speechSynthesis
    if (!synthesis) return
    const refreshVoices = () => setSpeechVoices(synthesis.getVoices())
    refreshVoices()
    synthesis.addEventListener('voiceschanged', refreshVoices)
    return () => synthesis.removeEventListener('voiceschanged', refreshVoices)
  }, [])

  useEffect(() => {
    let active = true
    getVaultSettings().then((stored) => {
      if (!active) return
      setSettings(stored)
      setVaultState(stored ? 'locked' : 'new')
    }).catch(() => {
      if (active) {
        setVaultState('new')
        tell(currentCopy.current.storageFailed)
      }
    })
    return () => { active = false }
  }, [tell])

  useEffect(() => {
    try { localStorage.setItem('next-bouklye:language', language) } catch { /* private browsing can disable preferences */ }
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    try { localStorage.setItem('next-bouklye:accessibility', JSON.stringify(accessibility)) } catch { /* preferences are optional */ }
  }, [accessibility])

  useEffect(() => {
    try {
      if (accessibilityShortcutPosition) localStorage.setItem('next-bouklye:accessibility-shortcut', JSON.stringify(accessibilityShortcutPosition))
    } catch { /* Shortcut placement is optional. */ }
  }, [accessibilityShortcutPosition])

  useEffect(() => {
    const keepShortcutVisible = () => setAccessibilityShortcutPosition((position) => position
      ? boundedShortcutPosition(position.left, position.top)
      : position)
    window.addEventListener('resize', keepShortcutVisible)
    return () => window.removeEventListener('resize', keepShortcutVisible)
  }, [])

  useLayoutEffect(() => {
    const menu = accessibilityMenuRef.current
    if (!menu) return
    menu.style.transform = ''
    menu.style.willChange = ''
  }, [accessibilityShortcutPosition])

  useEffect(() => {
    function closeAccessibilityMenu(event: Event) {
      const menu = accessibilityMenuRef.current
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
    }
    function closeAccessibilityMenuWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      const menu = accessibilityMenuRef.current
      if (!menu?.open) return
      menu.open = false
      menu.querySelector('summary')?.focus()
    }
    document.addEventListener('pointerdown', closeAccessibilityMenu)
    document.addEventListener('click', closeAccessibilityMenu)
    document.addEventListener('keydown', closeAccessibilityMenuWithEscape)
    return () => {
      document.removeEventListener('pointerdown', closeAccessibilityMenu)
      document.removeEventListener('click', closeAccessibilityMenu)
      document.removeEventListener('keydown', closeAccessibilityMenuWithEscape)
    }
  }, [])

  function boundedShortcutPosition(left: number, top: number): ShortcutPosition {
    return {
      left: Math.max(12, Math.min(left, window.innerWidth - 56)),
      top: Math.max(12, Math.min(top, window.innerHeight - 56)),
    }
  }

  function startAccessibilityShortcutDrag(event: React.PointerEvent<HTMLElement>) {
    if (event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    accessibilityShortcutDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      left: rect.left,
      top: rect.top,
      moved: false,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function moveAccessibilityShortcut(event: React.PointerEvent<HTMLElement>) {
    const drag = accessibilityShortcutDrag.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    if (!drag.moved && Math.abs(deltaX) + Math.abs(deltaY) < 3) return
    drag.moved = true
    const position = boundedShortcutPosition(drag.originLeft + deltaX, drag.originTop + deltaY)
    drag.left = position.left
    drag.top = position.top
    const menu = accessibilityMenuRef.current
    if (menu) {
      menu.style.willChange = 'transform'
      menu.style.transform = `translate3d(${position.left - drag.originLeft}px, ${position.top - drag.originTop}px, 0)`
    }
  }

  function finishAccessibilityShortcutDrag(event: React.PointerEvent<HTMLElement>) {
    const drag = accessibilityShortcutDrag.current
    if (drag?.pointerId !== event.pointerId) return
    if (drag.moved) {
      setAccessibilityShortcutPosition({ left: drag.left, top: drag.top })
      suppressAccessibilityShortcutClick.current = true
      window.setTimeout(() => { suppressAccessibilityShortcutClick.current = false }, 250)
    }
    accessibilityShortcutDrag.current = undefined
  }

  function moveAccessibilityShortcutWithKeyboard(event: React.KeyboardEvent<HTMLElement>) {
    const steps: Record<string, ShortcutPosition> = {
      ArrowLeft: { left: -32, top: 0 }, ArrowRight: { left: 32, top: 0 },
      ArrowUp: { left: 0, top: -32 }, ArrowDown: { left: 0, top: 32 },
    }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    setAccessibilityShortcutPosition(boundedShortcutPosition(
      (accessibilityShortcutPosition?.left ?? rect.left) + step.left,
      (accessibilityShortcutPosition?.top ?? rect.top) + step.top,
    ))
  }

  useEffect(() => () => {
    if (pendingUrl) URL.revokeObjectURL(pendingUrl)
  }, [pendingUrl])

  useEffect(() => {
    if (!key) return
    let active = true
    listVaultSummaries(key).then((items) => { if (active) setRecords(items) }).catch(() => { if (active) tell(t.storageFailed) })
    return () => { active = false }
  }, [key, tell, t.storageFailed])

  useEffect(() => {
    if (!key || !openedRecord?.id) return
    let active = true
    readVaultImage(openedRecord.id, key).then(({ blob, metadata }) => {
      if (active) setOpenedRecord({ id: openedRecord.id, blob, metadata })
    }).catch((error) => {
      if (active) {
        setOpenedRecord(undefined)
        tell(describeError(error, t))
      }
    })
    return () => { active = false }
    // Only load when selecting an ID; reloading on the blob update would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openedRecord?.id, key])

  useEffect(() => {
    if (vaultState !== 'open') return
    return watchVaultSession({
      onLock: () => lockVault(true),
      isFilePickerOpen: () => imagePickerOpen.current,
    })
  }, [vaultState, lockVault])

  useEffect(() => {
    if (vaultState !== 'open' || !accessibility.shakeToLock) return
    const detectShake = createShakeDetector(() => lockVault())
    const onMotion = (event: DeviceMotionEvent) => detectShake({ acceleration: event.acceleration })
    window.addEventListener('devicemotion', onMotion, { passive: true })
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [accessibility.shakeToLock, lockVault, vaultState])

  useEffect(() => {
    const onUpdate = () => setUpdateReady(true)
    window.addEventListener('next-bouklye:update-ready', onUpdate)
    return () => window.removeEventListener('next-bouklye:update-ready', onUpdate)
  }, [])

  const nav = useMemo(() => [
    { id: 'home' as const, label: t.navHome, icon: 'home' },
    { id: 'guide' as const, label: t.navGuide, icon: 'guide' },
    { id: 'vault' as const, label: t.navVault, icon: 'vault' },
    { id: 'safety' as const, label: t.navSafety, icon: 'privacy' },
  ], [t.navGuide, t.navHome, t.navSafety, t.navVault])
  const themedRoute = screen === 'home' || screen === 'guide' || screen === 'vault' || screen === 'safety'

  function navigateTo(next: Screen, intent: 'backup' | 'restore' | null = null) {
    setVaultIntent(intent)
    if (next === screen) return
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
    setScreen(next)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  function startVaultAction(intent: 'backup' | 'restore') {
    setVaultChoiceOpen(false)
    navigateTo('vault', intent)
    window.requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }))
  }

  function changeLanguage(next: Language) {
    if (next === language) return
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
    setLanguage(next)
  }

  async function toggleShakeToLock() {
    if (accessibility.shakeToLock) {
      setAccessibility((previous) => ({ ...previous, shakeToLock: false }))
      tell(t.shakeDisabled)
      return
    }

    if (!secureContext) {
      tell(t.shakeUnavailable)
      return
    }
    const motionApi = (window as Window & {
      DeviceMotionEvent?: typeof DeviceMotionEvent & { requestPermission?: () => Promise<PermissionState> }
    }).DeviceMotionEvent
    if (!motionApi) {
      tell(t.shakeUnavailable)
      return
    }
    if (motionApi.requestPermission) {
      try {
        if (await motionApi.requestPermission() !== 'granted') {
          tell(t.shakeDenied)
          return
        }
      } catch {
        tell(t.shakeDenied)
        return
      }
    }
    setAccessibility((previous) => ({ ...previous, shakeToLock: true }))
    tell(t.shakeEnabled)
  }

  function closeImagePicker() {
    imagePickerOpen.current = false
    if (imagePickerResetTimer.current !== undefined) {
      window.clearTimeout(imagePickerResetTimer.current)
      imagePickerResetTimer.current = undefined
    }
  }

  async function createVault(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!secureContext) return tell(t.secureContextRequired)
    if (creatingPassword.length < 12) return tell(t.passphraseMin)
    if (creatingPassword !== confirmPassword) return tell(t.passphraseMismatch)
    setBusy(true)
    try {
      const created = await createVaultSettings(creatingPassword)
      await saveVaultSettings(created.settings)
      setKey(created.key)
      setSettings(created.settings)
      setVaultState('open')
      setCreatingPassword('')
      setConfirmPassword('')
      tell(t.unlocked)
    } catch (error) {
      tell(describeError(error, t))
    } finally {
      setBusy(false)
    }
  }

  async function unlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!secureContext) return tell(t.secureContextRequired)
    if (!settings) return tell(t.errorGeneric)
    setBusy(true)
    try {
      setKey(await unlockVault(unlockPassword, settings))
      setVaultState('open')
      setUnlockPassword('')
      tell(t.unlocked)
    } catch {
      tell(t.passphraseIncorrect)
    } finally {
      setBusy(false)
    }
  }

  async function chooseImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    closeImagePicker()
    event.currentTarget.value = ''
    if (!file) return
    try {
      validateImageFile(file)
      if (!(await validateImageSignature(file))) throw new Error('image_type_invalid')
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      try { validateImageDimensions(bitmap.width, bitmap.height) } finally { bitmap.close() }
      setPendingUrl(URL.createObjectURL(file))
      setPendingFile(file)
    } catch (error) {
      tell(describeError(error, t))
    }
  }

  function startImagePicker() {
    if (imagePickerResetTimer.current !== undefined) window.clearTimeout(imagePickerResetTimer.current)
    imagePickerOpen.current = true
    imagePickerResetTimer.current = window.setTimeout(() => {
      imagePickerOpen.current = false
      imagePickerResetTimer.current = undefined
    }, VAULT_IDLE_TIMEOUT_MS)
  }

  async function savePendingImage() {
    if (!pendingFile || !key) return
    setBusy(true)
    try {
      const id = await createImageRecord(pendingFile, key)
      setPendingFile(undefined)
      setPendingUrl('')
      navigateTo('vault')
      setOpenedRecord({ id, blob: new Blob(), metadata: { name: pendingFile.name, mimeType: pendingFile.type as ImageMetadata['mimeType'], size: pendingFile.size, createdAt: '', sha256: '' } })
      tell(t.savedOriginal)
      setRecords(await listVaultSummaries(key))
    } catch (error) {
      tell(describeError(error, t))
    } finally {
      setBusy(false)
    }
  }

  async function openRecord(record: VaultSummary) {
    if (!key) return
    setOpenedRecord({ id: record.id, blob: new Blob(), metadata: record.metadata })
    navigateTo('vault')
  }

  async function removeRecord() {
    if (!openedRecord || !key || !window.confirm(t.deleteRecordConfirm)) return
    await deleteVaultRecord(openedRecord.id)
    setOpenedRecord(undefined)
    setRecords(await listVaultSummaries(key))
    tell(t.savedOriginal)
  }

  async function exportBackup() {
    setBusy(true)
    try {
      await exportFile(await exportVaultBackup(), 'next-bouklye-coffre.nbvault', t.nativeShareTitle)
    } catch (error) {
      tell(describeError(error, t))
    } finally {
      setBusy(false)
    }
  }

  async function uploadRemoteBackup(code: string): Promise<boolean> {
    if (!remoteBackupStorage) {
      tell(t.remoteBackupUnavailable)
      return false
    }
    setBusy(true)
    try {
      const encryptedArchive = await exportVaultBackup()
      await uploadEncryptedBackup(remoteBackupStorage, code, encryptedArchive)
      return true
    } catch (error) {
      tell(describeError(error, t))
      return false
    } finally {
      setBusy(false)
    }
  }

  async function applyRestoredBackup(file: File, password: string) {
    await restoreVaultBackup(file, password)
    const restoredSettings = await getVaultSettings()
    if (!restoredSettings) throw new Error('backup_invalid')
    const restoredKey = await unlockVault(password, restoredSettings)
    setSettings(restoredSettings)
    setKey(restoredKey)
    setVaultState('open')
    setOpenedRecord(undefined)
    setRestorePassword('')
    setRestoreFile(undefined)
    setRemoteRestoreCode('')
    setRecords(await listVaultSummaries(restoredKey))
    tell(t.restoreDone)
  }

  async function restoreBackup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!restoreFile || !restorePassword) return
    if (settings && !window.confirm(t.restoreConfirm)) return
    setBusy(true)
    try {
      await applyRestoredBackup(restoreFile, restorePassword)
    } catch (error) {
      tell(describeError(error, t))
    } finally {
      setBusy(false)
    }
  }

  async function restoreRemoteBackup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!remoteBackupStorage || !remoteRestoreCode.trim() || !restorePassword) return
    if (settings && !window.confirm(t.restoreConfirm)) return
    setBusy(true)
    try {
      const encryptedArchive = await downloadEncryptedBackup(remoteBackupStorage, remoteRestoreCode)
      const file = new File([encryptedArchive], 'next-bouklye-coffre.nbvault', { type: encryptedArchive.type })
      await applyRestoredBackup(file, restorePassword)
    } catch (error) {
      tell(describeError(error, t))
    } finally {
      setBusy(false)
    }
  }

  async function removeVault() {
    if (!window.confirm(t.deleteVaultConfirm)) return
    await deleteEntireVault()
    setKey(undefined)
    setSettings(undefined)
    setOpenedRecord(undefined)
    setPendingFile(undefined)
    setPendingUrl('')
    setRecords([])
    setVaultState('new')
    navigateTo('vault')
    tell(t.vaultDeleted)
  }

  async function activateUpdate() {
    window.dispatchEvent(new Event('next-bouklye:activate-update'))
  }

  const speakCurrentPage = useCallback(() => {
    if (typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
      tell(t.speechUnavailable)
      return
    }
    const synthesis = window.speechSynthesis
    const availableVoices = synthesis.getVoices()
    const voice = findSpeechVoice(availableVoices.length ? availableVoices : speechVoices, language)
    if (!voice) {
      setSpeechInstallerStatus('prompt')
      setSpeechModalOpen(true)
      return
    }
    const mainContent = document.getElementById('main-content')
    const pageText = (mainContent?.innerText ?? mainContent?.textContent ?? '').trim()
    if (!pageText) return
    synthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(pageText)
    utterance.lang = voice.lang
    utterance.voice = voice
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = (event) => {
      setIsSpeaking(false)
      if (event.error === 'canceled' || event.error === 'interrupted') return
      tell(t.speechUnavailable)
    }
    setIsSpeaking(true)
    synthesis.speak(utterance)
  }, [language, speechVoices, t, tell])

  const checkSpeechVoice = useCallback(() => {
    const voices = window.speechSynthesis?.getVoices() ?? []
    if (voices.length) setSpeechVoices(voices)
    return Boolean(findSpeechVoice(voices.length ? voices : speechVoices, language))
  }, [language, speechVoices])

  const openSpeechInstaller = useCallback(async () => {
    setSpeechInstallerStatus('opening')
    try {
      await openAndroidTtsInstaller()
      let foundVoice = checkSpeechVoice()
      for (let attempt = 0; !foundVoice && attempt < 6; attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 350))
        foundVoice = checkSpeechVoice()
      }
      setSpeechInstallerStatus(foundVoice ? 'ready' : 'unavailable')
    } catch {
      setSpeechInstallerStatus('error')
    }
  }, [checkSpeechVoice])

  const retrySpeechVoiceCheck = useCallback(() => {
    setSpeechInstallerStatus(checkSpeechVoice() ? 'ready' : 'unavailable')
  }, [checkSpeechVoice])

  const closeSpeechModal = useCallback(() => setSpeechModalOpen(false), [])

  const useFrenchForSpeech = useCallback(() => {
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
    setSpeechModalOpen(false)
    setLanguage('fr')
  }, [])

  const listenAfterInstallingVoice = useCallback(() => {
    setSpeechModalOpen(false)
    speakCurrentPage()
  }, [speakCurrentPage])

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
  }, [])

  useEffect(() => {
    function handleTripleTap(event: PointerEvent) {
      if ((event.pointerType !== 'touch' && event.pointerType !== 'pen') || !event.isPrimary || event.button !== 0) return
      const target = event.target
      if (!(target instanceof Element) || target.closest('button, a, input, textarea, select, summary, [role="button"], [contenteditable="true"]')) {
        tripleTapSequence.current.count = 0
        return
      }

      const sequence = tripleTapSequence.current
      const now = performance.now()
      const sameArea = Math.hypot(event.clientX - sequence.lastX, event.clientY - sequence.lastY) <= 64
      if (now - sequence.lastAt > 750 || !sameArea) sequence.count = 0
      sequence.count += 1
      sequence.lastAt = now
      sequence.lastX = event.clientX
      sequence.lastY = event.clientY

      if (sequence.count < 3) return
      sequence.count = 0
      event.preventDefault()
      if (isSpeaking) stopSpeaking()
      else speakCurrentPage()
    }

    document.addEventListener('pointerup', handleTripleTap, true)
    return () => document.removeEventListener('pointerup', handleTripleTap, true)
  }, [isSpeaking, language, screen, speechVoices, speakCurrentPage, stopSpeaking])

  useEffect(() => {
    function handleTripleSpace(event: KeyboardEvent) {
      const isSpace = event.code === 'Space' || event.key === ' '
      if (!isSpace) {
        if (!event.repeat) tripleSpaceSequence.current.count = 0
        return
      }
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

      const target = event.target
      if (target instanceof Element && target.closest('button, a, input, textarea, select, summary, [role="button"], [contenteditable="true"]')) {
        tripleSpaceSequence.current.count = 0
        return
      }

      const sequence = tripleSpaceSequence.current
      const now = performance.now()
      if (now - sequence.lastAt > 750) {
        sequence.count = 0
        sequence.scrollTop = window.scrollY
      }
      sequence.count += 1
      sequence.lastAt = now

      if (sequence.count < 3) return
      event.preventDefault()
      sequence.count = 0
      window.scrollTo({ top: sequence.scrollTop, left: window.scrollX, behavior: 'instant' })
      if (isSpeaking) stopSpeaking()
      else speakCurrentPage()
    }

    document.addEventListener('keydown', handleTripleSpace, true)
    return () => document.removeEventListener('keydown', handleTripleSpace, true)
  }, [isSpeaking, language, screen, speechVoices, speakCurrentPage, stopSpeaking])

  const shortcutLeft = accessibilityShortcutPosition?.left ?? 18
  const shortcutTop = accessibilityShortcutPosition?.top ?? 12
  const panelAbove = shortcutTop - 24
  const panelBelow = window.innerHeight - (shortcutTop + 56 + 24)
  const panelOpenUp = panelAbove > panelBelow
  const panelMaxHeight = Math.max(120, Math.min(600, panelOpenUp ? panelAbove : panelBelow))

  const appClasses = [
    'app-shell', isNativeApp() ? 'native-app' : '', themedRoute ? 'themed-route' : '',
    screen === 'home' ? 'home-route' : '', screen === 'guide' ? 'guide-route' : '',
    screen === 'vault' ? 'vault-route' : '', screen === 'safety' ? 'safety-route' : '',
    `text-${accessibility.textSize}`, accessibility.highContrast ? 'high-contrast' : '',
    `dock-${accessibility.dockPosition}`,
  ].filter(Boolean).join(' ')

  return (
    <div className={appClasses}>
      <a className="skip-link" href="#main-content">{t.skipLink}</a>
      <header className={`topbar ${themedRoute ? 'topbar-home' : ''}`}>
        {!themedRoute && (
          <button className="brand-button" onClick={() => navigateTo('home')} type="button" aria-label={`NEXT_BOUKLYE, ${t.navHome}`}>
            <BrandMark />
            <span><strong>NEXT_BOUKLYE</strong><small>{t.brandLine}</small></span>
          </button>
        )}
        <div className="topbar-actions">
          <span className="local-indicator"><span aria-hidden="true" className="status-dot" />{t.online}</span>
          <div className="language-switch" role="group" aria-label={t.language}>
            <button aria-label={t.langFr} aria-pressed={language === 'fr'} className={language === 'fr' ? 'is-selected' : ''} onClick={() => changeLanguage('fr')} type="button">FR</button>
            <button aria-label={t.langHt} aria-pressed={language === 'ht'} className={language === 'ht' ? 'is-selected' : ''} onClick={() => changeLanguage('ht')} type="button">HT</button>
          </div>
        </div>
        <details className={`accessibility-menu ${shortcutLeft > window.innerWidth / 2 ? 'panel-align-right' : ''} ${panelOpenUp ? 'panel-open-up' : ''}`} ref={accessibilityMenuRef} style={{ ...accessibilityShortcutPosition, '--accessibility-panel-max-height': `${panelMaxHeight}px` } as React.CSSProperties}>
          <summary
            aria-describedby="accessibility-shortcut-move-hint"
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
            aria-label={t.accessibility}
            onClickCapture={(event) => {
              if (!suppressAccessibilityShortcutClick.current) return
              event.preventDefault()
              event.stopPropagation()
              suppressAccessibilityShortcutClick.current = false
            }}
            onKeyDown={moveAccessibilityShortcutWithKeyboard}
            onPointerCancel={finishAccessibilityShortcutDrag}
            onPointerDown={startAccessibilityShortcutDrag}
            onPointerMove={moveAccessibilityShortcut}
            onPointerUp={finishAccessibilityShortcutDrag}
            title={t.accessibility}
          ><img alt="" className="accessibility-icon" draggable={false} src="/assets/icons/accessibility.webp" /></summary>
          <div className="accessibility-panel" aria-labelledby="accessibility-panel-title" role="region">
            <div className="accessibility-panel-heading"><h2 id="accessibility-panel-title">{t.accessibility}</h2><button aria-label={t.accessibilityClose} className="accessibility-close" onClick={() => { accessibilityMenuRef.current!.open = false; accessibilityMenuRef.current!.querySelector('summary')?.focus() }} type="button">×</button></div>
            <p className="sr-only" id="accessibility-shortcut-move-hint">{t.accessibilityShortcutHint}</p>
            <div className="accessibility-controls">
              <div aria-label={t.textSize} className="accessibility-control-set" role="group">
                {(['normal', 'large', 'largest'] as const).map((size, index) => <button aria-label={[t.textNormal, t.textLarge, t.textLargest][index]} aria-pressed={accessibility.textSize === size} className={`accessibility-icon-button text-size-${size}`} key={size} onClick={() => setAccessibility((previous) => ({ ...previous, textSize: size }))} title={[t.textNormal, t.textLarge, t.textLargest][index]} type="button"><span aria-hidden="true">A{index ? '+'.repeat(index) : ''}</span><small>{[t.textNormal, t.textLarge, t.textLargest][index]}</small></button>)}
              </div>
              <button aria-label={accessibility.highContrast ? t.contrastOn : t.contrastOff} aria-pressed={accessibility.highContrast} className="accessibility-icon-button" onClick={() => setAccessibility((previous) => ({ ...previous, highContrast: !previous.highContrast }))} title={accessibility.highContrast ? t.contrastOn : t.contrastOff} type="button"><AccessibilityIcon name="contrast" /><small>{language === 'fr' ? 'Contraste' : 'Kontras'}</small></button>
              <div aria-label={t.navPosition} className="accessibility-control-set" role="group">
                <button aria-label={t.navTop} aria-pressed={accessibility.dockPosition === 'top'} className="accessibility-icon-button" onClick={() => setAccessibility((previous) => ({ ...previous, dockPosition: 'top' }))} title={t.navTop} type="button"><AccessibilityIcon name="up" /><small>{language === 'fr' ? 'Haut' : 'Anwo'}</small></button>
                <button aria-label={t.navBottom} aria-pressed={accessibility.dockPosition === 'bottom'} className="accessibility-icon-button" onClick={() => setAccessibility((previous) => ({ ...previous, dockPosition: 'bottom' }))} title={t.navBottom} type="button"><AccessibilityIcon name="down" /><small>{language === 'fr' ? 'Bas' : 'Anba'}</small></button>
              </div>
            {vaultState === 'open' && <>
              <button aria-describedby="shake-lock-note" aria-label={accessibility.shakeToLock ? t.shakeLockOff : t.shakeLockOn} aria-pressed={accessibility.shakeToLock} className="accessibility-icon-button" onClick={toggleShakeToLock} title={accessibility.shakeToLock ? t.shakeLockOff : t.shakeLockOn} type="button"><AccessibilityIcon name="shake" /><small>{language === 'fr' ? 'Verrou' : 'Fèmen'}</small></button>
              <p className="sr-only" id="shake-lock-note">{t.shakeLockNote}</p>
            </>}
              <button aria-describedby={screen === 'vault' && vaultState === 'open' ? 'speech-privacy-note' : undefined} aria-label={isSpeaking ? t.stopReading : t.readPage} aria-pressed={isSpeaking} className="accessibility-icon-button" onClick={isSpeaking ? stopSpeaking : speakCurrentPage} title={isSpeaking ? t.stopReading : t.readPage} type="button"><AccessibilityIcon name={isSpeaking ? 'stop' : 'speaker'} /><small>{isSpeaking ? (language === 'fr' ? 'Stop' : 'Sispann') : (language === 'fr' ? 'Écouter' : 'Koute')}</small></button>
            </div>
            <p className="sr-only">{t.tripleTapReadNote}</p>
            {screen === 'vault' && vaultState === 'open' && <p className="sr-only" id="speech-privacy-note">{t.speechPrivacyNote}</p>}
            <p className="sr-only">{t.accessibilityNote}</p>
          </div>
        </details>
      </header>
      {updateReady && <div className="update-bar" role="status"><span>{t.update}</span><button onClick={activateUpdate} type="button">{t.updateNow}</button></div>}
      <div className="workspace">
        <aside className="sidebar" aria-label={t.brandLine}>
          <div className="sidebar-label">{t.menu}</div>
          <nav aria-label={t.navigation}>
            {nav.map((item) => <button aria-current={screen === item.id ? 'page' : undefined} className={`nav-item ${screen === item.id ? 'active' : ''}`} key={item.id} onClick={() => navigateTo(item.id)} type="button"><span aria-hidden="true" className="nav-icon"><img alt="" src={`/assets/icons/${item.icon}.webp`} /></span>{item.label}</button>)}
          </nav>
          <div className="sidebar-bottom">
            <div className="offline-card"><span className="offline-symbol" aria-hidden="true">⌁</span><strong>{t.offline}</strong><small>{t.afterFirstLoad}</small></div>
          </div>
        </aside>
        <main id="main-content" tabIndex={-1} className={`main-content ${screen === 'home' ? 'home-main' : ''}`}>
          {notice && <div className="toast" role="status" aria-live="polite"><span aria-hidden="true">✓</span>{notice}<button aria-label={t.cancel} onClick={() => setNotice('')} type="button">×</button></div>}
          {screen === 'home' && <HomeScreen t={t} onNavigate={navigateTo} onStartBackup={() => setVaultChoiceOpen(true)} />}
          {screen === 'guide' && <GuideScreen onNavigate={navigateTo} t={t} />}
          {screen === 'safety' && <SafetyScreen t={t} />}
          {screen === 'vault' && (
            <VaultScreen
              busy={busy}
              confirmPassword={confirmPassword}
              creatingPassword={creatingPassword}
              keyReady={Boolean(key)}
              onCreate={createVault}
              onDeleteRecord={removeRecord}
              onDeleteVault={removeVault}
              onExport={exportBackup}
              onImageChoose={chooseImage}
              onImagePickerOpen={startImagePicker}
              onImagePickerCancel={closeImagePicker}
              onImageSave={savePendingImage}
              onLock={lockVault}
              onOpenRecord={openRecord}
              onPasswordChange={setCreatingPassword}
              onConfirmPasswordChange={setConfirmPassword}
              onCancelPending={() => { setPendingFile(undefined); setPendingUrl('') }}
              onRestore={restoreBackup}
              onRemoteRestore={restoreRemoteBackup}
              onRemoteRestoreCodeChange={setRemoteRestoreCode}
              onRemoteUpload={uploadRemoteBackup}
              onRestoreFileChange={(file) => setRestoreFile(file)}
              onRestorePasswordChange={setRestorePassword}
              onUnlock={unlock}
              openedRecord={openedRecord}
              pendingFile={pendingFile}
              pendingUrl={pendingUrl}
              records={records}
              vaultIntent={vaultIntent}
              restoreFile={restoreFile}
              restorePassword={restorePassword}
              remoteBackupConfigured={Boolean(remoteBackupStorage)}
              remoteRestoreCode={remoteRestoreCode}
              t={t}
              vaultState={vaultState}
              unlockPassword={unlockPassword}
              onUnlockPasswordChange={setUnlockPassword}
              onMessage={tell}
            />
          )}
          <footer className="app-footer">
            <span>{t.safetyBanner}</span>
            <span>·</span>
            <span>{t.emergencyNotice}</span>
          </footer>
        </main>
      </div>
      <VaultEntryModal
        open={vaultChoiceOpen}
        title={t.vaultChoiceTitle}
        description={t.vaultChoiceDescription}
        backupTitle={t.vaultChoiceBackupTitle}
        backupDescription={t.vaultChoiceBackupDescription}
        recoverTitle={t.vaultChoiceRecoverTitle}
        recoverDescription={t.vaultChoiceRecoverDescription}
        closeLabel={t.vaultChoiceClose}
        onClose={() => setVaultChoiceOpen(false)}
        onBackup={() => startVaultAction('backup')}
        onRecover={() => startVaultAction('restore')}
      />
      <SpeechLanguageModal
        open={speechModalOpen}
        isAndroid={isAndroidTtsInstallerAvailable()}
        status={speechInstallerStatus}
        kicker={t.speechModalKicker}
        title={t.speechModalTitle}
        body={isAndroidTtsInstallerAvailable() ? t.speechModalAndroidBody : t.speechModalWebBody}
        afterFrenchHint={t.speechModalFrenchHint}
        notStartedLabel={t.speechModalNotStarted}
        installLabel={t.speechModalInstall}
        retryLabel={t.speechModalRetry}
        closeLabel={t.speechModalClose}
        openingLabel={t.speechModalOpening}
        readyLabel={t.speechModalReady}
        listenLabel={t.speechModalListen}
        unavailableLabel={t.speechModalUnavailable}
        errorLabel={t.speechModalError}
        useFrenchLabel={t.speechUseFrench}
        onClose={closeSpeechModal}
        onInstall={openSpeechInstaller}
        onRetry={retrySpeechVoiceCheck}
        onListen={listenAfterInstallingVoice}
        onUseFrench={useFrenchForSpeech}
      />
    </div>
  )
}

interface HomeProps { t: typeof copy.fr; onNavigate: (screen: Screen) => void; onStartBackup: () => void }
function HomeScreen({ t, onNavigate, onStartBackup }: HomeProps) {
  return (
    <div className="home-page">
      <section className="hero-panel">
        <div className="hero-content">
          <h1>{t.heroTitle.split('\n').map((line) => <span key={line}>{line}</span>)}</h1>
          <p>{t.heroIntro}</p>
        </div>
        <div className="hero-art" aria-hidden="true"><img alt="" className="hero-illustration" src="/assets/illustrations/hero-safety.webp" /></div>
      </section>

      <section className="privacy-strip" aria-label={t.localOnly}>
        <img alt="" className="privacy-icon" src="/assets/icons/lock.webp" />
        <strong>{t.localOnly}</strong>
      </section>

      <section className="feature-section">
        <div className="feature-grid">
          <FeatureCard title={t.featureGuide} icon="guide" onClick={() => onNavigate('guide')} />
          <FeatureCard title={t.featureEvidence} icon="vault" onClick={() => onNavigate('vault')} />
          <FeatureCard title={t.featureBackup} icon="backup" onClick={onStartBackup} />
          <FeatureCard title={t.featurePrivacy} icon="emergency" onClick={() => onNavigate('safety')} />
        </div>
      </section>
      <a className="home-whatsapp-cta" href="https://wa.me/50947331212?text=Bonjour" rel="noopener noreferrer" target="_blank">
        <img alt="" src="/assets/icons/whatsapp.webp" />
        <span>{t.whatsappLink}</span>
        <span aria-hidden="true" className="home-whatsapp-arrow">↗</span>
      </a>
    </div>
  )
}

function FeatureCard({ title, icon, onClick }: { title: string; icon: string; onClick: () => void }) {
  return <button className="feature-card" onClick={onClick} type="button"><img alt="" className="feature-icon" src={`/assets/icons/${icon}.webp`} /><strong>{title}</strong></button>
}

function GuideScreen({ t, onNavigate }: { t: typeof copy.fr; onNavigate: (screen: Screen) => void }) {
  const [selectedSituation, setSelectedSituation] = useState<string | null>(null)
  return (
    <div className="guide-page">
      <section className="guide-hero">
        <div className="guide-hero-copy">
          <span className="guide-eyebrow">{t.guideEyebrow}</span>
          <h1>{t.guideTitle}</h1>
          <p>{t.guideIntro}</p>
        </div>
      </section>
      <section className="guide-emergency" aria-labelledby="guide-emergency-title">
        <div><h2 id="guide-emergency-title">{t.guideEmergencyTitle}</h2><p>{t.guideEmergencyBody}</p></div>
        <button className="guide-emergency-action" onClick={() => onNavigate('safety')} type="button">{t.guideEmergencyAction}</button>
      </section>
      <section aria-labelledby="guide-question-title" className="guide-section">
        <header className="guide-section-heading"><h2 id="guide-question-title">{t.guideQuestion}</h2></header>
        <div className="guide-groups">
          {t.guideGroups.map((group) => (
            <section aria-labelledby={`guide-group-${group.id}`} className="guide-group" key={group.id}>
              <h3 id={`guide-group-${group.id}`}>{group.title}</h3>
              <div className="guide-situation-list">
                {group.items.map((item) => (
                  <div className="guide-situation-option" key={item.id}>
                    <button aria-controls={selectedSituation === item.id ? `guide-detail-${item.id}` : undefined} aria-expanded={selectedSituation === item.id} className="guide-situation" onClick={() => setSelectedSituation(selectedSituation === item.id ? null : item.id)} type="button">
                      <span><strong>{item.title}</strong><small>{item.description}</small></span><span aria-hidden="true" className="guide-situation-arrow">›</span>
                    </button>
                    {selectedSituation === item.id && <GuideSituationDetail id={`guide-detail-${item.id}`} item={item} onNavigate={onNavigate} t={t} />}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="review-note"><span aria-hidden="true">i</span>{t.guideReview}</p>
      </section>
    </div>
  )
}

function GuideSituationDetail({ id, item, t, onNavigate }: { id: string; item: { id: string; title: string; advice: string }; t: typeof copy.fr; onNavigate: (screen: Screen) => void }) {
  return <section aria-live="polite" aria-labelledby={`${id}-title`} className="guide-situation-detail" id={id}>
    <h4 id={`${id}-title`}>{item.title}</h4>{item.id === 'other' ? <p>{item.advice}</p> : <ul>{item.advice.split('|').map((action) => <li key={action}>{action}</li>)}</ul>}
    {item.id === 'other' ? <><p className="guide-chatbot-note">{t.guideChatbotNote}</p><a className="guide-detail-action" href="https://wa.me/50947331212?text=Bonjour" rel="noopener noreferrer" target="_blank">{t.guideChatbotAction}<span aria-hidden="true">↗</span></a></> : <button className="guide-detail-action" onClick={() => onNavigate('safety')} type="button">{t.guideHelpAction}<span aria-hidden="true">›</span></button>}
  </section>
}

function SafetyScreen({ t }: { t: typeof copy.fr }) {
  const cardIcons = ['privacy', 'lock', 'mask', 'vault']
  const callHrefs = ['tel:114', 'tel:116', 'tel:*322', 'tel:+50947308333']
  return (
    <div className="safety-page">
      <section className="safety-hero">
        <div className="safety-hero-copy"><span className="safety-eyebrow">{t.navSafety}</span><h1>{t.securityTitle}</h1><p>{t.securityIntro}</p></div>
        <div aria-hidden="true" className="safety-hero-art"><img alt="" src="/assets/illustrations/hero-privacy.webp" /></div>
      </section>
      <section aria-labelledby="help-resources-title" className="help-resources">
        <div className="help-resources-heading"><span className="safety-eyebrow">{t.helpResourcesEyebrow}</span><h2 id="help-resources-title">{t.helpResourcesTitle}</h2><p>{t.helpResourcesIntro}</p></div>
        <div className="help-resource-grid">
          {t.helpResources.slice(0, 2).map((resource, index) => {
            return <article className="help-resource-card" key={resource[0]}>
              <div className="help-resource-copy"><h3>{resource[0]}</h3><p>{resource[1]}</p>{resource[4] && <a className="help-secondary-call" href="tel:+50938381111" aria-label={`${t.secondaryCall} ${resource[4]}`}><span>{t.secondaryCall}</span><span className="help-secondary-call-number">{resource[4]}</span></a>}</div>
              <div className="help-resource-actions">
                <strong>{resource[2]}</strong>
                <div className="help-call-stack">
                  <a className="help-call-button" href={callHrefs[index]} aria-label={`${resource[3]} ${resource[2]}`}><span aria-hidden="true">↗</span>{resource[3]}</a>
                </div>
              </div>
            </article>
          })}
        </div>
        <section aria-labelledby="civic-info-title" className="help-civic-info">
          <div className="help-civic-info-copy">
            <h3 id="civic-info-title">{t.civicInfoTitle}</h3>
            <p>{t.civicInfoIntro}</p>
          </div>
          <div className="help-chatbot-block">
            <a className="help-chatbot-cta" href="https://wa.me/50947331212?text=Bonjour" rel="noopener noreferrer" target="_blank">
              <img alt="" src="/assets/icons/whatsapp.webp" />
              <strong>{t.whatsappLink}</strong>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
        <details className="help-category">
          <summary><img alt="" src="/assets/icons/support.webp" /><span>{t.supportCategory}</span></summary>
          <div className="help-category-body">
            <div className="help-resource-grid">
              {t.helpResources.slice(2).map((resource, index) => <article className="help-resource-card" key={resource[0]}>
                <div className="help-resource-copy"><h3>{resource[0]}</h3><p>{resource[1]}</p><span className="help-resource-number">{resource[2]}</span></div>
                <div className="help-resource-actions"><div className="help-call-stack"><a className="help-call-button" href={callHrefs[index + 2]} aria-label={`${resource[3]} ${resource[2]}`}><span aria-hidden="true">↗</span>{resource[3]}</a></div></div>
              </article>)}
            </div>
            <p className="help-resource-note">{t.supportAvailabilityNote}</p>
            <div className="help-links">
              <a href="mailto:sofa@sofahaiti.org">{t.sofaEmailLink}<span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </details>
        <details className="help-category">
          <summary><img alt="" src="/assets/icons/report.webp" /><span>{t.reportCategory}</span></summary>
          <div className="help-category-body help-links">
            <a href="https://opchaiti.com/plainte/formulaire" rel="noopener noreferrer" target="_blank">{t.opcLink}<span aria-hidden="true">↗</span></a>
            <a href="https://dcpj.gouv.ht/services/" rel="noopener noreferrer" target="_blank">{t.dcpjLink}<span aria-hidden="true">↗</span></a>
            <a href="https://complaints.ohchr.org/" rel="noopener noreferrer" target="_blank">{t.ohchrLink}<span aria-hidden="true">↗</span></a>
          </div>
        </details>
        <details className="help-category">
          <summary><img alt="" src="/assets/icons/work.webp" /><span>{t.workCategory}</span></summary>
          <div className="help-category-body help-links">
            <p className="help-resource-note">{t.workMastNote}</p>
            <a href="tel:+50929400928">{t.workMastCall}<span aria-hidden="true">↗</span></a>
            <a href="tel:+50929157272">{t.workEmploymentCall}<span aria-hidden="true">↗</span></a>
            <a href="tel:+50955380707">{t.workEmploymentAltCall}<span aria-hidden="true">↗</span></a>
            <a href="https://servicepublicdelemploi.ht/contact" rel="noopener noreferrer" target="_blank">{t.workEmploymentLink}<span aria-hidden="true">↗</span></a>
            <a href="https://natlex.ilo.org/dyn/natlex2/natlex2/files/download/135/HTI-135.pdf" rel="noopener noreferrer" target="_blank">{t.workCodeLink}<span aria-hidden="true">↗</span></a>
            <p className="help-resource-note">{t.workCodeNote}</p>
          </div>
        </details>
        <details className="help-category help-sources">
          <summary><span>{t.sourceCategory}</span></summary>
          <div className="help-category-body">
            <p className="help-resource-note">{t.sourceCategoryNote}</p>
            <a href="https://mae.gouv.ht/services/numeros-durgence" rel="noopener noreferrer" target="_blank">{t.sourceEmergency}</a>
            <a href="https://haiti.unfpa.org/fr/news/briser-le-silence-et-lisolement-au-c%C5%93ur-de-la-crise-humanitaire-en-ha%C3%AFti" rel="noopener noreferrer" target="_blank">{t.sourceKayFanm}</a>
            <a href="https://sofahaiti.org/" rel="noopener noreferrer" target="_blank">{t.sourceSofa}</a>
            <a href="https://opchaiti.com/" rel="noopener noreferrer" target="_blank">{t.sourceOpc}</a>
            <a href="https://www.servicespublics.gouv.ht/site/rsmo/MAST" rel="noopener noreferrer" target="_blank">{t.sourceMast}</a>
            <a href="https://servicepublicdelemploi.ht/contact" rel="noopener noreferrer" target="_blank">{t.sourceEmployment}</a>
            <a href="https://natlex.ilo.org/dyn/natlex2/natlex2/files/download/135/HTI-135.pdf" rel="noopener noreferrer" target="_blank">{t.sourceLaborCode}</a>
          </div>
        </details>
      </section>
      <section aria-labelledby="security-tips-title" className="safety-grid">
        <h2 id="security-tips-title">{t.securityTipsTitle}</h2>
        {t.securityPoints.map((point, index) => (
          <details className="safety-card" key={point}>
            <summary>
              <span aria-hidden="true" className="safety-card-icon"><img alt="" src={`/assets/icons/${cardIcons[index]}.webp`} /></span>
              <span className="safety-card-title">{t.securityCardTitles[index]}</span>
            </summary>
            <p>{point}</p>
          </details>
        ))}
      </section>
    </div>
  )
}

interface VaultProps {
  t: typeof copy.fr
  vaultState: VaultState
  busy: boolean
  creatingPassword: string
  confirmPassword: string
  unlockPassword: string
  restorePassword: string
  restoreFile?: File
  remoteRestoreCode: string
  remoteBackupConfigured: boolean
  pendingFile?: File
  pendingUrl: string
  records: VaultSummary[]
  vaultIntent: 'backup' | 'restore' | null
  openedRecord?: OpenedRecord
  keyReady: boolean
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onCancelPending: () => void
  onUnlockPasswordChange: (value: string) => void
  onRestorePasswordChange: (value: string) => void
  onRestoreFileChange: (file?: File) => void
  onCreate: (event: React.FormEvent<HTMLFormElement>) => void
  onUnlock: (event: React.FormEvent<HTMLFormElement>) => void
  onImageChoose: (event: React.ChangeEvent<HTMLInputElement>) => void
  onImagePickerOpen: () => void
  onImagePickerCancel: () => void
  onImageSave: () => void
  onOpenRecord: (record: VaultSummary) => void
  onDeleteRecord: () => void
  onExport: () => void
  onRestore: (event: React.FormEvent<HTMLFormElement>) => void
  onRemoteRestore: (event: React.FormEvent<HTMLFormElement>) => void
  onRemoteRestoreCodeChange: (value: string) => void
  onRemoteUpload: (code: string) => Promise<boolean>
  onLock: () => void
  onDeleteVault: () => void
  onMessage: (message: string) => void
}

function VaultScreen(props: VaultProps) {
  const { t, busy, pendingFile, pendingUrl, records, openedRecord, keyReady } = props
  const remoteRestoreRef = useRef<HTMLDetailsElement>(null)
  const fileRestoreRef = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (!keyReady) return
    if (props.vaultIntent === 'backup') {
      const backupPanel = document.getElementById('vault-backup-panel')
      backupPanel?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      backupPanel?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
    }
    if (props.vaultIntent === 'restore') {
      if (remoteRestoreRef.current) remoteRestoreRef.current.open = true
      if (fileRestoreRef.current) fileRestoreRef.current.open = true
      remoteRestoreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [keyReady, props.vaultIntent])
  return (
    <div className="vault-page">
      <section className="vault-hero">
        <div className="vault-hero-copy"><span className="vault-eyebrow">{t.privateAccess}</span><h1>{t.vaultTitle}</h1><p>{t.vaultIntro}</p></div>
        <div aria-hidden="true" className="vault-hero-art"><img alt="" src="/assets/illustrations/hero-vault.webp" /></div>
      </section>
      <section aria-label={t.localOnly} className="privacy-strip">
        <img alt="" className="privacy-icon" src="/assets/icons/lock.webp" />
        <strong>{t.localOnly}</strong>
      </section>
      {!keyReady ? <VaultAccess {...props} /> : (
        <div className="vault-content">
          <div className="vault-content-heading">{records.length > 0 && <h2>{t.recordsTitle}</h2>}<button className="vault-lock-button" onClick={props.onLock} type="button"><img alt="" src="/assets/icons/lock.webp" />{t.lock}</button></div>
          {pendingFile && <section className="pending-card"><img src={pendingUrl} alt={`${t.selectedImage}: ${pendingFile.name}`} /><div className="pending-info"><strong>{pendingFile.name}</strong><small>{formatBytes(pendingFile.size)} · {pendingFile.type.toUpperCase()}</small><div className="inline-actions"><button className="button button-primary" disabled={busy} onClick={props.onImageSave} type="button">{busy ? t.loading : t.encryptAndSave}</button><button className="button button-quiet" onClick={props.onCancelPending} type="button">{t.cancel}</button></div></div></section>}
          {records.length === 0 ? <section className="vault-empty-card"><img alt="" src="/assets/icons/vault.webp" /><p>{t.noRecords}</p><ProofFilePicker label={t.addProof} onCancel={props.onImagePickerCancel} onChoose={props.onImageChoose} onOpen={props.onImagePickerOpen} /></section> : <section className="vault-records-card"><ul className="record-list">{records.map((record) => <li key={record.id}><button className="record-button" onClick={() => props.onOpenRecord(record)} type="button"><span className="record-file-icon" aria-hidden="true">▧</span><span className="record-copy"><strong>{record.metadata.sha256 ? record.metadata.name : t.unreadableFile}</strong><small>{formatBytes(record.metadata.size)}{record.metadata.createdAt ? ` · ${new Date(record.metadata.createdAt).toLocaleDateString()}` : ''}</small></span><span className="record-arrow" aria-hidden="true">↗</span></button></li>)}</ul><ProofFilePicker className="vault-records-add" label={t.addProof} onCancel={props.onImagePickerCancel} onChoose={props.onImageChoose} onOpen={props.onImagePickerOpen} /></section>}
          {openedRecord?.blob.size ? <section className="panel selected-record"><div className="section-heading"><div><span className="eyebrow">{t.selectedRecord}</span><h2>{openedRecord.metadata.name}</h2></div><button className="button button-danger-quiet" onClick={props.onDeleteRecord} type="button">{t.deleteRecord}</button></div><p className="microcopy">{formatBytes(openedRecord.metadata.size)} · SHA-256&nbsp; <code>{openedRecord.metadata.sha256.slice(0, 16)}…</code></p><RedactionEditor key={openedRecord.id} filename={openedRecord.metadata.name} onMessage={props.onMessage} source={openedRecord.blob} t={t} /></section> : null}
          <details className="vault-restore-details remote-restore-details" open={props.vaultIntent === 'restore'} ref={remoteRestoreRef}><summary>{t.remoteRestoreTitle}</summary><RemoteRestoreForm {...props} /></details>
          <div id="vault-backup-panel"><RemoteBackupPanel busy={busy} configured={props.remoteBackupConfigured} onUpload={props.onRemoteUpload} t={t} /></div>
          <details className="vault-backup-details" open={props.vaultIntent === 'restore'} ref={fileRestoreRef}><summary>{t.backupTitle}</summary><BackupPanel {...props} /></details>
        </div>
      )}
    </div>
  )
}

function ProofFilePicker({ className = '', label, onCancel, onChoose, onOpen }: { className?: string; label: string; onCancel: () => void; onChoose: (event: React.ChangeEvent<HTMLInputElement>) => void; onOpen: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const input = inputRef.current
    input?.addEventListener('cancel', onCancel)
    return () => input?.removeEventListener('cancel', onCancel)
  }, [onCancel])
  return <label className={`vault-add-button ${className}`.trim()}>{label}<input ref={inputRef} accept="image/jpeg,image/png" aria-label={label} onChange={onChoose} onClick={onOpen} type="file" /></label>
}

function VaultAccess(props: VaultProps) {
  const { t, vaultState, busy, creatingPassword, confirmPassword, unlockPassword } = props
  return (
    <section className="vault-setup-card">
      <span aria-hidden="true" className="vault-setup-icon"><img alt="" src="/assets/icons/lock.webp" /></span>
      <div className="vault-setup-copy"><span className="vault-eyebrow">{vaultState === 'new' ? t.localSetup : t.privateAccess}</span><h2>{vaultState === 'new' ? t.createVault : vaultState === 'checking' ? t.loading : t.unlockVault}</h2><p id="vault-passphrase-guidance">{t.passphraseHint}</p></div>
      {vaultState === 'new' && <form className="form-stack vault-form" onSubmit={props.onCreate}><label>{t.passphrase}<input aria-describedby="vault-passphrase-guidance" autoComplete="off" minLength={12} name="vault-passphrase" onChange={(event) => props.onPasswordChange(event.target.value)} required type="password" value={creatingPassword} /></label><label>{t.confirmPassphrase}<input aria-describedby="vault-passphrase-guidance" autoComplete="off" minLength={12} name="vault-passphrase-confirm" onChange={(event) => props.onConfirmPasswordChange(event.target.value)} required type="password" value={confirmPassword} /></label><button className="vault-add-button" disabled={busy} type="submit">{busy ? t.loading : t.create}</button></form>}
      {vaultState === 'locked' && <form className="form-stack vault-form" onSubmit={props.onUnlock}><label>{t.passphrase}<input aria-describedby="vault-passphrase-guidance" autoComplete="current-password" name="vault-passphrase" onChange={(event) => props.onUnlockPasswordChange(event.target.value)} required type="password" value={unlockPassword} /></label><button className="vault-add-button" disabled={busy} type="submit">{busy ? t.loading : t.unlock}</button></form>}
      <details className="vault-restore-details remote-restore-details" open={props.vaultIntent === 'restore'}><summary>{t.remoteRestoreTitle}</summary><RemoteRestoreForm {...props} /></details>
      <details className="vault-restore-details" open={props.vaultIntent === 'restore'}><summary>{t.restoreBackup}</summary><RestorePanel {...props} /></details>
    </section>
  )
}

function RemoteRestoreForm(props: VaultProps) {
  const { t, busy, remoteRestoreCode, restorePassword, remoteBackupConfigured } = props
  return <><p className="muted">{t.remoteRestoreBody}</p>{!remoteBackupConfigured ? <p className="remote-backup-unavailable" role="status">{t.remoteBackupUnavailable}</p> : <form className="restore-form" onSubmit={props.onRemoteRestore}><label>{t.remoteRestoreCode}<input autoCapitalize="characters" autoComplete="off" onChange={(event) => props.onRemoteRestoreCodeChange(event.target.value)} required spellCheck={false} type="text" value={remoteRestoreCode} /></label><label>{t.remoteRestorePhrase}<input autoComplete="off" onChange={(event) => props.onRestorePasswordChange(event.target.value)} required type="password" value={restorePassword} /></label><button className="button button-primary" disabled={busy || !remoteRestoreCode.trim() || !restorePassword} type="submit">{busy ? t.loading : t.remoteRestore}</button></form>}</>
}

function BackupPanel(props: VaultProps) {
  const { t, busy } = props
  return <section className="panel backup-panel"><div className="section-heading"><div><span className="eyebrow">03 · {t.exportRestore}</span><h2>{t.backupTitle}</h2></div><span className="backup-icon" aria-hidden="true">⇧</span></div><p className="muted">{t.backupBody}</p><button className="button button-primary" disabled={busy} onClick={props.onExport} type="button">{busy ? t.loading : isNativeApp() ? t.saveOrShare : t.exportBackup}</button><RestorePanel {...props} /><button className="button button-danger-quiet delete-all" onClick={props.onDeleteVault} type="button">{t.deleteVault}</button></section>
}

function RestorePanel(props: VaultProps) {
  const { t, busy, restorePassword, restoreFile } = props
  return <form className="restore-form" onSubmit={props.onRestore}><h3>{t.restoreBackup}</h3><label>{t.backupFile}<input accept=".nbvault,application/vnd.next-bouklye.vault,application/octet-stream" onChange={(event) => props.onRestoreFileChange(event.currentTarget.files?.[0])} required type="file" /></label><label>{t.backupPassword}<input autoComplete="off" onChange={(event) => props.onRestorePasswordChange(event.target.value)} required type="password" value={restorePassword} /></label><button className="button button-secondary" disabled={busy || !restoreFile} type="submit">{busy ? t.loading : t.restore}</button></form>
}

export default App
