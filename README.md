# NEXT_BOUKLYE

NEXT_BOUKLYE is an experimental, bilingual (French / Haitian Creole) local evidence vault for digital first aid in Haiti. It is designed to preserve an original screenshot encrypted on the user’s device and help prepare a redacted copy for sharing. The repository includes a Capacitor Android project that packages the web assets locally.

> **Prototype boundary:** do not use real evidence until an independent security review and partner review have been completed. The app is not an emergency service or an incident-reporting channel.

## Référence produit

Les exigences centrales pour le design, l’accessibilité, la page Sécurité, les contacts haïtiens et la future sauvegarde serveur facultative sont dans [EXIGENCES_PRODUIT_ET_DESIGN.md](EXIGENCES_PRODUIT_ET_DESIGN.md). Ce document complète la présentation du projet; il ne décrit pas des fonctionnalités serveur déjà livrées.

L’application d’enquête publique est publiée sur [bouklye.org/enquete](https://bouklye.org/enquete/) depuis `public/enquete/`. Voir [ENQUETE_INTEGRATION.md](ENQUETE_INTEGRATION.md) pour son build, son routage et les vérifications de déploiement.

## Run locally

Requirements: Node.js 22.12 or newer and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. `localhost` is treated as a secure context by browsers, so Web Crypto works during development.

## Main commands

```sh
npm test       # unit and UI tests
npm run lint   # Oxlint
npm run build  # TypeScript check and production build
npm run android:verify # source-level Android packaging/privacy checks
npm run android:debug  # build a debug APK (requires JDK 21 and Android SDK)
npm run preview
```

See [PLAN_DE_TRAVAIL.md](PLAN_DE_TRAVAIL.md) for the hackathon sprint, post-hackathon review gates, and pilot steps.

## Accessibility in the prototype

The interface includes French and Haitian Creole, adjustable text size, a high-contrast option, speech playback for the current page when the device provides speech synthesis, and a mobile navigation bar that can move from the bottom to the top. While a vault is unlocked, the user can optionally enable shake-to-lock; it is off by default, asks for motion permission when the platform requires it, and keeps the visible Lock button available. A simulated acceleration sequence triggered and visibly confirmed vault locking in the Android API 37 emulator; physical-device behavior still needs testing. Pages use headings, labeled controls, keyboard focus styles, visible status messages, and reduced-motion preferences. Haitian Creole speech depends on voices installed on the device. Screen-reader and assistive-technology behavior still needs testing with blind, low-vision, deaf, low-literacy, and motor-impaired users on real phones. The navigation setting can move the navigation bar away from a nonresponsive screen edge; it cannot relocate every individual control around an arbitrary damaged area.

## Android prototype

The Android application requests the `INTERNET` permission only so a person can explicitly upload or restore an encrypted backup. There is no background sync; the local vault continues to work without network access. The Firebase Web configuration is supplied through the `VITE_FIREBASE_*` build variables; without those values, remote backup stays visibly unavailable. Android backup remains disabled. Native file exports are still opened through the system share sheet after the person chooses an export action. `npm run android:verify` rebuilds and syncs the assets, then checks the source manifests, plugin registration, backup exclusions, and byte-for-byte asset parity.

The debug APK is built at `android/app/build/outputs/apk/debug/app-debug.apk`. It was installed and exercised in the Android API 37 emulator with Wi-Fi and mobile data disabled: the local app launched, the vault unlocked, and an encrypted test record remained available after a force-stop and restart. A synthetic PNG’s bytes and PNG signature were absent from the WebView IndexedDB write log. The app manifest now includes `INTERNET` for the optional explicit backup flow; Android backup remains disabled. These checks do not replace testing on a physical Android phone, an iPhone, or an independent security review. The iPhone target remains the PWA; it is not a native iOS app.

The `release` build can be signed without storing credentials in the repository. Set all four environment variables before running `android/gradlew assembleRelease` (Windows: `android\gradlew.bat assembleRelease`): `NEXT_BOUKLYE_ANDROID_KEYSTORE` (absolute path to the private keystore), `NEXT_BOUKLYE_ANDROID_KEYSTORE_PASSWORD`, `NEXT_BOUKLYE_ANDROID_KEY_ALIAS`, and `NEXT_BOUKLYE_ANDROID_KEY_PASSWORD`. If all four are set, Gradle signs the release APK; if none are set, it intentionally produces an unsigned APK; a partial set fails the build. Keep the keystore and passwords backed up securely and never commit or share them. The debug certificate used for emulator smoke tests is not suitable for distribution.

**Current local build outputs are for testing only.** The file `android/app/build/outputs/apk/release/app-release.apk`, if present in this workspace, was signed with a temporary test key to validate this signing configuration. Do not distribute it. Replace it with a build made using the project's real, securely backed-up release keystore before publishing.

The built app is in `dist/`. Use a static HTTPS host that applies the security headers in `public/_headers`. GitHub Pages does not apply that file, so it is not yet an approved production host for this app unless an equivalent security-header layer is configured. The optional remote backup flow is user-initiated: the browser creates the existing encrypted `.nbvault` archive, and only that archive is uploaded. The recovery code locates the copy; the vault phrase is used only on the device during local restoration and is never sent to Firebase. There is no listing, account, or background sync. The service worker does not cache user files or vault records. Configure the Firebase Web app and Storage bucket before enabling the flow in a distribution build, and deploy reviewed Storage rules only after the documented production gates. The iPhone target is a PWA: Safari must fetch the public app shell during first installation and updates; the service worker then precaches that shell for offline use. The Android APK bundles the app shell; its `INTERNET` permission is needed only for explicit remote backup/restore. The PWA includes 192/512 px manifest icons and a 180 px Apple touch icon. The Android launcher icons (legacy and adaptive) are generated from the same blue/purple brand source. PWA install and standalone behavior still need confirmation on a physical iPhone.

## Evidence handling

- The browser accepts JPEG and PNG files up to 20 MiB and 24 megapixels. It validates the MIME type, file signature, and decoded dimensions before import.
- Original bytes, name, type, date, and SHA-256 digest are encrypted separately with AES-256-GCM. An Argon2id v1.3 key is derived from the user’s phrase with a 19 MiB memory cost, two iterations, and parallelism one. The phrase itself is never stored.
- Records are saved to IndexedDB as ciphertext. An image is decrypted in memory only when opened. The browser, operating system, extensions, a compromised device, or a person viewing an unlocked screen can still expose displayed data.
- The vault locks after five minutes without pointer, key, touch, or scroll activity and when the page becomes hidden. The native image picker is the exception: while it is open, the app hides its content and preserves the import session; the inactivity timer continues and locking still happens when it expires. Locking clears the app's key and image references; browser JavaScript cannot guarantee secure erasure from process memory.
- Share copies are flattened PNGs with solid black masks. Draw a mask directly over the image with touch or mouse, or enter its coordinates as a fallback. Blur is not offered. Review the downloaded image before sharing; the app cannot control copies made after download.
- A `.nbvault` backup contains ciphertext and the public parameters needed to derive the key. It does not contain the phrase. Restoring replaces records in the current browser after all records authenticate and pass their SHA-256 check.
- Forgetting the phrase, losing the device, or clearing browser data can make local records unrecoverable. Deleting local data cannot remove exported backups.

## Demonstration and review status

The support partner shown in the interface is explicitly fictitious and has no contact details. Do not replace it with a real organization until the Fondation Avenir / HCDH team validates the referral route and the organization agrees to it. The first-aid wording and Haitian Creole translations also need review by qualified local partners.

Before a real-user pilot, obtain an independent security review covering the cryptographic implementation, dependency supply chain, PWA cache behavior, export/restore, browser storage, and the user’s threat model. Confirm that hosting serves HTTPS and the included security headers. Until those gates pass, use only synthetic images and test phrases.

## Implementation map

- `src/lib/crypto.ts`: Argon2id, non-extractable AES-GCM key, verifier, authenticated encryption.
- `src/lib/vault.ts`: IndexedDB records, image validation, encrypted archive export and atomic restore.
- `src/lib/sessionLock.ts`: automatic locking after inactivity and when the page becomes hidden.
- `src/lib/fileExport.ts`: browser downloads for the PWA and cache-backed system sharing for Android.
- `src/lib/redaction.ts`: image dimensions, opaque masks, and PNG generation.
- `src/i18n.ts`: French and Haitian Creole interface and first-aid copy.
- `vite.config.ts`, `public/manifest.webmanifest`, `public/_headers`: offline shell, PWA metadata, and static security headers.
- `android/`, `capacitor.config.ts`, `scripts/verify-android-source.mjs`: locally bundled Android shell and source-level privacy checks.
