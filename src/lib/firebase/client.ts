import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let appSingleton: FirebaseApp | null = null;
let authSingleton: Auth | null = null;
let persistenceReady: Promise<void> | null = null;

function assertClientConfig() {
  const missing = Object.entries(firebaseConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length) {
    throw new Error(
      `Firebase client config incompleta: ${missing.join(", ")}. Checa o .env.local.`,
    );
  }
}

export function getFirebaseApp(): FirebaseApp {
  if (appSingleton) return appSingleton;
  assertClientConfig();
  appSingleton = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
  return appSingleton;
}

export function clientAuth(): Auth {
  if (typeof window === "undefined") {
    throw new Error("Firebase Auth só roda no navegador.");
  }
  if (!authSingleton) {
    authSingleton = getAuth(getFirebaseApp());
    persistenceReady = setPersistence(authSingleton, browserLocalPersistence).catch(
      (error) => {
        console.warn("setPersistence falhou, seguindo assim mesmo", error);
      },
    );
  }
  return authSingleton;
}

export async function ensureAuthPersistence() {
  clientAuth();
  await persistenceReady;
}

export function createGoogleProvider() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  provider.addScope("profile");
  provider.addScope("email");
  return provider;
}
