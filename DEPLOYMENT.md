# Execution Co-founder - Deployment Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Firebase (Optional)

If you want cloud sync features, create a `.env` file:

```bash
cp .env.example .env
```

Then fill in your Firebase credentials in `.env`:
- Go to [Firebase Console](https://console.firebase.google.com/)
- Create a new project or use existing
- Go to Project Settings > General
- Scroll to "Your apps" and click "Web app" (</>)
- Copy the config values to your `.env` file

**Note**: The app works perfectly in local-only mode without Firebase!

### 3. Run Locally
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

---

## 📦 Deploy to Vercel

### Option 1: Deploy via Vercel CLI (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow the prompts:
   - Set up and deploy: **Y**
   - Which scope: Select your account
   - Link to existing project: **N**
   - Project name: `execution-cofounder` (or your choice)
   - Directory: `./`
   - Override settings: **N**

4. Add environment variables (if using Firebase):
```bash
vercel env add VITE_FIREBASE_API_KEY
vercel env add VITE_FIREBASE_AUTH_DOMAIN
vercel env add VITE_FIREBASE_PROJECT_ID
vercel env add VITE_FIREBASE_STORAGE_BUCKET
vercel env add VITE_FIREBASE_MESSAGING_SENDER_ID
vercel env add VITE_FIREBASE_APP_ID
```

5. Redeploy with environment variables:
```bash
vercel --prod
```

### Option 2: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository (or upload folder)
4. Configure:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Add Environment Variables (if using Firebase)
6. Click "Deploy"

---

## 🔧 Firebase Setup (Detailed)

### Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `execution-cofounder`
4. Disable Google Analytics (optional)
5. Click "Create project"

### Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Enable **Anonymous** sign-in method
4. Click "Save"

### Enable Firestore

1. Go to **Firestore Database**
2. Click "Create database"
3. Start in **production mode**
4. Choose a location close to your users
5. Click "Enable"

### Set Firestore Rules

Go to **Firestore Database > Rules** and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Click "Publish"

### Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps"
3. Click web icon (</>)
4. Register app name: `execution-cofounder-web`
5. Copy the `firebaseConfig` object values to your `.env` file

---

## 🎯 Features

- ✅ **Local-first**: Works without internet or Firebase
- ✅ **Cloud Sync**: Optional Firebase integration for multi-device sync
- ✅ **Focus Timer**: Pomodoro-style sessions with adaptive coaching
- ✅ **NARS AI Agent**: Learns your productivity patterns
- ✅ **Energy Tracking**: Adapts to your daily energy levels
- ✅ **Task Management**: Plan and track your daily rhythm
- ✅ **Parking Lot**: Capture distracting thoughts during focus sessions
- ✅ **Audio Engine**: Focus sounds and session notifications
- ✅ **Widget Mode**: Minimalist floating timer
- ✅ **Dark Mode**: Beautiful dark interface

---

## 🐛 Troubleshooting

### Build Errors

**Error**: `Module not found`
```bash
rm -rf node_modules package-lock.json
npm install
```

**Error**: `Firebase not initialized`
- Check your `.env` file has all required variables
- Make sure `.env` is in the project root
- Restart the dev server after adding `.env`

### Firebase Issues

**Error**: `Permission denied`
- Check Firestore rules are set correctly
- Make sure Anonymous auth is enabled

**Error**: `Firebase: Error (auth/operation-not-allowed)`
- Enable Anonymous authentication in Firebase Console

### Deployment Issues

**Vercel**: Environment variables not working
- Make sure to add them in Vercel dashboard
- Redeploy after adding variables

---

## 📝 Manual App.jsx Setup

**IMPORTANT**: Due to file size limitations, you need to manually create `src/App.jsx`:

1. Open `src/App.jsx` in your code editor
2. Delete the placeholder content
3. Copy your complete Execution Co-founder component code
4. Paste it into `src/App.jsx`
5. Save the file

The file should start with:
```javascript
import * as React from 'react';
import { Play, Pause, Square, ... } from 'lucide-react';
...
```

---

## 📱 PWA Support (Optional)

To make this a Progressive Web App:

1. Add to `public/manifest.json`:
```json
{
  "name": "Execution Co-founder",
  "short_name": "Co-founder",
  "description": "AI-powered focus and productivity app",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#1D1B1C",
  "theme_color": "#C8FA3D",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

2. Link in `index.html`:
```html
<link rel="manifest" href="/manifest.json">
```

---

## 🎨 Customization

### Change Brand Colors

Edit `tailwind.config.js`:
```javascript
colors: {
  brand: {
    black: '#1D1B1C',    // Background
    lime: '#C8FA3D',     // Primary accent
    purple: '#B59DE9',   // Secondary accent
    // ... customize these
  }
}
```

### Adjust Default Settings

Edit `src/App.jsx` - find `defaultState`:
```javascript
const defaultState = {
  customDuration: 25,  // Default session length (minutes)
  energySettings: {
    peakStart: 9,      // Peak energy start hour
    peakEnd: 11,       // Peak energy end hour
    dipStart: 14,      // Energy dip start hour
    dipEnd: 16,        // Energy dip end hour
  },
  // ...
};
```

---

## 📄 License

MIT License - feel free to use and modify!

---

## 🆘 Support

For issues or questions:
1. Check this guide first
2. Review Firebase Console for auth/database issues
3. Check browser console for errors
4. Verify all environment variables are set correctly

---

**Happy Focusing! 🎯**
