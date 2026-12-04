import { readdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative, resolve } from 'node:path'
import sharp from 'sharp'

const root = resolve(import.meta.dirname, '..')
const distDir = join(root, 'dist')
const bundledDir = join(root, 'android', 'app', 'src', 'main', 'assets', 'public')
const configPath = join(root, 'capacitor.config.ts')
const manifestPath = join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml')
const pluginManifestPaths = [
  join(root, 'node_modules', '@capacitor', 'filesystem', 'android', 'src', 'main', 'AndroidManifest.xml'),
  join(root, 'node_modules', '@capacitor', 'share', 'android', 'src', 'main', 'AndroidManifest.xml'),
]
const registeredPluginsPath = join(root, 'android', 'app', 'src', 'main', 'assets', 'capacitor.plugins.json')
const androidResources = join(root, 'android', 'app', 'src', 'main', 'res')

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? listFiles(path) : [path]
  }))
  return files.flat().sort()
}

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

function requireCondition(condition, message) {
  if (!condition) throw new Error(message)
}

const [config, manifest, legacyBackupRules, modernBackupRules, ...pluginManifests] = await Promise.all([
  readFile(configPath, 'utf8'),
  readFile(manifestPath, 'utf8'),
  readFile(join(root, 'android', 'app', 'src', 'main', 'res', 'xml', 'backup_rules.xml'), 'utf8'),
  readFile(join(root, 'android', 'app', 'src', 'main', 'res', 'xml', 'data_extraction_rules.xml'), 'utf8'),
  ...pluginManifestPaths.map((path) => readFile(path, 'utf8')),
])

requireCondition(!/\bserver\s*:/.test(config), 'Capacitor server settings are present; Android must load its bundled assets.')
requireCondition(/android\.permission\.INTERNET/.test(manifest), 'Android manifest must allow the user-requested remote backup to connect securely.')
requireCondition(!/android\.permission\.(?:ACCESS_NETWORK_STATE|ACCESS_LOCAL_NETWORK)/.test(manifest), 'Android manifest requests additional network access.')
for (const [index, pluginManifest] of pluginManifests.entries()) {
  requireCondition(!/android\.permission\.(?:INTERNET|ACCESS_NETWORK_STATE|ACCESS_LOCAL_NETWORK)/.test(pluginManifest), `Capacitor plugin ${index + 1} requests network access.`)
}
requireCondition(/android:allowBackup="false"/.test(manifest), 'Android backup is not disabled.')
requireCondition(/android:usesCleartextTraffic="false"/.test(manifest), 'Cleartext network traffic is not explicitly disabled.')

for (const [label, xml] of [['Android 11 and older backup rules', legacyBackupRules], ['Android 12+ backup rules', modernBackupRules]]) {
  for (const domain of ['root', 'file', 'database', 'sharedpref', 'external']) {
    requireCondition(new RegExp(`<exclude\\s+domain="${domain}"\\s+path="\\."`).test(xml), `${label} do not exclude ${domain} data.`)
  }
}
for (const domain of ['device_root', 'device_file', 'device_database', 'device_sharedpref']) {
  requireCondition(new RegExp(`<exclude\\s+domain="${domain}"\\s+path="\\."`).test(modernBackupRules), `Android device-transfer rules do not exclude ${domain} data.`)
}

const launcherIcons = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
]
for (const [density, legacySize, adaptiveSize] of launcherIcons) {
  for (const [name, size] of [
    ['ic_launcher.png', legacySize],
    ['ic_launcher_round.png', legacySize],
    ['ic_launcher_foreground.png', adaptiveSize],
  ]) {
    const iconPath = join(androidResources, `mipmap-${density}`, name)
    const metadata = await sharp(iconPath).metadata()
    requireCondition(metadata.format === 'png' && metadata.width === size && metadata.height === size, `Android launcher icon has incorrect dimensions or format: ${density}/${name}`)
  }
}
const [adaptiveIcon, adaptiveRoundIcon, launcherBackground] = await Promise.all([
  readFile(join(androidResources, 'mipmap-anydpi-v26', 'ic_launcher.xml'), 'utf8'),
  readFile(join(androidResources, 'mipmap-anydpi-v26', 'ic_launcher_round.xml'), 'utf8'),
  readFile(join(androidResources, 'values', 'ic_launcher_background.xml'), 'utf8'),
])
for (const xml of [adaptiveIcon, adaptiveRoundIcon]) {
  requireCondition(/@mipmap\/ic_launcher_foreground/.test(xml) && /@color\/ic_launcher_background/.test(xml), 'Adaptive Android launcher icon is missing its background or foreground layer.')
}
requireCondition(/#192bd1/i.test(launcherBackground), 'Android launcher icon background does not match the blue app theme.')

const registeredPlugins = JSON.parse(await readFile(registeredPluginsPath, 'utf8'))
for (const pkg of ['@capacitor/filesystem', '@capacitor/share']) {
  requireCondition(registeredPlugins.some((plugin) => plugin.pkg === pkg), `Android plugin is not registered: ${pkg}`)
}

const [distFiles, bundledFiles] = await Promise.all([listFiles(distDir), listFiles(bundledDir)])
const distRelative = distFiles.map((path) => relative(distDir, path).replaceAll('\\', '/'))
const bundledRelative = bundledFiles.map((path) => relative(bundledDir, path).replaceAll('\\', '/'))
const extraAssets = bundledRelative.filter((path) => !distRelative.includes(path))
requireCondition(distRelative.every((path) => bundledRelative.includes(path)), 'Android bundle is missing a dist asset. Run npm run android:sync.')
requireCondition(extraAssets.every((path) => ['cordova.js', 'cordova_plugins.js'].includes(path)), `Unexpected Android bundled assets: ${extraAssets.join(', ')}`)
for (const path of extraAssets) {
  requireCondition((await readFile(join(bundledDir, path))).length === 0, `Unexpected content in Android compatibility stub: ${path}`)
}

for (const path of distRelative) {
  const [source, bundled] = await Promise.all([
    readFile(join(distDir, path)),
    readFile(join(bundledDir, path)),
  ])
  requireCondition(digest(source) === digest(bundled), `Android bundled asset differs from dist: ${path}`)
}

console.log(`Android source checks passed: ${distRelative.length} bundled app assets match dist; only the INTERNET permission needed for user-requested backup is enabled, and OS backups are disabled.`)
console.log('This verifies source assets and manifest only; it does not replace an APK build, device test, or network trace.')
