# Apex Surge - SSC CGL Preparation & Study Analytics PWA

Apex Surge is a high-performance Progressive Web App (PWA) built with **Vite**, **React**, and **Firebase** for SSC CGL aspirants.

## Features

- **Drift-Proof Background Focus Timer**: Uses Epoch timestamps (`Date.now()`), Screen Wake Lock API, and persistent system notifications so timers never drift when mobile browsers suspend tabs.
- **Google Authentication & Bidirectional Firestore Sync**: Seamlessly syncs guest/offline progress with Cloud Firestore (`users/{uid}/studyData`) upon sign-in.
- **PWA & Offline First**: Full offline support with IndexedDB caching and Workbox service worker caching.
- **Background Push Reminders**: Firebase Cloud Messaging (FCM) integration with deep linking for mock tests, revision, and study slots.
- **Comprehensive Question Banks**: Quant, Reasoning, English, General Awareness, Formulas, Vocab Flashcards, and Speed Drill modules.

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build
```
