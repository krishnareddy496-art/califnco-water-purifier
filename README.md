# Califnco Water Purifier E-Commerce Platform & AI Automation

Full-stack solution for the **Califnco Software Developer Round 1 Technical Assignment**:
- **Mobile App (`mobile-app/`):** Cross-platform **React Native (Expo)** Android app with Firebase Auth, live Cloud Firestore sync, 52-item catalog, Customer & Dealer wholesale roles, Razorpay Test Mode, OpenStreetMap + Leaflet location picker, EmailJS/TextBee notifications, Dark Mode, Lightbox Zoom, and Referral code sharing.
- **Admin Dashboard (`admin-dashboard/`):** React 18 + Vite + Tailwind CSS operations dashboard configured for live **Vercel** deployment with real-time Firestore `onSnapshot` listeners for Orders, Dealer Verification, Service Desk, and Inventory management.
- **Shared Database & Catalog (`shared/`):** Live Cloud Firestore configuration (`califnco-water-purifier-2e361`), 52 curated water purifier items with matching studio product photography, and zero-dependency Firestore REST seeder.
- **AI Automation (`ai-automation/`):** Scheduled daily 09:00 AM IST Instagram & WhatsApp Status automation (`node-cron`, Hugging Face / Pollinations.ai image gen, Gemini / Groq captions, Meta Graph API, WAHA WhatsApp Status bonus, and an importable n8n workflow JSON).

---

## Quick Start

### 1. Admin Dashboard (Vercel-Ready)
```bash
cd admin-dashboard
npm install
npm run dev       # http://localhost:3000
npm run build     # Production dist/ for Vercel
```

### 2. React Native Mobile App (Android / Expo)
```bash
cd mobile-app
npm install
npx expo start    # Scan QR in Expo Go on Android, or press 'w' for Web / 'a' for Android Emulator
```

### 3. AI Daily Automation
```bash
cd ai-automation
npm install
npm run test:dry  # Dry-run test
npm start         # Starts 09:00 AM IST daily cron daemon
```

### 4. Seed Firestore Database
```bash
node shared/seed-firestore.js
```
