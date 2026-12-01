
import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyDtZuLSPLspTpsKI9lLc0_Xrit20O4jBho',
  authDomain: 'student-notes-4d859.firebaseapp.com',
  projectId: 'student-notes-4d859',
  storageBucket: 'student-notes-4d859.firebasestorage.app',
  messagingSenderId: '823923730430',
  appId: '1:823923730430:web:a9ed983623d166a7a702af',
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)

export const auth = getAuth(app)