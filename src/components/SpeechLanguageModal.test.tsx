// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SpeechLanguageModal } from './SpeechLanguageModal'

afterEach(cleanup)

function renderModal(isAndroid = true, status: 'prompt' | 'ready' = 'prompt') {
  const actions = { onClose: vi.fn(), onInstall: vi.fn(), onRetry: vi.fn(), onListen: vi.fn(), onUseFrench: vi.fn() }
  render(<SpeechLanguageModal
    open={true} isAndroid={isAndroid} status={status} kicker="LECTURE AUDIO" title="Lecture en créole indisponible" body={isAndroid ? 'Ouvrir le service vocal.' : 'Vérifier les réglages vocaux.'}
    afterFrenchHint="Après le changement, relancez le lecteur." notStartedLabel="La lecture n’a pas démarré."
    installLabel="Ouvrir les voix du téléphone" retryLabel="Vérifier à nouveau" closeLabel="Fermer"
    openingLabel="Ouverture…" readyLabel="Une voix est disponible." listenLabel="Écouter cette page"
    unavailableLabel="Aucune voix trouvée." errorLabel="Impossible d’ouvrir." {...actions}
    useFrenchLabel="Passer l’interface en français"
  />)
  return actions
}

describe('SpeechLanguageModal', () => {
  it('offers the native voice installer without leaving the app flow', () => {
    const actions = renderModal()
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir les voix du téléphone' }))
    expect(actions.onInstall).toHaveBeenCalledOnce()
    expect(screen.getByRole('dialog', { name: 'Lecture en créole indisponible' })).toBeTruthy()
  })

  it('shows web instructions and omits an install action in the browser', () => {
    renderModal(false)
    expect(screen.getByText('Vérifier les réglages vocaux.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Ouvrir les voix du téléphone' })).toBeNull()
  })

  it('offers page reading only after a matching voice is detected', () => {
    const actions = renderModal(true, 'ready')
    fireEvent.click(screen.getByRole('button', { name: 'Écouter cette page' }))
    expect(actions.onListen).toHaveBeenCalledOnce()
  })

  it('offers an explicit French fallback', () => {
    const actions = renderModal(false)
    fireEvent.click(screen.getByRole('button', { name: 'Passer l’interface en français' }))
    expect(actions.onUseFrench).toHaveBeenCalledOnce()
  })
})
