# Mandatory Screen Recording Script & Walkthrough Guide

This script walks through the exact **3-way real-time sync** required by Califnco Round 1 Technical Assignment:
1. **Mobile App (React Native / Expo)** $\rightarrow$ Place order / book service
2. **Admin Panel (Live on Vercel)** $\rightarrow$ Appears automatically without page refresh
3. **Firebase Firestore Console** $\rightarrow$ Database record created/updated live

---

## 1. Pre-Recording Setup (Side-by-Side)
Arrange your screen (or switch cleanly between windows):
* **Window 1:** React Native Mobile App (running on your Android phone via Expo Go / mirrored via `scrcpy`, OR Expo Web / Android Emulator).
* **Window 2:** Live Admin Panel on Vercel (`https://your-admin-url.vercel.app`).
* **Window 3:** Firebase Console (`https://console.firebase.google.com/project/califnco-water-purifier-2e361/firestore/databases/-default-/data`).

---

## 2. Recording Script (~2.5 Minutes)

### 0:00 – 0:25 | Intro & Architecture
* Show the Firebase Firestore Console (`products` collection with 52 items seeded).
* **Say:** *"Hi team Califnco, this is my Round 1 submission. I built the Android Mobile App in React Native (Expo), the Admin Operations Panel deployed live on Vercel, and connected both to Firebase Auth and Cloud Firestore."*

### 0:25 – 0:55 | Customer App, Catalog & OpenStreetMap Location
* Open the **React Native Mobile App**, tap **Demo Customer** (authenticates via Firebase Auth).
* Scroll the **52-item Catalog** across Purifiers, Dispensers, Booster Pumps, Filters, and Spares; tap a product to open specs + **Lightbox Image Zoom**.
* Add `AquaShield Copper Maxx RO+UV+UF` (`₹14,999`) to Cart.
* Open Cart $\rightarrow$ tap **Pick on Map** to demonstrate the **OpenStreetMap + Leaflet** address pin & GPS geocoding.

### 0:55 – 1:35 | Live 3-Way Order Sync (CRITICAL!)
* Tap **Proceed to Pay** $\rightarrow$ select UPI/Card in **Razorpay Test Mode** (`rzp_test_`) $\rightarrow$ tap **Confirm & Pay**.
* **Immediately switch/point to the Vercel Admin Panel:** Show the new `ORD-2026-XXXX` appearing live in the **Orders Feed** with zero refresh!
* **Show Firebase Firestore Console:** Show the exact `ORD-2026-XXXX` document inside `orders`!
* In the Admin Panel, change the order status from `placed` $\rightarrow$ `processing` $\rightarrow$ `shipped`.
* Switch back to the Mobile App's **Orders** tab: show the live progress timeline updated automatically!

### 1:35 – 2:05 | Wholesale Dealer Flow & Service Desk
* Tap **Account** $\rightarrow$ switch to **Demo Wholesale Dealer** (or register a new dealer).
* Show how all 52 products automatically switch to **Wholesale Bulk Prices** with **MOQ (Minimum Order Quantity)** enforcement.
* Open **Service**, book a `Filter Replacement` visit, and assign Technician `#4` from the Admin Service Desk.

### 2:05 – 2:30 | AI Daily Instagram Automation
* Show `ai-automation/run_daily_post.js` (and `n8n-workflow-califnco.json`).
* Explain the daily 09:00 AM cron pipeline generating commercial product imagery, AI captions with hashtags, and posting via Meta Graph API (+ WAHA WhatsApp Status bonus).

---

## 3. Final Checklist Before Submitting Form
* [ ] All Google Drive links (screen recording, APK if included) set to **"Anyone with the link can view"**.
* [ ] Vercel Admin URL tested publicly in incognito browser.
* [ ] GitHub repo link set to Public and includes setup instructions.
