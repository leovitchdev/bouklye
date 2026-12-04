import { describe, expect, it } from 'vitest'
import { findSpeechVoice } from './speech'

function voice(lang: string, name: string): SpeechSynthesisVoice {
  return { lang, name } as SpeechSynthesisVoice
}

describe('speech voice language selection', () => {
  it('selects a French voice even when the device default is English', () => {
    const english = voice('en-US', 'English default')
    const french = voice('fr-FR', 'French')
    expect(findSpeechVoice([english, french], 'fr')).toBe(french)
  })

  it('uses a Haitian Creole voice when available and never falls back to English', () => {
    const english = voice('en-US', 'English default')
    const creole = voice('ht-HT', 'Haitian Creole')
    expect(findSpeechVoice([english, creole], 'ht')).toBe(creole)
    expect(findSpeechVoice([english, voice('fr-FR', 'French')], 'ht')).toBeUndefined()
  })
})
