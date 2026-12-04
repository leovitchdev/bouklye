// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { Profiler } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { openDB } from 'idb'
// @ts-expect-error Node's crypto WebCrypto is available to Vitest but excluded from app typings.
import { webcrypto } from 'node:crypto'
import App from './App'
import { deleteEntireVault } from './lib/vault'

afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  await deleteEntireVault()
})

describe('home design and safety notice', () => {
  beforeEach(async () => {
    cleanup()
    vi.restoreAllMocks()
    localStorage.clear()
    await deleteEntireVault()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  it('switches the interface to Haitian Creole and keeps the emergency notice', async () => {
    render(<App />)
    expect(screen.getByText('Sur cet appareil, sauf si vous demandez une sauvegarde en ligne')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Kreyòl' }))
    expect(await screen.findByText('Pwoteje prèv ou yo. Kenbe kontwòl la.')).toBeTruthy()
    expect(screen.getByText('Kache yon prèv')).toBeTruthy()
    expect(document.documentElement.lang).toBe('ht')
    fireEvent.click(screen.getByRole('button', { name: 'SOS' }))
    expect(screen.getByText('Se pa yon sèvis ijans.')).toBeTruthy()
    expect(screen.queryByText(/pwototip|fo prèv sèlman/i)).toBeNull()
  })

  it('keeps the open-vault accessibility controls after a language change', async () => {
    const passphrase = 'synthetic vault phrase for language test 2026'
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true })
    Object.defineProperty(window, 'crypto', { configurable: true, value: webcrypto })

    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Coffre' }))
    await screen.findByRole('heading', { name: 'Créer mon coffre' })
    const createPassphrase = screen.getByLabelText('Phrase secrète', { exact: true })
    const confirmPassphrase = screen.getByLabelText('Confirmer la phrase secrète', { exact: true })
    expect(createPassphrase.getAttribute('aria-describedby')).toBe('vault-passphrase-guidance')
    expect(confirmPassphrase.getAttribute('aria-describedby')).toBe('vault-passphrase-guidance')
    expect(document.getElementById('vault-passphrase-guidance')?.textContent).toContain('au moins 12 caractères')
    fireEvent.change(screen.getByLabelText('Phrase secrète', { exact: true }), { target: { value: passphrase } })
    fireEvent.change(screen.getByLabelText('Confirmer la phrase secrète', { exact: true }), { target: { value: passphrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Créer le coffre' }))
    await screen.findByRole('button', { name: 'Verrouiller' }, { timeout: 15_000 })

    fireEvent.click(container.querySelector('.accessibility-menu summary')!)
    expect(screen.getByText('Sur la page Coffre, cette lecture peut prononcer les noms de vos fichiers à voix haute. Utilisez un casque si d’autres personnes sont proches.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Kreyòl' }))
    await new Promise((resolve) => window.setTimeout(resolve, 100))

    expect(await screen.findByText('Nan paj Kòf la, lekti a ka di non fichye yo byen fò. Mete kas si gen lòt moun toupre w.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Koute paj sa a' }).getAttribute('aria-describedby')).toBe('speech-privacy-note')
    expect(screen.getByRole('button', { name: 'Limen fèmti kòf la lè w souke telefòn nan' })).toBeTruthy()
  })

  it('provides a skip link to a programmatically focusable main landmark', () => {
    render(<App />)
    const skipLink = screen.getByRole('link', { name: 'Aller au contenu principal' })
    const main = screen.getByRole('main')
    expect(skipLink.getAttribute('href')).toBe('#main-content')
    expect(main.id).toBe('main-content')
    expect(main.tabIndex).toBe(-1)
  })

  it('uses an accessibility shortcut in the header and exposes verified Haiti help links', () => {
    const { container } = render(<App />)
    const accessibilityToggle = container.querySelector('.accessibility-menu > summary')
    expect(accessibilityToggle?.getAttribute('aria-label')).toBe('Options d’accessibilité')
    const accessibilityIcon = accessibilityToggle?.querySelector('img.accessibility-icon')
    expect(accessibilityIcon?.getAttribute('src')).toBe('/assets/icons/accessibility.webp')
    expect(accessibilityIcon?.getAttribute('alt')).toBe('')
    expect(container.querySelector('.home-toggle')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'SOS' }))
    expect(screen.getByRole('heading', { name: 'Qui appeler ?' })).toBeTruthy()
    const safetyPage = container.querySelector('.safety-page')!
    expect(Array.from(safetyPage.children).map((child) => child.classList.item(0))).toEqual([
      'safety-hero', 'help-resources', 'safety-grid',
    ])
    expect(screen.getByRole('link', { name: 'Appeler 114' }).getAttribute('href')).toBe('tel:114')
    expect(screen.getByRole('link', { name: 'Appeler 116' }).getAttribute('href')).toBe('tel:116')
    expect(screen.getByRole('link', { name: /Autre numéro 3838-1111/ }).getAttribute('href')).toBe('tel:+50938381111')
    const whatsapp = screen.getByRole('link', { name: 'Poser une question sur WhatsApp' })
    expect(whatsapp.getAttribute('href')).toBe('https://wa.me/50947331212?text=Bonjour')
    expect(whatsapp.getAttribute('target')).toBe('_blank')
    expect(whatsapp.closest('.help-civic-info')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Informations et orientation' })).toBeTruthy()
    expect(whatsapp.querySelector('img')?.getAttribute('src')).toBe('/assets/icons/whatsapp.webp')
    expect(whatsapp.querySelector('img')?.getAttribute('alt')).toBe('')
    expect(screen.getByText('Sources vérifiées').closest('details')).toBeTruthy()

    const supportDetails = screen.getByText('Parler à quelqu’un').closest('details')!
    fireEvent.click(supportDetails.querySelector('summary')!)
    expect(screen.getByRole('link', { name: 'Appeler *322' }).getAttribute('href')).toBe('tel:*322')
    expect(screen.getByRole('link', { name: 'Appeler +509 4730-8333' }).getAttribute('href')).toBe('tel:+50947308333')
    expect(screen.getByRole('link', { name: /Écrire à la SOFA/ }).getAttribute('href')).toBe('mailto:sofa@sofahaiti.org')

    const reportingDetails = screen.getByText('Signaler ou porter plainte').closest('details')!
    fireEvent.click(reportingDetails.querySelector('summary')!)
    expect(within(reportingDetails).getByRole('link', { name: /DCPJ/ }).getAttribute('href')).toBe('https://dcpj.gouv.ht/services/')
    expect(within(reportingDetails).getByRole('link', { name: /Office de la Protection du Citoyen/ }).getAttribute('href')).toBe('https://opchaiti.com/plainte/formulaire')
    expect(within(reportingDetails).getByRole('link', { name: /ONU/ }).getAttribute('href')).toBe('https://complaints.ohchr.org/')

    const workDetails = screen.getByText('Droits du travail').closest('details')!
    fireEvent.click(workDetails.querySelector('summary')!)
    expect(screen.getByRole('link', { name: /Appeler le MAST/ }).getAttribute('href')).toBe('tel:+50929400928')
    expect(screen.getByRole('link', { name: 'Ouvrir le Service public de l’emploi' }).getAttribute('href')).toBe('https://servicepublicdelemploi.ht/contact')
    expect(within(workDetails).getByRole('link', { name: 'Lire le Code du travail · OIT' }).getAttribute('href')).toContain('natlex.ilo.org')
    expect(screen.getByText(/3 décembre 2026/)).toBeTruthy()
  })

  it('lets the accessibility shortcut move by touch or keyboard and remembers its position', async () => {
    const { container } = render(<App />)
    const shortcut = container.querySelector('.accessibility-menu') as HTMLDetailsElement
    const button = shortcut.querySelector('summary')!
    const icon = button.querySelector('img')!
    expect(icon.draggable).toBe(false)

    // Starting on the central icon must use the circle's pointer drag, not the browser's native image drag.
    fireEvent.pointerDown(icon, { pointerId: 7, button: 0, clientX: 38, clientY: 38 })
    fireEvent.pointerMove(icon, { pointerId: 7, clientX: 118, clientY: 98 })
    expect(shortcut.style.transform).toBe('translate3d(80px, 60px, 0px)')
    expect(localStorage.getItem('next-bouklye:accessibility-shortcut')).toBeNull()
    fireEvent.pointerUp(icon, { pointerId: 7, clientX: 118, clientY: 98 })
    expect(shortcut.style.left).toBe('80px')
    expect(shortcut.style.top).toBe('60px')
    expect(shortcut.style.transform).toBe('')
    expect(shortcut.open).toBe(false)

    fireEvent.keyDown(button, { key: 'ArrowRight' })
    expect(shortcut.style.left).toBe('112px')
    expect(JSON.parse(localStorage.getItem('next-bouklye:accessibility-shortcut')!).left).toBe(112)
    await new Promise((resolve) => window.setTimeout(resolve, 260))
    fireEvent.click(button)
    expect(shortcut.open).toBe(true)
    expect(screen.getByText('Touchez et faites glisser le cercle pour le déplacer. Au clavier, utilisez les flèches.')).toBeTruthy()
  })

  it('moves directly in the DOM and rerenders the app once at drag end', async () => {
    let renderCount = 0
    const { container } = render(<Profiler id="app" onRender={() => { renderCount += 1 }}><App /></Profiler>)
    await new Promise((resolve) => window.setTimeout(resolve, 20))
    renderCount = 0
    const shortcut = container.querySelector('.accessibility-menu') as HTMLDetailsElement
    const button = shortcut.querySelector('summary')!

    fireEvent.pointerDown(button, { pointerId: 8, button: 0, clientX: 20, clientY: 20 })
    fireEvent.pointerMove(button, { pointerId: 8, clientX: 35, clientY: 32 })
    fireEvent.pointerMove(button, { pointerId: 8, clientX: 50, clientY: 44 })
    expect(renderCount).toBe(0)
    expect(shortcut.style.transform).toBe('translate3d(30px, 24px, 0px)')

    fireEvent.pointerUp(button, { pointerId: 8, clientX: 50, clientY: 44 })
    expect(renderCount).toBe(1)
    expect(shortcut.style.transform).toBe('')
    expect(JSON.parse(localStorage.getItem('next-bouklye:accessibility-shortcut')!).left).toBe(30)
  })

  it('closes the accessibility panel on outside interaction and Escape', () => {
    const { container } = render(<App />)
    const shortcut = container.querySelector('.accessibility-menu') as HTMLDetailsElement
    const button = shortcut.querySelector('summary')!
    fireEvent.click(button)
    expect(shortcut.open).toBe(true)

    fireEvent.pointerDown(document.body)
    expect(shortcut.open).toBe(false)

    fireEvent.click(button)
    fireEvent.click(container.querySelector('.nav-item')!)
    expect(shortcut.open).toBe(false)

    fireEvent.click(button)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(shortcut.open).toBe(false)
    expect(document.activeElement).toBe(button)

    fireEvent.click(button)
    fireEvent.click(screen.getByRole('button', { name: 'Fermer les options d’accessibilité' }))
    expect(shortcut.open).toBe(false)
    expect(document.activeElement).toBe(button)
  })

  it('applies the selected readable text-size mode to the app shell', () => {
    const { container } = render(<App />)
    const appShell = container.firstElementChild!
    fireEvent.click(container.querySelector('.accessibility-menu summary')!)

    fireEvent.change(screen.getByLabelText('Taille du texte'), { target: { value: 'large' } })
    expect(appShell.classList.contains('text-large')).toBe(true)
    expect(appShell.classList.contains('text-largest')).toBe(false)

    fireEvent.change(screen.getByLabelText('Taille du texte'), { target: { value: 'largest' } })
    expect(appShell.classList.contains('text-largest')).toBe(true)

    fireEvent.change(screen.getByLabelText('Taille du texte'), { target: { value: 'normal' } })
    expect(appShell.classList.contains('text-normal')).toBe(true)
  })

  it('returns to the top when the user changes pages', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Français' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guide' }))
    expect(screen.getByRole('heading', { name: 'Que se passe-t-il ?' })).toBeTruthy()
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
    vi.mocked(window.scrollTo).mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'SOS' }))
    expect(screen.getByRole('heading', { name: 'Protéger vos preuves' })).toBeTruthy()
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
  })

  it('starts the Guide with situation choices and shows guidance only after selection', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Guide' }))

    expect(screen.getByRole('button', { name: /Agression ou violence physique/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Harcèlement ou menaces en ligne/ })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Agression ou violence physique' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Viol ou autre violence sexuelle/ }))
    const situation = screen.getByRole('region', { name: 'Viol ou autre violence sexuelle' })
    expect(situation).toBeTruthy()
    expect(within(situation).getByText(/Vous n’avez pas à raconter les faits dans l’application/)).toBeTruthy()
    expect(within(situation).getAllByRole('listitem')).toHaveLength(2)
  })

  it('routes another situation to the existing chatbot and immediate danger to verified help', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Guide' }))
    fireEvent.click(screen.getByRole('button', { name: /Je ne sais pas ou je ne trouve pas ma situation/ }))
    const chatbot = screen.getByRole('link', { name: 'Poser une question au chatbot' })
    expect(chatbot.getAttribute('href')).toBe('https://wa.me/50947331212?text=Bonjour')
    expect(screen.getByText(/N’envoyez pas de nom, de photo ni de preuve sensible/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Voir les contacts d’aide' }))
    expect(screen.getByRole('heading', { name: 'Protéger vos preuves' })).toBeTruthy()
  })

  it('creates, encrypts, locks, and reopens a synthetic local proof', async () => {
    const passphrase = 'synthetic integration phrase 2026'
    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4])
    const bitmapClose = vi.fn()
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true })
    Object.defineProperty(window, 'crypto', { configurable: true, value: webcrypto })
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width: 2, height: 2, close: bitmapClose }))
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:synthetic-test') })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Coffre' }))
    await screen.findByRole('heading', { name: 'Créer mon coffre' })
    fireEvent.change(screen.getByLabelText('Phrase secrète'), { target: { value: passphrase } })
    fireEvent.change(screen.getByLabelText('Confirmer la phrase secrète'), { target: { value: passphrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Créer le coffre' }))
    await screen.findByRole('button', { name: 'Verrouiller' }, { timeout: 15_000 })

    const settingsDb = await openDB('next-bouklye-private-vault', 1)
    const settings = await settingsDb.get('settings', 'vault')
    expect(JSON.stringify(settings)).not.toContain(passphrase)
    settingsDb.close()
    expect(bitmapClose).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Ajouter une preuve'), {
      target: { files: [new File([pngBytes], 'preuve-synthetique.png', { type: 'image/png' })] },
    })
    await screen.findByText('preuve-synthetique.png')
    fireEvent.click(screen.getByRole('button', { name: 'Chiffrer et garder l’original' }))
    await screen.findByRole('heading', { name: 'preuve-synthetique.png' }, { timeout: 15_000 })

    const db = await openDB('next-bouklye-private-vault', 1)
    const stored = (await db.getAll('records'))[0]
    expect(stored).toBeDefined()
    expect(Array.from(stored.imageCiphertext)).not.toEqual(Array.from(pngBytes))
    expect(new TextDecoder().decode(stored.metadataCiphertext)).not.toContain('preuve-synthetique.png')
    db.close()

    fireEvent.click(screen.getByRole('button', { name: 'Verrouiller' }))
    await screen.findByRole('heading', { name: 'Déverrouiller mon coffre' })
    expect(screen.getByLabelText('Phrase secrète').getAttribute('aria-describedby')).toBe('vault-passphrase-guidance')
    fireEvent.change(screen.getByLabelText('Phrase secrète'), { target: { value: 'mauvaise phrase de test' } })
    fireEvent.click(screen.getByRole('button', { name: 'Déverrouiller' }))
    await screen.findByText(/Phrase secrète incorrecte/)
    expect(screen.getByRole('heading', { name: 'Déverrouiller mon coffre' })).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Phrase secrète'), { target: { value: passphrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Déverrouiller' }))
    await screen.findByRole('button', { name: /preuve-synthetique\.png/ }, { timeout: 15_000 })

    fireEvent.change(screen.getByLabelText('Ajouter une preuve'), {
      target: { files: [new File([pngBytes], 'preuve-synthetique-2.png', { type: 'image/png' })] },
    })
    await screen.findByText('preuve-synthetique-2.png')
    fireEvent.click(screen.getByRole('button', { name: 'Chiffrer et garder l’original' }))
    await screen.findByRole('heading', { name: 'preuve-synthetique-2.png' }, { timeout: 15_000 })

    const finalDb = await openDB('next-bouklye-private-vault', 1)
    expect(await finalDb.count('records')).toBe(2)
    finalDb.close()
  })
})
