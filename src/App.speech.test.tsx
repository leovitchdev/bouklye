// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { deleteEntireVault } from './lib/vault'

const previousSpeechSynthesis = Object.getOwnPropertyDescriptor(window, 'speechSynthesis')

afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  if (previousSpeechSynthesis) Object.defineProperty(window, 'speechSynthesis', previousSpeechSynthesis)
  else Reflect.deleteProperty(window, 'speechSynthesis')
  await deleteEntireVault()
})

describe('accessibility speech language', () => {
  it('does not start speech with an unrelated voice when no Haitian voice is installed', async () => {
    const speak = vi.fn()
    const synthesis = {
      addEventListener: vi.fn(),
      cancel: vi.fn(),
      getVoices: () => [{ lang: 'en-US', name: 'English default' }] as SpeechSynthesisVoice[],
      removeEventListener: vi.fn(),
      speak,
    }
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthesis })
    class MockUtterance {
      readonly text: string
      lang = ''
      voice: SpeechSynthesisVoice | null = null
      onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null
      onend: (() => void) | null = null
      constructor(text: string) { this.text = text }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Kreyòl' }))
    fireEvent.click(document.querySelector('.accessibility-menu > summary')!)
    fireEvent.click(screen.getByRole('button', { name: 'Koute paj sa a' }))

    expect(await screen.findByRole('dialog', { name: 'Lekti an kreyòl pa disponib' })).toBeTruthy()
    expect(screen.getByText(/Pa gen vwa kreyòl ki disponib/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Chanje koòdone a an fransè' }))
    expect(screen.getByRole('button', { name: 'Français' }).getAttribute('aria-pressed')).toBe('true')
    expect(speak).not.toHaveBeenCalled()
  })

  it('uses the Haitian voice when the device provides one', async () => {
    const utterances: Array<{ lang: string; voice: SpeechSynthesisVoice | null }> = []
    const creoleVoice = { lang: 'ht-HT', name: 'Haitian Creole' } as SpeechSynthesisVoice
    const speak = vi.fn((utterance: { lang: string; voice: SpeechSynthesisVoice | null }) => utterances.push(utterance))
    const synthesis = {
      addEventListener: vi.fn(),
      cancel: vi.fn(),
      getVoices: () => [creoleVoice],
      removeEventListener: vi.fn(),
      speak,
    }
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthesis })
    class MockUtterance {
      readonly text: string
      lang = ''
      voice: SpeechSynthesisVoice | null = null
      onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null
      onend: (() => void) | null = null
      constructor(text: string) { this.text = text }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Kreyòl' }))
    fireEvent.click(document.querySelector('.accessibility-menu > summary')!)
    fireEvent.click(screen.getByRole('button', { name: 'Koute paj sa a' }))

    expect(speak).toHaveBeenCalledOnce()
    expect(utterances[0].lang).toBe('ht-HT')
    expect(utterances[0].voice).toBe(creoleVoice)
  })
})
