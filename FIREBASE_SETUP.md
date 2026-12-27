# Firebase Setup Guide (Live Cloud Sync for Niharika Badri)

This website is pre-wired for **Firebase (Firestore + Storage + Auth)** so every change you make in `/admin` (prices, details, sizes, announcements, and uploaded dress photos) updates **live for every visitor on every device**.

## 1. Create a Free Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. Click the **Web (`</>`)** icon to register a web app and copy the `firebaseConfig` values.

## 2. Enable 3 Services
1. **Authentication → Sign-in method**: Enable **Email/Password**.
   - Then under **Users → Add user**, create your Admin login email & password.
2. **Firestore Database**: Click **Create database** (production mode).
   - Under **Rules**, paste the contents of `firestore.rules` from this project and click **Publish**.
3. **Storage**: Click **Get started** (production mode).
   - Under **Rules**, paste the contents of `storage.rules` from this project and click **Publish**.

> **Security Tip:** In `firestore.rules`, you can lock writes strictly to your exact admin email by replacing `request.auth != null` with:
> `request.auth != null && request.auth.token.email == 'your-admin@example.com'`

## 3. Add Your Config to `.env`
Copy `.env.example` to `.env` in the project root and paste your values:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_ADMIN_EMAIL=your-admin@example.com
```

*(If deploying on Netlify / Vercel / Cloudflare Pages, add those same `VITE_FIREBASE_*` environment variables in your host's dashboard and redeploy.)*

## 4. Seed Your Existing 22 Pieces into Firestore
1. Restart your dev/preview build (`npm run build`).
2. Visit **`/admin`** and sign in with your Firebase **Admin Email & Password**.
3. Go to **Storefront & Settings** and click **Seed Default Catalog To Cloud**.
4. Done! Every future edit, new dress, price change, size toggle, announcement, and uploaded photo is saved straight to Firebase and syncs live to all visitors.
