import { Capacitor, registerPlugin } from '@capacitor/core'

interface TtsInstallerPlugin {
  openInstaller(): Promise<void>
}

const AndroidTtsInstaller = registerPlugin<TtsInstallerPlugin>('TtsInstaller')

export function isAndroidTtsInstallerAvailable(): boolean {
  return Capacitor.getPlatform() === 'android'
}

export function openAndroidTtsInstaller(): Promise<void> {
  return AndroidTtsInstaller.openInstaller()
}
