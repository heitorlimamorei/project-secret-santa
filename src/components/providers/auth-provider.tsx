"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { clientAuth, createGoogleProvider, ensureAuthPersistence } from "@/lib/firebase/client";

type AuthContextValue = {
  user: User | null;
  ready: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;

    void ensureAuthPersistence().then(() => {
      if (cancelled) return;
      unsubscribe = onAuthStateChanged(clientAuth(), (next) => {
        setUser(next);
        setReady(true);
        if (next) {
          void next.getIdToken().then((token) =>
            fetch("/api/auth/session", {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` },
            }),
          );
        } else {
          void fetch("/api/auth/logout", { method: "POST" });
        }
      });
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      signInWithGoogle: async () => {
        await ensureAuthPersistence();
        await signInWithPopup(clientAuth(), createGoogleProvider());
      },
      signInWithEmail: async (email, password) => {
        await ensureAuthPersistence();
        await signInWithEmailAndPassword(clientAuth(), email.trim(), password);
      },
      signUpWithEmail: async (name, email, password) => {
        await ensureAuthPersistence();
        const credential = await createUserWithEmailAndPassword(
          clientAuth(),
          email.trim(),
          password,
        );
        const trimmed = name.trim();
        if (trimmed) {
          await updateProfile(credential.user, { displayName: trimmed });
        }
      },
      signOutUser: async () => {
        await signOut(clientAuth());
      },
    }),
    [ready, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth precisa ficar dentro de AuthProvider.");
  }
  return value;
}

function errorCode(error: unknown): string {
  return typeof error === "object" && error && "code" in error ? String(error.code) : "";
}

export function authErrorMessage(error: unknown): string {
  const code = errorCode(error);

  switch (code) {
    case "auth/invalid-email":
      return "Esse email não vale.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email ou senha não conferem.";
    case "auth/email-already-in-use":
      return "Já existe uma conta com esse email.";
    case "auth/weak-password":
      return "A senha precisa ter pelo menos 6 caracteres.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Login cancelado.";
    case "auth/popup-blocked":
      return "O navegador bloqueou a janela do Google.";
    case "auth/operation-not-allowed":
      return "Esse tipo de login ainda não está ligado no Firebase. Entra com Google ou ativa Email/Senha no console.";
    case "auth/unauthorized-domain":
      return "Esse endereço ainda não está autorizado no Firebase.";
    default:
      return error instanceof Error && error.message
        ? error.message
        : "Não consegui entrar. Tenta de novo.";
  }
}
