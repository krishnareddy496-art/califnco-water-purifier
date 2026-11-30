import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBHgAHjobfKvS83PRuslJZ5UvCOIFUm_rs",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "califnco-water-purifier-2e361.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "califnco-water-purifier-2e361",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "califnco-water-purifier-2e361.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "911540941697",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:911540941697:web:8389ff4c391c63c0d82e80",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-C3LV07K9DF"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
