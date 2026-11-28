import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

type ServiceAccountJson = {
  project_id: string;
  client_email: string;
  private_key: string;
};

function stripWrappingQuotes(value: string): string {
  if (
    (value.startsWith("'") && value.endsWith("'")) ||
    (value.startsWith('"') && value.endsWith('"'))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseServiceAccount(): ServiceAccountJson {
  const fromBase64 = process.env.FIREBASE_SERVICE_ACCOUNT_JSON_BASE64?.trim();
  const rawInput =
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() ||
    (fromBase64 ? Buffer.from(fromBase64, "base64").toString("utf8") : "");

  if (!rawInput) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON está faltando. Coloca o JSON da service account no .env.local.",
    );
  }

  const candidates = [
    rawInput,
    stripWrappingQuotes(rawInput),
    stripWrappingQuotes(rawInput).replace(/\\"/g, '"').replace(/\\\\n/g, "\\n"),
  ];

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as ServiceAccountJson;
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return parsed;
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(
    `FIREBASE_SERVICE_ACCOUNT_JSON inválido: ${
      lastError instanceof Error ? lastError.message : "JSON quebrado"
    }`,
  );
}

function getAdminApp(): App {
  if (getApps().length) {
    return getApps()[0]!;
  }

  const serviceAccount = parseServiceAccount();
  const privateKey = serviceAccount.private_key.replace(/\\n/g, "\n");

  return initializeApp({
    credential: cert({
      projectId: serviceAccount.project_id,
      clientEmail: serviceAccount.client_email,
      privateKey,
    }),
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
      `${serviceAccount.project_id}.appspot.com`,
  });
}

export function adminAuth() {
  return getAuth(getAdminApp());
}

export function adminDb() {
  return getFirestore(getAdminApp());
}

export function adminStorage() {
  return getStorage(getAdminApp());
}
