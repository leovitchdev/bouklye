import type { Language } from '../i18n'

/** Choose a real device voice for the requested interface language. */
export function findSpeechVoice(
  voices: readonly SpeechSynthesisVoice[],
  language: Language,
): SpeechSynthesisVoice | undefined {
  const prefix = language === 'fr' ? 'fr' : 'ht'
  const matches = voices.filter((voice) => {
    const tag = voice.lang.trim().replaceAll('_', '-').toLowerCase()
    return tag === prefix || tag.startsWith(`${prefix}-`)
  })
  if (matches.length === 0) return undefined

  const preferredRegion = language === 'fr' ? 'fr-fr' : 'ht-ht'
  return matches.find((voice) => voice.lang.trim().replaceAll('_', '-').toLowerCase() === preferredRegion) ?? matches[0]
}
