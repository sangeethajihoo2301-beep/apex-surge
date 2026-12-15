# AGENTS.md

## Project Context

This is the Apex Surge SSC CGL preparation web application repository, built as a modern, high-performance Progressive Web App (PWA) with Vite, React, and Firebase (Authentication, Cloud Firestore, and Cloud Messaging).

## Architecture & Key Files

- `src/`: React frontend application source.
- `src/firebase.js`: Firebase App, Auth, Firestore (offline multi-tab cache), and FCM initialization.
- `src/utils/cloudSync.js`: Bidirectional cloud sync engine merging guest/offline storage with Firestore `users/{uid}/studyData`.
- `src/hooks/useFocusTimer.js`: Drift-proof epoch-based focus timer hook with Screen Wake Lock API and persistent system notifications.
- `public/firebase-messaging-sw.js`: Service worker for background FCM push notifications and deep linking.
- `vite.config.ts` / `vite.config.js`: Modern Vite configuration with React and `vite-plugin-pwa`.
- `firestore.rules`: Security rules for Firestore collections and user-specific document storage.

## Working Notes

- Development server runs via `npm run dev` binding to `0.0.0.0:3000`.
- Production build runs via `npm run build`.
