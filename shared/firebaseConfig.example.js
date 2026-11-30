// Firebase configuration template for Califnco Platform
// Replace these values with your Firebase Project Settings (General -> Your Apps -> Web App)
export const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyDemoCalifncoKey_ReplaceWithYourOwn",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "califnco-water-purifier.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "califnco-water-purifier",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "califnco-water-purifier.appspot.com",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "102938475610",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:102938475610:web:abcdef123456"
};
