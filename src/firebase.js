// Connects the app to Firebase (online database + sign-in).
//
// 1. Create a project at https://console.firebase.google.com
// 2. Add a "Web app" to it and copy the config it shows you.
// 3. Paste the values below (replace every PASTE_...).
// See README.md → "Firebase setup" for the full steps.
import { initializeApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBT8-kmDM0RHgyw0RSPmSei6-08XR72DPY',
  authDomain: 'lantern-circle.firebaseapp.com',
  projectId: 'lantern-circle',
  storageBucket: 'lantern-circle.firebasestorage.app',
  messagingSenderId: '575476265632',
  appId: '1:575476265632:web:3b704401640de169fd4fc5',
};

// True once the placeholders above have been replaced (they have been for the lantern-circle project).
export const firebaseReady = !firebaseConfig.apiKey.startsWith('PASTE');

export let auth = null;
export let db = null;

if (firebaseReady) {
  const app = initializeApp(firebaseConfig);
  // In-memory sign-in on purpose: closing the app forgets the session,
  // so nothing about a survivor stays on the phone.
  auth = initializeAuth(app, { persistence: inMemoryPersistence });
  db = getFirestore(app);
}
