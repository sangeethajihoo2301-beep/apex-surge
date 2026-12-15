import {
  app,
  auth,
  db,
  googleProvider,
  messaging,
  getFCMInstance,
  signInWithGoogle,
  checkRedirectResult,
  logOut,
} from "../firebase.js";
import config from "../../firebase-applet-config.json";

export { app, auth, db, googleProvider, messaging, getFCMInstance, signInWithGoogle, checkRedirectResult, logOut };

export const initMessaging = getFCMInstance;

export const isFirebaseConfigured = Boolean(
  config &&
  config.projectId &&
  config.apiKey &&
  config.apiKey !== "AIzaSyDummyKeyForOfflineDevOnly12345" &&
  config.projectId !== "dummy-project"
);

export default { app, auth, db, googleProvider, isFirebaseConfigured };




