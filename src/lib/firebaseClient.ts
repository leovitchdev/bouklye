import { getApp, getApps, initializeApp } from 'firebase/app'
import { getStorage, type FirebaseStorage } from 'firebase/storage'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
}

const hasFirebaseConfig = Object.values(config).every((value) => typeof value === 'string' && value.trim().length > 0)

let storage: FirebaseStorage | null = null
if (hasFirebaseConfig) {
  const app = getApps().some((existing) => existing.name === '[DEFAULT]')
    ? getApp()
    : initializeApp(config)
  storage = getStorage(app)
}

/** Null until a Firebase Web app and Storage bucket are configured at build time. */
export const remoteBackupStorage = storage
