import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const androidDirectory = join(root, 'android')
const env = { ...process.env }
const javaExecutable = process.platform === 'win32' ? 'java.exe' : 'java'
const pathKey = Object.keys(env).find((key) => key.toLowerCase() === 'path') ?? 'PATH'

function isJdk(home) {
  return Boolean(home && existsSync(join(home, 'bin', javaExecutable)))
}

if (!isJdk(env.JAVA_HOME) && process.platform === 'win32') {
  const microsoftJdkDirectory = join(env.ProgramFiles ?? 'C:\\Program Files', 'Microsoft')
  if (existsSync(microsoftJdkDirectory)) {
    const candidates = readdirSync(microsoftJdkDirectory, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith('jdk-'))
      .map((entry) => join(microsoftJdkDirectory, entry.name))
      .filter(isJdk)
      .filter((home) => /JAVA_VERSION="21\./.test(readFileSync(join(home, 'release'), 'utf8')))
    if (candidates.length === 1) env.JAVA_HOME = candidates[0]
  }
}

const localAndroidSdk = env.LOCALAPPDATA ? join(env.LOCALAPPDATA, 'Android', 'Sdk') : ''
if (!env.ANDROID_HOME && env.ANDROID_SDK_ROOT) env.ANDROID_HOME = env.ANDROID_SDK_ROOT
if (!env.ANDROID_HOME && localAndroidSdk && existsSync(localAndroidSdk)) env.ANDROID_HOME = localAndroidSdk
if (!env.ANDROID_SDK_ROOT && env.ANDROID_HOME) env.ANDROID_SDK_ROOT = env.ANDROID_HOME

if (!isJdk(env.JAVA_HOME)) {
  console.error('Java 21 is required. Set JAVA_HOME to a JDK 21 installation.')
  process.exit(1)
}
if (!env.ANDROID_HOME || !existsSync(env.ANDROID_HOME)) {
  console.error('Android SDK is required. Set ANDROID_HOME to the SDK directory.')
  process.exit(1)
}

env[pathKey] = `${join(env.JAVA_HOME, 'bin')}${process.platform === 'win32' ? ';' : ':'}${env[pathKey] ?? ''}`

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const npmCli = env.npm_execpath
if (!npmCli) {
  console.error('Run this command through npm: npm run android:debug')
  process.exit(1)
}
run(process.execPath, [npmCli, 'run', 'android:sync'], root)

const gradleWrapper = join(androidDirectory, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew')
if (process.platform === 'win32') {
  run(env.ComSpec ?? 'cmd.exe', ['/d', '/c', 'gradlew.bat assembleDebug'], androidDirectory)
} else {
  run(gradleWrapper, ['assembleDebug'], androidDirectory)
}

console.log(`Debug APK: ${join(androidDirectory, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk')}`)
