import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, initializeAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyBHgAHjobfKvS83PRuslJZ5UvCOIFUm_rs",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "califnco-water-purifier-2e361.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "califnco-water-purifier-2e361",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "califnco-water-purifier-2e361.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "911540941697",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:911540941697:web:8389ff4c391c63c0d82e80",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-C3LV07K9DF"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

let auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    // Dynamic check for React Native persistence helper across Firebase v11 builds
    const authMod = require('firebase/auth');
    if (typeof authMod.getReactNativePersistence === 'function') {
      auth = initializeAuth(app, {
        persistence: authMod.getReactNativePersistence(AsyncStorage)
      });
    } else {
      auth = getAuth(app);
    }
  } catch {
    auth = getAuth(app);
  }
}

export { auth };
export const db = getFirestore(app);
export default app;
