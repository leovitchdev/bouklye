// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { watchVaultSession } from './sessionLock'

describe('automatic vault locking', () => {
  afterEach(() => vi.useRealTimers())

  it('locks after inactivity and restarts the timer after user activity', () => {
    vi.useFakeTimers()
    const onLock = vi.fn()
    const stopWatching = watchVaultSession({ onLock, idleTimeoutMs: 100 })

    vi.advanceTimersByTime(90)
    expect(onLock).not.toHaveBeenCalled()
    document.dispatchEvent(new Event('pointerdown'))
    vi.advanceTimersByTime(90)
    expect(onLock).not.toHaveBeenCalled()
    vi.advanceTimersByTime(10)
    expect(onLock).toHaveBeenCalledTimes(1)
    stopWatching()
  })

  it('locks immediately when the page becomes hidden and only locks once', () => {
    vi.useFakeTimers()
    const original = Object.getOwnPropertyDescriptor(document, 'visibilityState')
    const onLock = vi.fn()
    const stopWatching = watchVaultSession({ onLock, idleTimeoutMs: 100 })

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
    document.dispatchEvent(new Event('visibilitychange'))
    expect(onLock).toHaveBeenCalledTimes(1)

    stopWatching()
    if (original) Object.defineProperty(document, 'visibilityState', original)
    else Reflect.deleteProperty(document, 'visibilityState')
  })

  it('keeps the page masked across picker handoffs, then resumes hidden-page locking after selection ends', () => {
    vi.useFakeTimers()
    const original = Object.getOwnPropertyDescriptor(document, 'visibilityState')
    const onLock = vi.fn()
    let pickerOpen = true
    const stopWatching = watchVaultSession({ onLock, isFilePickerOpen: () => pickerOpen, idleTimeoutMs: 100 })

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(onLock).not.toHaveBeenCalled()
    expect(document.documentElement.classList.contains('vault-picker-backgrounded')).toBe(true)

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(document.documentElement.classList.contains('vault-picker-backgrounded')).toBe(false)

    // Android can briefly foreground the app between Photos and DocumentsUI.
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(onLock).not.toHaveBeenCalled()
    expect(document.documentElement.classList.contains('vault-picker-backgrounded')).toBe(true)

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
    document.dispatchEvent(new Event('visibilitychange'))
    pickerOpen = false

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(onLock).toHaveBeenCalledTimes(1)

    stopWatching()
    if (original) Object.defineProperty(document, 'visibilityState', original)
    else Reflect.deleteProperty(document, 'visibilityState')
  })

  it('removes its timer and listeners when the watcher is stopped', () => {
    vi.useFakeTimers()
    const onLock = vi.fn()
    const stopWatching = watchVaultSession({ onLock, idleTimeoutMs: 100 })

    stopWatching()
    vi.advanceTimersByTime(100)
    document.dispatchEvent(new Event('pointerdown'))
    expect(onLock).not.toHaveBeenCalled()
  })
})
