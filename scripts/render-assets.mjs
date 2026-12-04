import { readdir, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const iconSource = resolve(root, 'design-src/icons')
const appIconSource = resolve(root, 'public/icons/icon.svg')
const appIcons = resolve(root, 'public/icons')
const androidIconForegroundSource = resolve(root, 'design-src/app-icon-foreground.svg')
const androidResources = resolve(root, 'android/app/src/main/res')
const publicIcons = resolve(root, 'public/assets/icons')
const illustrations = resolve(root, 'public/assets/illustrations')

await Promise.all([mkdir(publicIcons, { recursive: true }), mkdir(illustrations, { recursive: true })])

await sharp(resolve(root, 'design-src/hero-safety-source.png'))
  .resize({ width: 920, withoutEnlargement: true })
  .webp({ quality: 91, alphaQuality: 100, effort: 6 })
  .toFile(resolve(illustrations, 'hero-safety.webp'))

await sharp(resolve(root, 'design-src/hero-privacy-source.png'))
  .trim()
  .extend({ top: 48, bottom: 48, left: 48, right: 48, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .resize({ width: 840, height: 1120, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 91, alphaQuality: 100, effort: 6 })
  .toFile(resolve(illustrations, 'hero-privacy.webp'))

await sharp(resolve(root, 'design-src/illustrations/guide-support-source.png'))
  .trim()
  .resize({ width: 620, withoutEnlargement: true })
  .webp({ quality: 88, alphaQuality: 100, effort: 6 })
  .toFile(resolve(illustrations, 'guide-support.webp'))

for (const size of [180, 192, 512]) {
  const filename = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`
  await sharp(appIconSource)
    .resize(size, size, { fit: 'cover' })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(resolve(appIcons, filename))
}

const launcherIcons = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
]

for (const [density, legacySize, adaptiveSize] of launcherIcons) {
  const directory = resolve(androidResources, `mipmap-${density}`)
  const roundMask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${legacySize}" height="${legacySize}"><circle cx="${legacySize / 2}" cy="${legacySize / 2}" r="${legacySize / 2}" fill="#fff"/></svg>`)
  await sharp(appIconSource)
    .resize(legacySize, legacySize)
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(resolve(directory, 'ic_launcher.png'))
  const roundIcon = await sharp(appIconSource).resize(legacySize, legacySize).png().toBuffer()
  await sharp(roundIcon)
    .composite([{ input: roundMask, blend: 'dest-in' }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(resolve(directory, 'ic_launcher_round.png'))
  await sharp(androidIconForegroundSource)
    .resize(adaptiveSize, adaptiveSize)
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(resolve(directory, 'ic_launcher_foreground.png'))
}

for (const name of await readdir(iconSource)) {
  if (!name.endsWith('.svg')) continue
  await sharp(resolve(iconSource, name))
    .resize(160, 160, { fit: 'contain' })
    .webp({ lossless: true, effort: 6 })
    .toFile(resolve(publicIcons, `${name.slice(0, -4)}.webp`))
}

console.log('Rendered PWA icons, Android launcher icons, hero illustration, and icon WebP assets.')
