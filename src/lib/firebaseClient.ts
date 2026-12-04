import { getApp, getApps, initializeApp } from 'firebase/app'
import { getStorage, type FirebaseStorage } from 'firebase/storage'

const config = {
  apiKey: 'AIzaSyC4V6pZP_E4VTNIaldrDnhunfLm-qUFqWk',
  authDomain: 'bouklye-7b617.firebaseapp.com',
  projectId: 'bouklye-7b617',
  storageBucket: 'bouklye-7b617.firebasestorage.app',
  messagingSenderId: '728603899417',
  appId: '1:728603899417:web:1c3be08a654c3053ae5c88',
  measurementId: 'G-K7SM2X8RWL',
}

const app = getApps().some((existing) => existing.name === '[DEFAULT]')
  ? getApp()
  : initializeApp(config)
const storage: FirebaseStorage = getStorage(app)

/** Firebase Storage for the bouklye-7b617 project. */
export const remoteBackupStorage = storage
